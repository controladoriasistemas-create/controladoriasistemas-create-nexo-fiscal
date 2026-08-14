import { gunzipSync, inflateSync } from 'node:zlib';
import { XMLParser } from 'fast-xml-parser';
import { DocumentoNfseCapturado } from './types';

type Node = Record<string, unknown>;
const parser = new XMLParser({ ignoreAttributes: false, removeNSPrefix: true, parseTagValue: false, trimValues: true });
const object = (v: unknown): Node | undefined => v && typeof v === 'object' && !Array.isArray(v) ? v as Node : undefined;
const text = (v: unknown): string => {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number') return String(v).trim();
  return object(v) ? text(object(v)?.['#text']) : '';
};
const findFirst = (input: unknown, names: string[]): unknown => {
  if (Array.isArray(input)) {
    for (const item of input) { const found = findFirst(item, names); if (found !== undefined) return found; }
    return undefined;
  }
  const node = object(input);
  if (!node) return undefined;
  for (const name of names) if (node[name] !== undefined) return node[name];
  for (const child of Object.values(node)) { const found = findFirst(child, names); if (found !== undefined) return found; }
  return undefined;
};
const value = (root: unknown, ...names: string[]) => text(findFirst(root, names));
const digits = (v: string) => v.replace(/\D/g, '');
const money = (v: string) => Number(v.replace(',', '.')) || 0;
const competencia = (date: string) => { const m = /^(\d{4})-(\d{2})/.exec(date); return m ? `${m[2]}/${m[1]}` : ''; };

export function descompactarXmlDfe(base64: string): string {
  const buffer = Buffer.from(base64, 'base64');
  if (!buffer.length) throw new Error('Documento DF-e vazio.');
  if (buffer[0] === 0x3c) return buffer.toString('utf8');
  if (buffer[0] === 0x1f && buffer[1] === 0x8b) return gunzipSync(buffer).toString('utf8');
  try { return inflateSync(buffer).toString('utf8'); } catch {
    const utf8 = buffer.toString('utf8');
    if (utf8.includes('<')) return utf8.slice(utf8.indexOf('<'));
    throw new Error('Compactação do DF-e não reconhecida.');
  }
}

export function normalizarNfseNacional(xml: string): DocumentoNfseCapturado | null {
  const parsed = parser.parse(xml);
  const inf = findFirst(parsed, ['infNFSe', 'InfNFSe']);
  if (!inf) return null;
  const chave = value(inf, '@_Id', '@_id').replace(/^NFS/i, '');
  const numero = value(inf, 'nNFSe', 'Numero');
  const dataEmissao = value(inf, 'dhProc', 'dhEmi', 'DataEmissao');
  const dataCompetencia = value(inf, 'dCompet', 'Competencia') || dataEmissao;
  const cnpjPrestador = digits(value(findFirst(inf, ['prest', 'Prestador', 'emit']), 'CNPJ'));
  const documentoTomador = digits(value(findFirst(inf, ['toma', 'Tomador']), 'CNPJ', 'CPF'));
  const valorBruto = money(value(inf, 'vServ', 'ValorServicos'));
  const valorLiquido = money(value(inf, 'vLiq', 'ValorLiquidoNfse')) || valorBruto;
  return { identificadorFonte: chave || `${cnpjPrestador}:${numero}`, chaveAcesso: chave || undefined, numero,
    cnpjPrestador, documentoTomador: documentoTomador || undefined, dataEmissao,
    competenciaFiscal: competencia(dataCompetencia), valorBruto, valorLiquido, xmlOriginal: xml };
}

export interface LoteAdn { documentos: DocumentoNfseCapturado[]; ultimoNsu: number; maiorNsu: number; }

export function normalizarLoteAdn(payload: unknown): LoteAdn {
  const root = object(payload) ?? {};
  const raw = root.loteDFe ?? root.LoteDFe ?? root.documentos ?? [];
  const itens = Array.isArray(raw) ? raw : object(raw) ? Object.values(raw as Node).flat() : [];
  const documentos: DocumentoNfseCapturado[] = [];
  for (const item of itens) {
    const node = object(item);
    const arquivo = node ? text(node.arquivoXml ?? node.ArquivoXml ?? node.xmlGZipB64 ?? node.XmlGZipB64) : '';
    if (!arquivo) continue;
    const nota = normalizarNfseNacional(descompactarXmlDfe(arquivo));
    if (nota) documentos.push(nota);
  }
  return { documentos,
    ultimoNsu: Number(root.ultimoNSU ?? root.ultNSU ?? root.ultimoNsu ?? 0),
    maiorNsu: Number(root.maiorNSU ?? root.maxNSU ?? root.maiorNsu ?? 0) };
}
