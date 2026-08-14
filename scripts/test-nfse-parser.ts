import { normalizarRespostaAbrasf, validarDocumentoNfse } from '../src/backend/nfse/xmlAbrasf';

const xml = `<?xml version="1.0"?><ConsultarNfseServicoPrestadoResposta xmlns="http://www.abrasf.org.br/nfse.xsd"><ListaNfse><CompNfse><Nfse><InfNfse><Numero>123</Numero><CodigoVerificacao>ABC123</CodigoVerificacao><DataEmissao>2026-08-12T10:00:00</DataEmissao><DeclaracaoPrestacaoServico><InfDeclaracaoPrestacaoServico><Servico><Valores><ValorServicos>1000.00</ValorServicos><ValorIss>50.00</ValorIss></Valores></Servico><Prestador><CpfCnpj><Cnpj>00227226000120</Cnpj></CpfCnpj></Prestador><Tomador><IdentificacaoTomador><CpfCnpj><Cnpj>11222333000181</Cnpj></CpfCnpj></IdentificacaoTomador></Tomador></InfDeclaracaoPrestacaoServico></DeclaracaoPrestacaoServico></InfNfse></Nfse></CompNfse></ListaNfse></ConsultarNfseServicoPrestadoResposta>`;
const notas = normalizarRespostaAbrasf(xml);
if (notas.length !== 1) throw new Error('Parser não encontrou a nota sintética');
if (notas[0].competenciaFiscal !== '08/2026') throw new Error('Competência fiscal incorreta');
if (notas[0].valorLiquido !== 950) throw new Error('Valor líquido incorreto');
const validacao = validarDocumentoNfse(notas[0]);
if (!validacao.valido || validacao.revisar) throw new Error(`Validação inesperada: ${validacao.erros.join(', ')}`);
console.log('Parser ABRASF 2.04: OK');
