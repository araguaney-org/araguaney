import type { LegalDoc } from "./types"

// Política de Aceitação de Doações — tradução de cortesia (pt-BR) de
// acceptance-policy.es.ts, que é a versão de referência revisada por um
// advogado. Como o original, descreve o mecanismo do limite de volume, nunca
// o seu valor.

export const acceptancePolicyPt: LegalDoc = {
  title: "Política de Aceitação de Doações",
  version: "1.0",
  updatedISO: "2026-11-28",
  updatedLabel: "28 de novembro de 2026",
  versionLabel: "Versão",
  updatedPrefix: "Última atualização:",
  intro:
    "Os centros de coleta que usam o Araguaney recebem doações em espécie de pessoas e de empresas. Esta política explica o que se pede a quem doa em cada caso. A regra geral é que doar não dê trabalho: os requisitos crescem apenas onde cresce o risco.",
  sections: [
    {
      heading: "Doações de pessoas, em volume doméstico",
      blocks: [
        "Uma pessoa que doa o que cabe em uma casa não precisa se identificar nem preencher mais nada. A doação pode ser anônima e é registrada ao ser recebida.",
      ],
    },
    {
      heading: "Doações de empresas ou organizações",
      blocks: [
        "Quando quem doa é uma empresa ou organização, o centro registra quem ela é e a doação é aceita nos termos dos Termos de Doação em Espécie, cuja aceitação fica registrada com sua versão e data.",
      ],
    },
    {
      heading: "Doações de volume atípico",
      blocks: [
        "A partir de certo volume, uma doação não pode permanecer anônima, independentemente de quem a faça: o centro pede que a pessoa ou empresa doadora seja identificada antes de recebê-la.",
        "Não é um limite ao que se pode doar. Uma doação grande é recebida da mesma forma; a única coisa que muda é que ela deixa de ser anônima. Se quem doa preferir não se identificar, a coordenação do centro decide se a aceita.",
      ],
    },
    {
      heading: "O que nenhuma doação inclui",
      blocks: [
        "Ao doar, ninguém adquire o direito de escolher quem recebe os bens no destino, de pedir que viajem juntos ou de rastreá-los até a entrega final. Os centros consolidam as doações e decidem as remessas de acordo com as necessidades que atendem. Esta regra protege a ajuda humanitária de ser usada para movimentar mercadorias com outros fins.",
      ],
    },
    {
      heading: "Direito de recusa",
      blocks: [
        "Qualquer centro pode recusar uma doação, total ou parcialmente, sem expressar o motivo. A plataforma, além disso, recusa automaticamente o que não cumpre as regras de doação publicadas, como medicamentos próximos do vencimento ou substâncias controladas.",
      ],
    },
    {
      heading: "O que esta política não faz",
      blocks: [
        "Os centros não investigam quem doa nem verificam documentos de identidade, e a plataforma não consulta listas de sanções. O Araguaney não lida com dinheiro, e os controles se mantêm proporcionais a esse risco: identificar quando for necessário, escalar quando algo não se encaixar e recusar quando for cabível.",
      ],
    },
  ],
}
