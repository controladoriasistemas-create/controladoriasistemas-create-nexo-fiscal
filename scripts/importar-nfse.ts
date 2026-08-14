// scripts/importar-nfse.ts
//
// Importacao segura e idempotente de NFS-e a partir de XML/ZIP (sem certificado):
//   - aceita arquivos .xml, pacotes .zip ou um diretorio;
//   - detecta automaticamente NFS-e Nacional (Vitória/ADN) ou ABRASF 2.04 (Vila Velha);
//   - valida, normaliza e deduplica por hash + identificadorFonte;
//   - grava no Supabase com service role, registrando lote e XML bruto protegido.
//
// Uso:
//   pnpm run importar:nfse -- C:\pastas\xmls\notas.zip
//   pnpm run importar:nfse -- C:\pastas\xmls  --competencia 08/2026
//
// Variáveis de ambiente (back-end; nunca VITE_*):
//   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (obrigatorias para persistir)
//   NFSE_COMPETENCIA  (competência de controle; padrão 08/2026)

import 'dotenv/config';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { statSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import {
  ArquivoXmlEntrada,
  extrairXmlsDeZip,
  fontePadraoPorFormato,
  importarNfse,
  RegistroImportado,
} from '../src/backend/nfse';

const required = (name: string) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Variável obrigatória ausente: ${name}`);
  return value;
};
const digits = (value: string) => value.replace(/\D/g, '');
const competenciaControle = process.env.NFSE_COMPETENCIA || '08/2026';
const secureDir = path.resolve('.nexo-secure', 'nfse-importacao');

function argumentos(): { caminhos: string[]; competencia: string; fonte?: string } {
  const argv = process.argv.slice(2);
  const caminhos: string[] = [];
  let competencia = competenciaControle;
  let fonte: string | undefined;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--') continue; // separador repassado pelo gerenciador de pacotes
    if (arg === '--competencia') competencia = argv[++i] ?? competencia;
    else if (arg === '--fonte') fonte = argv[++i];
    else caminhos.push(arg);
  }
  if (caminhos.length === 0) {
    console.error('Informe ao menos um arquivo .xml, .zip ou um diretório.');
    process.exit(2);
  }
  return { caminhos, competencia, fonte };
}

async function coletarEntradas(caminhos: string[]): Promise<ArquivoXmlEntrada[]> {
  const entradas: ArquivoXmlEntrada[] = [];
  for (const caminho of caminhos) {
    const info = statSync(caminho);
    if (info.isFile()) {
      const buffer = new Uint8Array(await readFile(caminho));
      const ext = path.extname(caminho).toLowerCase();
      if (ext === '.zip') {
        const xmls = extrairXmlsDeZip(buffer);
        entradas.push(...xmls);
        console.log(`ZIP ${path.basename(caminho)}: ${xmls.length} XML(s) encontrado(s).`);
      } else if (ext === '.xml') {
        const conteudo = await readFile(caminho, 'utf8');
        entradas.push({ nome: path.basename(caminho), conteudo });
      } else {
        console.warn(`Ignorando arquivo não suportado: ${caminho}`);
      }
    } else if (info.isDirectory()) {
      const nomes = await readdir(caminho);
      const arquivos = nomes
        .filter((n) => /\.(xml|zip)$/i.test(n))
        .map((n) => path.join(caminho, n));
      console.log(`Diretório ${caminho}: ${arquivos.length} arquivo(s) candidato(s).`);
      entradas.push(...(await coletarEntradas(arquivos)));
    }
  }
  return entradas;
}

async function gravarNoBanco(
  registros: RegistroImportado[],
  opcoes: { competencia: string; fonte?: string }
) {
  const supabase = createClient(required('SUPABASE_URL'), required('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  await mkdir(secureDir, { recursive: true });

  // Lote de importação (tabela definida em 0008; ignorada se ainda não existir).
  const { data: lote, error: erroLote } = await supabase
    .from('lotes_importacao')
    .insert({
      competencia: `${opcoes.competencia}/01`,
      nome_arquivo: `importacao-nfse-${new Date().toISOString().slice(0, 10)}`,
      hash_arquivo: `nfse-${Date.now()}`,
      total_linhas: registros.length,
      status: 'concluido',
      observacoes: 'Importação manual de XML/ZIP de NFS-e.',
    })
    .select('id')
    .maybeSingle();
  if (erroLote) console.warn(`[lote_importacao] não registrado (opcional): ${erroLote.message}`);
  const loteId = lote?.id ?? null;

  let novos = 0;
  let atualizados = 0;
  let revisar = 0;
  let erros = 0;

  for (const registro of registros) {
    try {
      const nota = registro.documento;
      const fonte = opcoes.fonte || fontePadraoPorFormato(registro.formato);
      const docTomador = digits(nota.documentoTomador || '');

      const { data: empresa } = await supabase
        .from('empresas_emissoras')
        .select('id,nome')
        .eq('cnpj', nota.cnpjPrestador)
        .maybeSingle();
      if (!empresa) {
        console.warn(`NF ${nota.numero}: prestador ${nota.cnpjPrestador} não cadastrado — registrada como "A conciliar".`);
      }

      const { data: cliente } = docTomador
        ? await supabase.from('clientes').select('id,nome').eq('documento_fiscal', docTomador).maybeSingle()
        : { data: null };

      const { data: contrato } = cliente && empresa
        ? await supabase.from('contratos').select('tipo_servico,valor_mensal_previsto').eq('cliente_id', cliente.id).eq('empresa_emissora_id', empresa.id).eq('ativo', true).limit(1).maybeSingle()
        : { data: null };

      const payload = {
        numero_nf: nota.numero,
        empresa_emissora_id: empresa?.id ?? null,
        empresa_emissora_nome: empresa?.nome ?? 'A conciliar',
        cliente_id: cliente?.id ?? null,
        cliente_nome: cliente?.nome ?? `Tomador não conciliado (${docTomador || 'sem documento'})`,
        cnpj_tomador: docTomador,
        competencia: nota.competenciaFiscal,
        competencia_fiscal: nota.competenciaFiscal,
        competencia_servico: null,
        competencia_controle: opcoes.competencia,
        competencia_revisao_pendente: true,
        data_emissao: nota.dataEmissao.slice(0, 10) || null,
        municipio_emissor: fonte === 'prefeitura_vitoria' ? 'Vitória' : 'Vila Velha',
        tipo_servico: contrato?.tipo_servico ?? 'A conciliar',
        valor_previsto: Number(contrato?.valor_mensal_previsto ?? 0),
        valor_bruto: nota.valorBruto,
        valor_liquido: nota.valorLiquido,
        status: cliente ? 'emitido' : 'divergente',
        divergente: !cliente,
        divergencia_motivo: cliente ? null : 'Tomador da NFS-e não localizado pelo CNPJ/CPF.',
        fonte_dados: fonte,
        identificador_fonte: nota.identificadorFonte,
        capturado_em: new Date().toISOString(),
        observacoes: 'Importada manualmente via XML/ZIP (NFS-e).',
      };

      const { data: existente } = await supabase
        .from('notas_fiscais')
        .select('id')
        .eq('fonte_dados', fonte)
        .eq('identificador_fonte', nota.identificadorFonte)
        .maybeSingle();

      const result = existente
        ? await supabase.from('notas_fiscais').update(payload).eq('id', existente.id)
        : await supabase.from('notas_fiscais').insert(payload);
      if (result.error) throw new Error(result.error.message);

      existente ? atualizados++ : novos++;
      if (!cliente) revisar++;

      if (loteId) {
        await supabase.from('linhas_importacao').insert({
          lote_id: loteId,
          linha_origem: registros.indexOf(registro) + 1,
          hash_linha: registro.hashDocumento,
          cliente_id: cliente?.id ?? null,
          contrato_id: contrato ? undefined : null,
          status: cliente ? 'importado' : 'revisar',
          motivo: cliente ? null : 'Tomador não localizado',
        });
      }

      const hash = registro.hashDocumento;
      await writeFile(path.join(secureDir, `${hash}.xml`), nota.xmlOriginal, { encoding: 'utf8', mode: 0o600 });
    } catch (erro) {
      erros += 1;
      console.error(`NF ${registro.documento.numero}: ${(erro as Error).message}`);
    }
  }

  return { novos, atualizados, revisar, erros, loteId };
}

async function main() {
  const { caminhos, competencia, fonte } = argumentos();
  const entradas = await coletarEntradas(caminhos);
  if (entradas.length === 0) {
    console.error('Nenhum XML de NFS-e encontrado.');
    process.exit(1);
  }

  const resumo = importarNfse(entradas);
  console.log(`\nArquivos processados: ${resumo.arquivosProcessados}`);
  console.log(`Documentos válidos: ${resumo.registros.length}`);
  console.log(`Duplicados no lote: ${resumo.duplicadosNoLote.length}`);
  console.log(`Arquivos com erro: ${resumo.errosDeArquivo.length}`);
  for (const erro of resumo.errosDeArquivo) console.error(`  [${erro.nome}] ${erro.erro}`);
  for (const reg of resumo.registros.filter((r) => !r.valido)) {
    console.warn(`  NF ${reg.documento.numero}: inválida (${reg.erros.join('; ')})`);
  }

  const semPersistencia = !process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (semPersistencia) {
    console.log('\nSUPABASE_SERVICE_ROLE_KEY ausente — apenas prévia (dry-run).');
    return;
  }

  const gravados = await gravarNoBanco(resumo.registros, { competencia, fonte });
  console.log(`\nPersistidos: ${gravados.novos} novos, ${gravados.atualizados} atualizados, ${gravados.revisar} p/ revisão, ${gravados.erros} erros.`);
  if (gravados.loteId) console.log(`Lote de importação: ${gravados.loteId}`);
  console.log(`XML bruto salvo em: ${path.resolve(secureDir)}`);
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
