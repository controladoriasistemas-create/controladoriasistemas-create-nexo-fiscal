// scripts/test-nfse-importador.ts
// Testa o motor de importacao (detecao de formato, dedup por hash, ZIP).
import assert from 'node:assert/strict';
import { zipSync } from 'fflate';
import {
  detectarFormatoXml,
  extrairXmlsDeZip,
  importarNfse,
  parsearArquivoXml,
} from '../src/backend/nfse/importador';

const xmlNacional = `<?xml version="1.0" encoding="UTF-8"?>
<NFSe><infNFSe Id="NFS32053090022722600012000000000000126080000000123">
  <nNFSe>123</nNFSe><dhProc>2026-08-12T10:30:00-03:00</dhProc>
  <DPS><infDPS><dCompet>2026-07-31</dCompet><prest><CNPJ>00227226000120</CNPJ></prest>
  <toma><CNPJ>12345678000190</CNPJ></toma><valores><vServPrest><vServ>1500.50</vServ></vServPrest></valores></infDPS></DPS>
  <valores><vLiq>1400.25</vLiq></valores>
</infNFSe></NFSe>`;

const xmlAbrasf = `<?xml version="1.0"?><ConsultarNfseServicoPrestadoResposta xmlns="http://www.abrasf.org.br/nfse.xsd"><ListaNfse><CompNfse><Nfse><InfNfse><Numero>456</Numero><CodigoVerificacao>XYZ789</CodigoVerificacao><DataEmissao>2026-08-12T10:00:00</DataEmissao><DeclaracaoPrestacaoServico><InfDeclaracaoPrestacaoServico><Servico><Valores><ValorServicos>1000.00</ValorServicos><ValorIss>50.00</ValorIss></Valores></Servico><Prestador><CpfCnpj><Cnpj>12094349000119</Cnpj></CpfCnpj></Prestador><Tomador><IdentificacaoTomador><CpfCnpj><Cnpj>11222333000181</Cnpj></CpfCnpj></IdentificacaoTomador></Tomador></InfDeclaracaoPrestacaoServico></DeclaracaoPrestacaoServico></InfNfse></Nfse></CompNfse></ListaNfse></ConsultarNfseServicoPrestadoResposta>`;

// 1) Deteccao de formato
assert.equal(detectarFormatoXml(xmlNacional), 'nfse_nacional');
assert.equal(detectarFormatoXml(xmlAbrasf), 'abrasf_204');
assert.equal(detectarFormatoXml('<html>oi</html>'), 'desconhecido');

// 2) Parse individual
const n1 = parsearArquivoXml({ nome: 'nacional.xml', conteudo: xmlNacional });
assert.equal(n1.formato, 'nfse_nacional');
assert.equal(n1.documentos.length, 1);
assert.equal(n1.documentos[0].competenciaFiscal, '07/2026');

const a1 = parsearArquivoXml({ nome: 'abrasf.xml', conteudo: xmlAbrasf });
assert.equal(a1.formato, 'abrasf_204');
assert.equal(a1.documentos.length, 1);

// 3) ZIP com dois XMLs
const zip = zipSync({
  'nacional.xml': new TextEncoder().encode(xmlNacional),
  'abrasf.xml': new TextEncoder().encode(xmlAbrasf),
  'nao-e-xml.txt': new TextEncoder().encode('ignorado'),
});
const extraidos = extrairXmlsDeZip(zip);
assert.equal(extraidos.length, 2, 'Deve extrair apenas os XMLs do ZIP');

const resumo = importarNfse(extraidos);
assert.equal(resumo.registros.length, 2);
assert.equal(resumo.duplicadosNoLote.length, 0);
assert.equal(resumo.errosDeArquivo.length, 0);
assert.equal(resumo.registros.every((r) => r.valido), true);

// 4) Idempotencia dentro do lote: mesmo XML repetido na mesma entrada vira duplicado
const comDuplicado = importarNfse([...extraidos, extraidos[0]]);
assert.equal(comDuplicado.registros.length, 2, 'Conteudo repetido nao deve gerar registro novo');
assert.equal(comDuplicado.duplicadosNoLote.length, 1, 'XML repetido no lote deve ser marcado como duplicado');

// 5) Arquivo invalido entra em errosDeArquivo
const invalido = importarNfse([{ nome: 'lixo.xml', conteudo: 'isto nao e uma nfs-e' }]);
assert.equal(invalido.registros.length, 0);
assert.equal(invalido.errosDeArquivo.length, 1);

// 6) Fonte padrao por formato
assert.equal(importarNfse([{ nome: 'a.xml', conteudo: xmlNacional }]).registros[0].formato, 'nfse_nacional');

console.log('Importador NFS-e (XML/ZIP, dedup, detecção): OK');
