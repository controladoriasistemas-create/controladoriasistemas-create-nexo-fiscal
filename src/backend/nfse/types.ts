export type CodigoFonteNfse = 'vitoria_es' | 'vila_velha_es';

export interface ConsultaNfse {
  cnpjPrestador: string;
  inscricaoMunicipal: string;
  inicio: string;
  fim: string;
  pagina?: number;
  ultimoNsu?: number;
  maximoLotes?: number;
}

export interface DocumentoNfseCapturado {
  identificadorFonte: string;
  chaveAcesso?: string;
  numero: string;
  cnpjPrestador: string;
  documentoTomador?: string;
  dataEmissao: string;
  competenciaFiscal: string;
  valorBruto: number;
  valorLiquido: number;
  xmlOriginal: string;
}

export interface ConectorNfse {
  readonly codigo: CodigoFonteNfse;
  readonly somenteLeitura: true;
  consultarServicosPrestados(consulta: ConsultaNfse): Promise<DocumentoNfseCapturado[]>;
}

export interface TransporteCertificado {
  postSoap(endpoint: string, soapAction: string, envelope: string): Promise<string>;
  getJson<T>(endpoint: string): Promise<T>;
}
