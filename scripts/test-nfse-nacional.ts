import assert from 'node:assert/strict';
import { gzipSync } from 'node:zlib';
import { descompactarXmlDfe, normalizarLoteAdn, normalizarNfseNacional } from '../src/backend/nfse/xmlNacional';

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<NFSe><infNFSe Id="NFS32053090022722600012000000000000126080000000123">
  <nNFSe>123</nNFSe><dhProc>2026-08-12T10:30:00-03:00</dhProc>
  <DPS><infDPS><dCompet>2026-07-31</dCompet><prest><CNPJ>00227226000120</CNPJ></prest>
  <toma><CNPJ>12345678000190</CNPJ></toma><valores><vServPrest><vServ>1500.50</vServ></vServPrest></valores></infDPS></DPS>
  <valores><vLiq>1400.25</vLiq></valores>
</infNFSe></NFSe>`;

const nota = normalizarNfseNacional(xml);
assert.ok(nota);
assert.equal(nota.numero, '123');
assert.equal(nota.cnpjPrestador, '00227226000120');
assert.equal(nota.documentoTomador, '12345678000190');
assert.equal(nota.competenciaFiscal, '07/2026');
assert.equal(nota.valorBruto, 1500.5);
assert.equal(nota.valorLiquido, 1400.25);

const compactado = gzipSync(Buffer.from(xml)).toString('base64');
assert.equal(descompactarXmlDfe(compactado), xml);
const lote = normalizarLoteAdn({ loteDFe: [{ arquivoXml: compactado }], ultimoNSU: 10, maiorNSU: 10 });
assert.equal(lote.documentos.length, 1);
assert.equal(lote.ultimoNsu, 10);
console.log('Parser NFS-e Nacional/ADN: OK');
