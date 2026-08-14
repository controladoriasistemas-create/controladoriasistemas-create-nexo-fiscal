import { XMLParser } from 'fast-xml-parser';
import { DocumentoNfseCapturado } from './types';

type XmlNode = Record<string, unknown>;

const parser = new XMLParser({
  ignoreAttributes: false,
  removeNSPrefix: true,
  parseTagValue: false,
  trimValues: true,
});

const array = <T>(value: T | T[] | undefined): T[] =>
  value === undefined ? [] : Array.isArray(value) ? value : [value];

const object = (value: unknown): XmlNode | undefined =>
  value && typeof value === 'object' && !Array.isArray(value) ? value as XmlNode : undefined;

const text = (value: unknown): string => {
  if (value == null) return '';
  if (typeof value === 'string' || typeof value === 'number') return String(value).trim();
  const node = object(value);
  return node ? text(node['#text']) : '';
};

const child = (node: XmlNode | undefined, ...names: string[]): unknown => {
  if (!node) return undefined;
  for (const name of names) if (node[name] !== undefined) return node[name];
  return undefined;
};

const findAll = (value: unknown, key: string, found: unknown[] = []): unknown[] => {
  if (Array.isArray(value)) {
    value.forEach((item) => findAll(item, key, found));
    return found;
  }
  const node = object(value);
  if (!node) return found;
  for (const [entryKey, entryValue] of Object.entries(node)) {
    if (entryKey === key) found.push(...array(entryValue));
    findAll(entryValue, key, found);
  }
  return found;
};

const decodeEntities = (value: string) => value
  .replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&quot;', '"')
  .replaceAll('&apos;', "'").replaceAll('&amp;', '&');

const decimal = (value: unknown) => {
  const normalized = text(value).replace(',', '.');
  const number = Number(normalized);
  return Number.isFinite(number) ? number : 0;
};

const digits = (value: unknown) => text(value).replace(/\D/g, '');

const competenciaFiscal = (data: string) => {
  const match = /^(\d{4})-(\d{2})-\d{2}/.exec(data);
  return match ? `${match[2]}/${match[1]}` : '';
};

const documentoCpfCnpj = (value: unknown) => {
  const node = object(value);
  return digits(child(node, 'Cnpj', 'Cpf'));
};

function parsePayload(xmlSoap: string): unknown {
  let parsed = parser.parse(xmlSoap);
  const result = findAll(parsed, 'consultarNfseServicoPrestadoReturn')[0]
    ?? findAll(parsed, 'outputXML')[0]
    ?? findAll(parsed, 'return')[0];
  const embedded = text(result);
  if (embedded.includes('&lt;') || embedded.startsWith('<')) {
    parsed = parser.parse(decodeEntities(embedded));
  }
  return parsed;
}

export function normalizarRespostaAbrasf(xmlSoap: string): DocumentoNfseCapturado[] {
  const parsed = parsePayload(xmlSoap);
  const compNfses = findAll(parsed, 'CompNfse');

  return compNfses.map((raw) => {
    const comp = object(raw);
    const nfse = object(child(comp, 'Nfse')) ?? comp;
    const info = object(child(nfse, 'InfNfse')) ?? nfse;
    const declaracao = object(child(info, 'DeclaracaoPrestacaoServico'));
    const infDeclaracao = object(child(declaracao, 'InfDeclaracaoPrestacaoServico'));
    const servico = object(child(infDeclaracao, 'Servico'));
    const valores = object(child(servico, 'Valores'));
    const prestador = object(child(infDeclaracao, 'Prestador'));
    const tomador = object(child(infDeclaracao, 'Tomador'));
    const identificacaoTomador = object(child(tomador, 'IdentificacaoTomador'));
    const prestadorCpfCnpj = child(prestador, 'CpfCnpj');
    const tomadorCpfCnpj = child(identificacaoTomador, 'CpfCnpj');
    const numero = text(child(info, 'Numero'));
    const codigoVerificacao = text(child(info, 'CodigoVerificacao'));
    const dataEmissao = text(child(info, 'DataEmissao'));
    const valorBruto = decimal(child(valores, 'ValorServicos'));
    const descontos = decimal(child(valores, 'DescontoIncondicionado')) + decimal(child(valores, 'DescontoCondicionado'));
    const retencoes = decimal(child(valores, 'ValorIss')) + decimal(child(valores, 'ValorPis'))
      + decimal(child(valores, 'ValorCofins')) + decimal(child(valores, 'ValorInss'))
      + decimal(child(valores, 'ValorIr')) + decimal(child(valores, 'ValorCsll'))
      + decimal(child(valores, 'OutrasRetencoes'));
    const cnpjPrestador = documentoCpfCnpj(prestadorCpfCnpj);

    return {
      identificadorFonte: codigoVerificacao || `${cnpjPrestador}:${numero}`,
      numero,
      cnpjPrestador,
      documentoTomador: documentoCpfCnpj(tomadorCpfCnpj) || undefined,
      dataEmissao,
      competenciaFiscal: competenciaFiscal(dataEmissao),
      valorBruto,
      valorLiquido: Math.max(0, valorBruto - descontos - retencoes),
      xmlOriginal: xmlSoap,
    };
  }).filter((nota) => nota.numero && nota.cnpjPrestador && nota.dataEmissao);
}

export interface ValidacaoDocumentoNfse {
  valido: boolean;
  revisar: boolean;
  erros: string[];
}

export function validarDocumentoNfse(nota: DocumentoNfseCapturado): ValidacaoDocumentoNfse {
  const erros: string[] = [];
  if (!nota.identificadorFonte) erros.push('Identificador da fonte ausente');
  if (!/^\d{14}$/.test(nota.cnpjPrestador)) erros.push('CNPJ do prestador inválido');
  if (nota.documentoTomador && !/^(\d{11}|\d{14})$/.test(nota.documentoTomador)) erros.push('Documento do tomador inválido');
  if (!/^\d{4}-\d{2}-\d{2}/.test(nota.dataEmissao)) erros.push('Data de emissão inválida');
  if (!/^(0[1-9]|1[0-2])\/\d{4}$/.test(nota.competenciaFiscal)) erros.push('Competência fiscal inválida');
  if (nota.valorBruto < 0 || nota.valorLiquido < 0) erros.push('Valores negativos');
  return { valido: erros.length === 0, revisar: !nota.documentoTomador, erros };
}
