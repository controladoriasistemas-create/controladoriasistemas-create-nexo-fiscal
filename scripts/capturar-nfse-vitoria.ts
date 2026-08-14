import 'dotenv/config';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { ConectorVitoria } from '../src/backend/nfse/vitoria';
import { TransporteMtlsNode } from '../src/backend/nfse/transporteMtlsNode';
import { validarDocumentoNfse } from '../src/backend/nfse/xmlAbrasf';

const required = (name: string) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Variável obrigatória ausente: ${name}`);
  return value;
};
const digits = (value: string) => value.replace(/\D/g, '');
const competencia = process.env.NFSE_COMPETENCIA || '08/2026';
const [mes, ano] = competencia.split('/').map(Number);
if (!mes || !ano) throw new Error('NFSE_COMPETENCIA deve estar no formato MM/AAAA.');
const inicio = `${ano}-${String(mes).padStart(2, '0')}-01`;
const fim = new Date(Date.UTC(ano, mes, 0)).toISOString().slice(0, 10);
const cnpjs = required('NFSE_CNPJS').split(',').map(digits).filter(Boolean);
const secureDir = path.resolve('.nexo-secure', 'nfse-vitoria');
const cursorFile = path.join(secureDir, 'cursors.json');
await mkdir(secureDir, { recursive: true });
const cursors: Record<string, number> = await readFile(cursorFile, 'utf8').then(JSON.parse).catch(() => ({}));

const supabase = createClient(required('SUPABASE_URL'), required('SUPABASE_SERVICE_ROLE_KEY'), {
  auth: { persistSession: false, autoRefreshToken: false },
});
const conector = new ConectorVitoria(new TransporteMtlsNode(required('NFSE_CERT_PFX_PATH'), required('NFSE_CERT_PASSWORD')));

for (const cnpj of cnpjs) {
  console.log(`Consultando Vitória/ADN para ${cnpj}, competência ${competencia}...`);
  const notas = await conector.consultarServicosPrestados({ cnpjPrestador: cnpj, inscricaoMunicipal: '', inicio, fim, ultimoNsu: cursors[cnpj] ?? 0 });
  const { data: empresa, error: empresaError } = await supabase.from('empresas_emissoras').select('id,nome').eq('cnpj', cnpj).maybeSingle();
  if (empresaError || !empresa) throw new Error(`Empresa emissora ${cnpj} não cadastrada no Nexo.`);

  let novas = 0; let atualizadas = 0; let revisar = 0;
  for (const nota of notas) {
    const validacao = validarDocumentoNfse(nota);
    if (!validacao.valido) { console.warn(`NF ${nota.numero} ignorada: ${validacao.erros.join('; ')}`); continue; }
    const doc = digits(nota.documentoTomador || '');
    const { data: cliente } = doc ? await supabase.from('clientes').select('id,nome').eq('documento_fiscal', doc).maybeSingle() : { data: null };
    const { data: contrato } = cliente ? await supabase.from('contratos').select('tipo_servico,valor_mensal_previsto').eq('cliente_id', cliente.id).eq('empresa_emissora_id', empresa.id).eq('ativo', true).limit(1).maybeSingle() : { data: null };
    const payload = {
      numero_nf: nota.numero, empresa_emissora_id: empresa.id, empresa_emissora_nome: empresa.nome,
      cliente_id: cliente?.id ?? null, cliente_nome: cliente?.nome ?? `Tomador não conciliado (${doc || 'sem documento'})`,
      cnpj_tomador: doc, competencia: nota.competenciaFiscal, competencia_fiscal: nota.competenciaFiscal,
      competencia_servico: null, competencia_controle: competencia, competencia_revisao_pendente: true,
      data_emissao: nota.dataEmissao.slice(0, 10), municipio_emissor: 'Vitória',
      tipo_servico: contrato?.tipo_servico ?? 'A conciliar', valor_previsto: Number(contrato?.valor_mensal_previsto ?? 0),
      valor_bruto: nota.valorBruto, valor_liquido: nota.valorLiquido, status: cliente ? 'emitido' : 'divergente',
      divergente: !cliente, divergencia_motivo: cliente ? null : 'Tomador da NFS-e não localizado pelo CNPJ/CPF.',
      fonte_dados: 'prefeitura_vitoria', identificador_fonte: nota.identificadorFonte, capturado_em: new Date().toISOString(),
      observacoes: 'Capturada automaticamente na API oficial do ADN NFS-e.',
    };
    const { data: existente } = await supabase.from('notas_fiscais').select('id').eq('fonte_dados', 'prefeitura_vitoria').eq('identificador_fonte', nota.identificadorFonte).maybeSingle();
    const result = existente
      ? await supabase.from('notas_fiscais').update(payload).eq('id', existente.id)
      : await supabase.from('notas_fiscais').insert(payload);
    if (result.error) throw new Error(`Falha ao gravar NF ${nota.numero}: ${result.error.message}`);
    existente ? atualizadas++ : novas++;
    if (!cliente) revisar++;
    const hash = createHash('sha256').update(nota.xmlOriginal).digest('hex');
    await writeFile(path.join(secureDir, `${hash}.xml`), nota.xmlOriginal, { encoding: 'utf8', mode: 0o600 });
  }
  if (conector.ultimoNsuConsultado) cursors[cnpj] = conector.ultimoNsuConsultado;
  console.log(`${cnpj}: ${novas} novas, ${atualizadas} atualizadas, ${revisar} para conciliar.`);
}
await writeFile(cursorFile, JSON.stringify(cursors, null, 2), { encoding: 'utf8', mode: 0o600 });
console.log('Captura de Vitória concluída.');
