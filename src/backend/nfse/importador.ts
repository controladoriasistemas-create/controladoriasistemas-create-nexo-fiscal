// src/backend/nfse/importador.ts
//
// Motor de importacao de NFS-e a partir de arquivos XML (Nacional/ABRASF 2.04)
// ou de pacotes ZIP contendo varios XMLs. Puro e testavel: nao depende de
// Supabase nem de rede. A persistencia e responsabilidade do chamador (script
// com service role ou edge function).
//
// Garantias de idempotencia:
//   - hash sha256 do XML bruto por documento (deduplicacao);
//   - identificadorFonte por formato (chave Nacional / codigoVerificacao ABRASF);
//   - o banco tambem reforca com UNIQUE (fonte_dados, identificador_fonte) e
//     UNIQUE (hash_documento).

import { unzipSync } from 'fflate';
import { createHash } from 'node:crypto';
import { DocumentoNfseCapturado } from './types';
import { normalizarNfseNacional } from './xmlNacional';
import { normalizarRespostaAbrasf, validarDocumentoNfse } from './xmlAbrasf';

export type FormatoXml = 'nfse_nacional' | 'abrasf_204' | 'desconhecido';

export interface ArquivoXmlEntrada {
  nome: string;
  conteudo: string;
}

export interface RegistroImportado {
  nomeArquivo: string;
  hashDocumento: string;
  formato: FormatoXml;
  documento: DocumentoNfseCapturado;
  valido: boolean;
  revisar: boolean;
  erros: string[];
}

export interface ResumoImportacao {
  arquivosProcessados: number;
  registros: RegistroImportado[];
  duplicadosNoLote: RegistroImportado[];
  errosDeArquivo: { nome: string; erro: string }[];
  /** Map identificadorFonte -> hashDocumento, para deduplicacao dentro do lote. */
  hashPorIdentificador: Map<string, string>;
}

const BOM = '\uFEFF';

export function detectarFormatoXml(xml: string): FormatoXml {
  const amostra = xml.slice(0, 8000);
  // Marcadores fortes e exclusivos de cada padrão. O ABRASF usa <InfNfse>
  // (caixa baixa), que colidiria com <infNFSe>/<InfNFSe> do Nacional se a
  // comparação fosse só por casing; por isso checamos ABRASF primeiro.
  const marcasAbrasf = /CompNfse|InfDeclaracaoPrestacaoServico|CodigoVerificacao|consultarNfseServicoPrestado/i;
  const marcasNacional = /\binfDPS\b|\bvServPrest\b|\bdCompet\b|\bdhProc\b/i;
  if (marcasAbrasf.test(amostra)) return 'abrasf_204';
  if (marcasNacional.test(amostra)) return 'nfse_nacional';
  return 'desconhecido';
}

export function extrairXmlsDeZip(buffer: Uint8Array): ArquivoXmlEntrada[] {
  const arquivos = unzipSync(buffer);
  const xmls: ArquivoXmlEntrada[] = [];
  for (const [nome, conteudo] of Object.entries(arquivos)) {
    if (!/\.xml$/i.test(nome)) continue;
    let texto = new TextDecoder('utf-8').decode(conteudo);
    if (texto.charCodeAt(0) === BOM.charCodeAt(0)) texto = texto.slice(1);
    xmls.push({ nome, conteudo: texto });
  }
  return xmls;
}

function sha256(xml: string): string {
  return createHash('sha256').update(xml, 'utf8').digest('hex');
}

/**
 * Converte um arquivo XML em documentos normalizados. Um unico arquivo pode
 * gerar mais de um documento (resposta ABRASF com varias CompNfse).
 */
export function parsearArquivoXml(entrada: ArquivoXmlEntrada): {
  formato: FormatoXml;
  documentos: DocumentoNfseCapturado[];
} {
  const formato = detectarFormatoXml(entrada.conteudo);
  if (formato === 'nfse_nacional') {
    const documento = normalizarNfseNacional(entrada.conteudo);
    return { formato, documentos: documento ? [documento] : [] };
  }
  if (formato === 'abrasf_204') {
    return { formato, documentos: normalizarRespostaAbrasf(entrada.conteudo) };
  }
  return { formato, documentos: [] };
}

/**
 * Processa um conjunto de arquivos XML (ou de um ZIP ja expandido) e devolve
 * o resumo com classificacao de cada documento (valido/revisar/erro) e a
 * deduplicacao por hash dentro do proprio lote.
 */
export function importarNfse(entradas: ArquivoXmlEntrada[]): ResumoImportacao {
  const registros: RegistroImportado[] = [];
  const duplicadosNoLote: RegistroImportado[] = [];
  const errosDeArquivo: ResumoImportacao['errosDeArquivo'] = [];
  const hashPorIdentificador = new Map<string, string>();

  for (const entrada of entradas) {
    let formato: FormatoXml;
    let documentos: DocumentoNfseCapturado[];
    try {
      ({ formato, documentos } = parsearArquivoXml(entrada));
    } catch (erro) {
      errosDeArquivo.push({ nome: entrada.nome, erro: (erro as Error).message });
      continue;
    }

    if (formato === 'desconhecido' || documentos.length === 0) {
      errosDeArquivo.push({ nome: entrada.nome, erro: 'Formato de XML de NFS-e não reconhecido ou documento vazio.' });
      continue;
    }

    for (const documento of documentos) {
      const hash = sha256(documento.xmlOriginal || entrada.conteudo);
      const validacao = validarDocumentoNfse(documento);
      const registro: RegistroImportado = {
        nomeArquivo: entrada.nome,
        hashDocumento: hash,
        formato,
        documento,
        valido: validacao.valido,
        revisar: validacao.revisar || !documento.documentoTomador,
        erros: validacao.erros,
      };

      const hashAnterior = hashPorIdentificador.get(documento.identificadorFonte);
      if (hashAnterior === hash) {
        duplicadosNoLote.push(registro);
        continue;
      }
      if (hashAnterior !== undefined) {
        // Mesmo identificador com XML diferente: prioriza o primeiro e marca
        // o segundo como duplicado para revisao manual (possivel NFS-e
        // substituida/cancelada).
        duplicadosNoLote.push(registro);
        continue;
      }

      hashPorIdentificador.set(documento.identificadorFonte, hash);
      registros.push(registro);
    }
  }

  return { arquivosProcessados: entradas.length, registros, duplicadosNoLote, errosDeArquivo, hashPorIdentificador };
}

export function fontePadraoPorFormato(formato: FormatoXml): 'prefeitura_vitoria' | 'prefeitura_vila_velha' {
  return formato === 'nfse_nacional' ? 'prefeitura_vitoria' : 'prefeitura_vila_velha';
}

export { validarDocumentoNfse };
