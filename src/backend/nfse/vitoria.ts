import { ConectorNfse, ConsultaNfse, DocumentoNfseCapturado, TransporteCertificado } from './types';
import { normalizarLoteAdn } from './xmlNacional';

const ENDPOINT = 'https://adn.nfse.gov.br/contribuintes/DFe';

export class ConectorVitoria implements ConectorNfse {
  readonly codigo = 'vitoria_es' as const;
  readonly somenteLeitura = true as const;
  ultimoNsuConsultado = 0;

  constructor(private readonly transporte: TransporteCertificado) {}

  async consultarServicosPrestados(consulta: ConsultaNfse): Promise<DocumentoNfseCapturado[]> {
    const documentos: DocumentoNfseCapturado[] = [];
    let nsu = consulta.ultimoNsu ?? 0;
    const limite = consulta.maximoLotes ?? 500;
    for (let pagina = 0; pagina < limite; pagina += 1) {
      const url = `${ENDPOINT}/${nsu}?cnpjConsulta=${encodeURIComponent(consulta.cnpjPrestador)}`;
      const lote = normalizarLoteAdn(await this.transporte.getJson<unknown>(url));
      documentos.push(...lote.documentos);
      this.ultimoNsuConsultado = Math.max(this.ultimoNsuConsultado, lote.ultimoNsu);
      if (!lote.ultimoNsu || lote.ultimoNsu <= nsu || lote.ultimoNsu >= lote.maiorNsu) break;
      nsu = lote.ultimoNsu;
    }
    return documentos.filter((nota) => {
      const data = nota.dataEmissao.slice(0, 10);
      return nota.cnpjPrestador === consulta.cnpjPrestador && data >= consulta.inicio && data <= consulta.fim;
    });
  }
}
