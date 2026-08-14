import { ItemServicoExtra } from '../../types';

export function calculateServicosExtrasKPIs(list: ItemServicoExtra[]) {
  return {
    servicosIdentificados: list.length,
    aguardandoValidacao: list.filter((i) => i.situacao === 'Aguardando validação').length,
    aguardandoEmissao: list.filter((i) => i.situacao === 'Aguardando emissão').length,
    nfseEmitidas: list.filter((i) => i.nfseNumero && i.statusNfse !== 'Cancelada').length,
    valorExtraPrevisto: list.reduce((total, item) => total + item.valorEsperado, 0),
    valorExtraEmitido: list.filter((i) => i.nfseNumero && i.statusNfse !== 'Cancelada').reduce((total, item) => total + item.valorBrutoEmitido, 0),
    divergencias: list.filter((i) => i.situacao === 'Divergente' || (i.nfseNumero && i.statusNfse !== 'Cancelada' && i.diferenca !== 0)).length,
    semVinculo: list.filter((i) => i.semVinculo).length,
  };
}
