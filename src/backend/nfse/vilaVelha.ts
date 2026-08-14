import { ConectorNfse, ConsultaNfse, DocumentoNfseCapturado, TransporteCertificado } from './types';
import { normalizarRespostaAbrasf } from './xmlAbrasf';

const ENDPOINT = 'https://tributacao.vilavelha.es.gov.br/tbw/services/Abrasf24';

const escapeXml = (value: string) => value
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&apos;');

export class ConectorVilaVelha implements ConectorNfse {
  readonly codigo = 'vila_velha_es' as const;
  readonly somenteLeitura = true as const;

  constructor(private readonly transporte: TransporteCertificado) {}

  async consultarServicosPrestados(consulta: ConsultaNfse): Promise<DocumentoNfseCapturado[]> {
    const cabecalho = '<cabecalho xmlns="http://www.abrasf.org.br/nfse.xsd" versao="2.04"><versaoDados>2.04</versaoDados></cabecalho>';
    const dados = `<ConsultarNfseServicoPrestadoEnvio xmlns="http://www.abrasf.org.br/nfse.xsd"><Prestador><CpfCnpj><Cnpj>${escapeXml(consulta.cnpjPrestador)}</Cnpj></CpfCnpj><InscricaoMunicipal>${escapeXml(consulta.inscricaoMunicipal)}</InscricaoMunicipal></Prestador><PeriodoEmissao><DataInicial>${consulta.inicio}</DataInicial><DataFinal>${consulta.fim}</DataFinal></PeriodoEmissao><Pagina>${consulta.pagina || 1}</Pagina></ConsultarNfseServicoPrestadoEnvio>`;
    const envelope = `<?xml version="1.0" encoding="UTF-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:nfse="http://nfse.abrasf.org.br"><soapenv:Header/><soapenv:Body><nfse:consultarNfseServicoPrestado><nfse:nfseCabecMsg>${escapeXml(cabecalho)}</nfse:nfseCabecMsg><nfse:nfseDadosMsg>${escapeXml(dados)}</nfse:nfseDadosMsg></nfse:consultarNfseServicoPrestado></soapenv:Body></soapenv:Envelope>`;
    const resposta = await this.transporte.postSoap(ENDPOINT, 'consultarNfseServicoPrestado', envelope);
    return normalizarRespostaAbrasf(resposta);
  }
}

export { normalizarRespostaAbrasf } from './xmlAbrasf';
