import type { LegalDoc } from "./types"
import { contactEmail } from "@/lib/seo"

// Termos e Condições — tradução de cortesia (pt-BR) de terms.es.ts, que é a
// versão de referência. Manter a mesma estrutura, versão e data do original.

export const termsPt: LegalDoc = {
  title: "Termos e Condições",
  version: "1.3",
  updatedISO: "2026-11-28",
  updatedLabel: "28 de novembro de 2026",
  versionLabel: "Versão",
  updatedPrefix: "Última atualização:",
  intro:
    "Estes Termos e Condições regulam o uso da plataforma Araguaney. Ao criar uma conta ou utilizar a plataforma, você aceita estes termos. Se não estiver de acordo, você não deve usar a plataforma.",
  sections: [
    {
      heading: "O que é o Araguaney",
      blocks: [
        "O Araguaney é uma ferramenta de software para coordenar centros de coleta de ajuda humanitária: permite registrar doações em espécie por item, embalá-las em caixas homogêneas com código QR, consolidá-las em paletes e remessas e gerar manifestos, bem como visualizar o inventário agregado em nível nacional.",
        {
          emphasis:
            "O Araguaney é uma ferramenta de coordenação e gestão de inventário. NÃO transporta, entrega nem distribui ajuda, e NÃO garante que as doações cheguem a um destino ou beneficiário determinado. A logística, o transporte e os trâmites aduaneiros são de responsabilidade exclusiva dos centros e organizações que operam a ajuda.",
        },
        "O serviço é prestado sem fins lucrativos, com o objetivo de padronizar e coordenar a ajuda humanitária entre os centros de coleta e seus destinos de envio.",
      ],
    },
    {
      heading: "O Araguaney não é parte das doações",
      blocks: [
        "O Araguaney é um fornecedor de software. Não é parte de nenhuma doação registrada na plataforma e não é proprietário, depositário, transportador, consignatário nem intermediário dos bens doados.",
        "As doações são feitas aos centros de coleta. A relação com a pessoa doadora, a guarda dos bens e o seu despacho cabem ao centro que os recebe.",
      ],
    },
    {
      heading: "Os centros de coleta operam de forma independente",
      blocks: [
        "Cada centro de coleta que usa a plataforma é um operador independente. Decide quais doações aceita ou recusa, guarda-as, embala-as e despacha-as, e responde por fazê-lo de acordo com a lei que lhe for aplicável, incluídas a aduaneira e a fiscal.",
        "Os dados de identificação do centro que aparecem em manifestos e declarações são registrados pela administração da plataforma tal como o centro os fornece. O Araguaney os imprime sem validá-los e não presta assessoria sobre o regime fiscal nem aduaneiro de nenhum país.",
      ],
    },
    {
      heading: "A rastreabilidade não é um aval",
      blocks: [
        {
          emphasis:
            "O Araguaney não garante a licitude, a qualidade nem a origem dos bens que terceiros registram. A rastreabilidade, as validações automáticas e a auditoria que a plataforma oferece são ferramentas para os centros, não uma certificação do que contém uma caixa, um palete ou uma remessa.",
        },
      ],
    },
    {
      heading: "Contas e acesso",
      blocks: [
        "O acesso à plataforma é feito por convite. As contas são criadas por administradores ou coordenadores de um centro de coleta, e cada conta pertence a uma pessoa identificada por meio do seu e-mail.",
        "As contas são reservadas a pessoas maiores de idade. Quem coordena um centro é responsável por a quem concede acesso e deve verificar este requisito antes de criar uma conta. Pessoas menores de idade podem participar da operação física do centro sob supervisão, mas não recebem conta na plataforma.",
        {
          list: [
            "Você é responsável por manter a confidencialidade da sua senha e por toda atividade realizada na sua conta.",
            "Você deve fornecer informações verdadeiras e mantê-las atualizadas.",
            "Você não deve compartilhar sua conta nem permitir seu uso por terceiros não autorizados.",
            "Você deve nos notificar imediatamente sobre qualquer uso não autorizado da sua conta.",
          ],
        },
      ],
    },
    {
      heading: "Uso aceitável",
      blocks: [
        "Ao usar a plataforma, você se compromete a:",
        {
          list: [
            "Utilizá-la unicamente para fins legítimos de coordenação de ajuda humanitária.",
            "Registrar informações verdadeiras e precisas sobre as doações e o inventário.",
            "Não inserir dados pessoais de beneficiários finais (a plataforma não foi projetada para isso), nem dados de doadores fora dos campos previstos para isso.",
            "Não tentar violar a segurança da plataforma, acessar dados de outros centros sem autorização nem interferir no seu funcionamento.",
            "Não usar a plataforma para atividades ilícitas, fraudulentas ou que causem danos a terceiros.",
          ],
        },
        "O descumprimento destas regras pode resultar na suspensão ou no cancelamento da sua conta.",
      ],
    },
    {
      heading: "Regras de recusa de doações",
      blocks: [
        "Para garantir a qualidade e a segurança da ajuda, a plataforma aplica regras baseadas em diretrizes internacionais (entre elas as diretrizes de doação de medicamentos da OMS). Em particular:",
        {
          list: [
            "Os medicamentos devem ter pelo menos 365 dias de vida útil restante no momento do seu registro; caso contrário, são recusados.",
            "Os alimentos devem cumprir uma vida útil mínima configurável (por padrão, 180 dias).",
            "As substâncias controladas ficam bloqueadas e não podem ser registradas.",
            "Cada caixa deve ser homogênea: um único tipo de produto, lote e data de validade.",
          ],
        },
        "Estas validações fazem parte do serviço; os centros são responsáveis pela exatidão dos dados que registram e pelo cumprimento da regulamentação aplicável às doações que administram.",
      ],
    },
    {
      heading: "Titularidade da plataforma",
      blocks: [
        "O Araguaney é um projeto de Antony Delgado Casanova, titular dos direitos autorais (copyright) do código-fonte, do nome \"Araguaney\", do logotipo e do domínio araguaney.org. Não existe uma pessoa jurídica associada ao projeto.",
        "O código-fonte é publicado como software livre sob a licença AGPL-3.0 e está disponível em https://github.com/araguaney-org/araguaney. Qualquer pessoa pode usá-lo, estudá-lo, modificá-lo e implantar sua própria instância nos termos dessa licença.",
        "A marca não é licenciada junto com o código: uma instância derivada deve operar com outro nome e domínio, sem se apresentar como a instância oficial.",
      ],
    },
    {
      heading: "Propriedade e responsabilidade dos dados",
      blocks: [
        "Os dados de inventário que cada centro registra (doações, caixas, paletes, remessas e manifestos) pertencem ao centro que os registra. O Araguaney os hospeda e processa para prestar o serviço e para produzir a visão agregada nacional que permite a coordenação entre os centros.",
        "Cada centro é responsável pela veracidade, legalidade e exatidão das informações que insere. A plataforma não verifica de forma independente o conteúdo físico real das doações.",
        "Reservamo-nos o direito de usar dados agregados e anonimizados (sem identificar pessoas) para fins de coordenação, estatística e melhoria do serviço.",
      ],
    },
    {
      heading: "Disponibilidade e limitação de responsabilidade",
      blocks: [
        "A plataforma é oferecida \"no estado em que se encontra\" e \"conforme disponibilidade\". Esforçamo-nos para mantê-la operacional e segura, mas não garantimos que esteja livre de erros ou interrupções.",
        {
          emphasis:
            "Na máxima medida permitida pela lei, o Araguaney e as pessoas que o operam não serão responsáveis por danos indiretos, incidentais ou consequenciais decorrentes do uso ou da impossibilidade de uso da plataforma, incluindo a perda ou o atraso de doações, a falta de entrega de ajuda ou decisões tomadas com base nas informações exibidas. A plataforma é uma ferramenta de apoio à coordenação, não uma garantidora de resultados logísticos nem humanitários.",
        },
        "Nada nestes termos exclui responsabilidades que não possam ser limitadas de acordo com a lei aplicável.",
      ],
    },
    {
      heading: "Suspensão e cancelamento",
      blocks: [
        `Podemos suspender ou cancelar o acesso de uma conta que descumpra estes termos, que coloque em risco a segurança da plataforma ou de outros usuários, ou quando a lei o exigir. Você pode solicitar o cancelamento da sua conta a qualquer momento escrevendo para ${contactEmail("privacidad")}.`,
      ],
    },
    {
      heading: "Privacidade",
      blocks: [
        "O tratamento dos seus dados pessoais é regido pelo nosso Aviso de Privacidade, que é parte integrante destes termos. Recomendamos que você o leia para conhecer quais dados tratamos e como exercer seus direitos.",
      ],
    },
    {
      heading: "Alterações nestes termos",
      blocks: [
        "Podemos modificar estes Termos e Condições. Cada versão traz um número e uma data de última atualização visíveis no início deste documento. Quando a alteração for substancial, notificaremos você e, quando cabível, pediremos que aceite novamente os termos para continuar usando a plataforma.",
      ],
    },
    {
      heading: "Lei aplicável e jurisdição",
      blocks: [
        "Estes termos são regidos pelas leis dos Estados Unidos Mexicanos. Qualquer controvérsia relacionada à plataforma será submetida aos tribunais competentes no México, sem prejuízo dos direitos que a lei reconheça aos consumidores ou aos titulares de dados.",
      ],
    },
  ],
}
