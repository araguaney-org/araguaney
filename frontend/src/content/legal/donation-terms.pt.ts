import type { LegalDoc } from "./types"

// Termos de Doação em Espécie — tradução de cortesia (pt-BR) de
// donation-terms.es.ts, que é a versão de referência revisada por um
// advogado. A versão deve acompanhar CURRENT_DONATION_TERMS_VERSION em
// backend/app/legal.py, igual ao original.

export const donationTermsPt: LegalDoc = {
  title: "Termos de Doação em Espécie",
  version: "1.1",
  updatedISO: "2026-11-28",
  updatedLabel: "28 de novembro de 2026",
  versionLabel: "Versão",
  updatedPrefix: "Última atualização:",
  intro:
    "Estes termos se aplicam a toda doação em espécie registrada no Araguaney, seja quando a pessoa doadora a registra on-line, seja quando um centro de coleta a registra ao recebê-la. Quem doa os aceita ao registrar sua doação. A doação é feita ao centro de coleta que a recebe; o Araguaney é a ferramenta de software que o centro usa para registrá-la e não é parte da doação.",
  sections: [
    {
      heading: "1. Transferência pura e irrevogável",
      blocks: [
        "A doação transfere a propriedade dos bens ao centro de coleta que os recebe, de forma pura, simples, incondicional e irrevogável, nos termos que a lei aplicável reconhece à doação pura.",
        "Uma vez recebidos os bens, a pessoa doadora não conserva o direito de pedir sua devolução, de mudar seu destino nem de condicionar seu uso.",
      ],
    },
    {
      heading: "2. Sem contraprestação nem benefício",
      blocks: [
        "A pessoa doadora declara que não recebe nem espera, em troca da doação, pagamento, contraprestação, benefício comercial nem vantagem de nenhum tipo, nem para si nem para terceiros.",
      ],
    },
    {
      heading: "3. Sem designação de destino",
      blocks: [
        "A pessoa doadora não adquire o direito de designar destinatário, consignatário nem beneficiário dos bens, nem de que estes sejam mantidos agrupados, separados ou identificáveis durante o transporte ou no destino.",
        "Escolher um centro ou uma campanha ao registrar a doação expressa uma intenção e ajuda na coordenação, mas não obriga o centro a um destino determinado. O centro consolida as doações com outras e decide sua remessa de acordo com as necessidades que atende.",
        {
          emphasis:
            "Por esse motivo, o centro não informa a quem doa quem recebe os bens no destino nem oferece rastreá-los até sua entrega final.",
        },
      ],
    },
    {
      heading: "4. Procedência lícita",
      blocks: [
        "A pessoa doadora declara que os bens são de sua legítima propriedade, que tem o direito de doá-los e que sua procedência é lícita.",
      ],
    },
    {
      heading: "5. Sem vínculo com quem recebe no destino",
      blocks: [
        "A pessoa doadora declara que não tem vínculo de propriedade, controle nem interesse econômico com as pessoas ou organizações que recebam os bens no destino, e que não pretende obter, por meio da doação, que os bens cheguem a uma delas em particular.",
      ],
    },
    {
      heading: "6. Direito de recusa do centro",
      blocks: [
        "O centro de coleta pode recusar qualquer doação, total ou parcialmente, sem necessidade de expressar o motivo.",
        "Além disso, a plataforma recusa automaticamente o que não cumpre as regras de doação publicadas nos Termos e Condições, como medicamentos com vida útil insuficiente ou substâncias controladas.",
      ],
    },
    {
      heading: "7. Efeitos fiscais",
      blocks: [
        "O Araguaney não emite recibos, comprovantes nem declarações com efeitos fiscais, e registrar uma doação na plataforma não gera, por si só, nenhum direito fiscal.",
        "Se o centro que recebe a doação pode emitir um comprovante depende do seu próprio regime, e isso é tratado diretamente com esse centro.",
      ],
    },
    {
      heading: "8. Dados da pessoa doadora",
      blocks: [
        "É possível doar de forma anônima. Quando a pessoa doadora se identifica, seus dados são tratados de acordo com o Aviso de Privacidade, nunca aparecem em uma página pública e, se o registro on-line não for confirmado, são eliminados no prazo que esse aviso declara.",
        "Para certas doações, o centro pode pedir que a pessoa doadora se identifique antes de recebê-las. A Política de Aceitação de Doações explica em quais casos.",
      ],
    },
    {
      heading: "9. Versão e alterações",
      blocks: [
        "Cada aceitação fica registrada com a versão destes termos que a pessoa doadora aceitou e a data. Uma alteração posterior não modifica as doações já feitas, que se regem pela versão aceita no momento em que foram feitas.",
      ],
    },
  ],
}
