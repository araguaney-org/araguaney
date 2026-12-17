import type { GuideDefinition } from "./types"

export const queEsUnCentroDeAcopio: GuideDefinition = {
  key: "guias/que-es-un-centro-de-acopio",
  audience: "donors",
  cta: { primary: "necesidades", secondary: "registrar-centro" },
  related: [
    "guias/que-llevar-a-un-centro-de-acopio",
    "guias/requisitos-para-abrir-un-centro-de-acopio",
    "guias/como-organizar-un-centro-de-acopio",
  ],
  content: {
    es: {
      title: "Qué es un centro de acopio y para qué sirve",
      description:
        "Qué es un centro de acopio de ayuda humanitaria, para qué sirve, quién lo opera y qué pasa con lo que donas desde que entra hasta que llega a quien lo necesita.",
      shortTitle: "Qué es un centro de acopio",
      cardDesc:
        "Qué hace un centro de acopio de ayuda humanitaria, quién lo opera y el recorrido de una donación desde que entra hasta que llega a la zona afectada.",
      intro:
        "Un centro de acopio es un lugar temporal donde se reciben, clasifican y empacan donaciones en especie (agua, víveres, medicamentos, artículos de higiene) para enviarlas a una zona afectada por un desastre. No reparte directamente a las personas: junta, ordena y despacha, para que la ayuda llegue completa y en condiciones de usarse.",
      sections: [
        {
          h2: "Para qué sirve un centro de acopio",
          blocks: [
            {
              kind: "p",
              text: "Después de un sismo, una inundación o un huracán, miles de personas quieren ayudar al mismo tiempo y cada una trae algo distinto. Sin un punto que lo reciba y lo ordene, la ayuda llega mezclada, sin saber qué hay ni cuánto, y se atora en bodegas o en aduanas. El centro de acopio convierte esa generosidad dispersa en carga que se puede transportar y entregar.",
            },
            {
              kind: "cards",
              items: [
                { icon: "📥", title: "Recibe", desc: "Registra cada donación: qué es, cuánto, de qué lote y con qué caducidad." },
                { icon: "🔎", title: "Revisa", desc: "Rechaza lo que no sirve o no es seguro, como medicamentos por caducar o alimentos abiertos." },
                { icon: "📦", title: "Empaca", desc: "Arma cajas de un solo tipo de producto, con etiqueta, para que en destino no haya que abrirlas para saber qué traen." },
                { icon: "🚚", title: "Despacha", desc: "Consolida las cajas en tarimas y envíos con su lista de contenido, que es lo que pide quien transporta y quien revisa la carga." },
              ],
            },
          ],
        },
        {
          h2: "Quién opera un centro de acopio",
          blocks: [
            {
              kind: "p",
              text: "Casi siempre, voluntarios. Los abren iglesias, universidades, asociaciones de vecinos, comunidades de migrantes, empresas y gobiernos locales. Algunos duran unos días; otros funcionan meses mientras dura la emergencia. Lo que distingue a un centro confiable no es su tamaño, sino que sabe en todo momento qué tiene y a dónde se fue cada caja.",
            },
          ],
        },
        {
          h2: "El recorrido de tu donación",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Llegas con tu donación y un voluntario la registra.",
                "Se revisa: caducidad, empaque cerrado y que sea algo que se necesita.",
                "Se clasifica por tipo y se empaca en cajas homogéneas (por ejemplo, solo agua o solo arroz).",
                "Cada caja recibe una etiqueta o un código que dice qué contiene.",
                "Las cajas se agrupan en tarimas y las tarimas en un envío con su manifiesto de carga.",
                "El envío viaja a la zona afectada, donde otra organización distribuye a las familias.",
              ],
            },
          ],
        },
        {
          h2: "Centro de acopio no es lo mismo que albergue ni que banco de alimentos",
          blocks: [
            {
              kind: "table",
              head: ["Lugar", "Qué hace", "Atiende a personas"],
              rows: [
                ["Centro de acopio", "Recibe, ordena y envía donaciones", "No, despacha carga"],
                ["Albergue o refugio", "Da techo, comida y resguardo temporal", "Sí"],
                ["Banco de alimentos", "Rescata y distribuye alimentos de forma permanente", "Sí, por medio de organizaciones"],
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "En internet, \"centro de acopio\" también se usa para puntos de reciclaje o de paquetería. Esta guía habla solo de los de ayuda humanitaria.",
            },
          ],
        },
        {
          h2: "Cómo saber qué necesita un centro antes de ir",
          blocks: [
            {
              kind: "p",
              text: "Lo que falta cambia cada día. Llevar lo que ya sobra ocupa espacio y horas de voluntarios que se necesitan para otra cosa. Antes de comprar, revisa la lista que publica el centro o las prioridades de las campañas que usan Araguaney, que marcan por categoría qué urge y qué no traer por ahora.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué es un centro de acopio?",
          a: "Es un lugar temporal donde se reciben, clasifican y empacan donaciones en especie para enviarlas a una zona afectada por un desastre. Junta y ordena la ayuda; la entrega a las familias la hace otra organización en destino.",
        },
        {
          q: "¿Para qué sirve un centro de acopio?",
          a: "Para que la ayuda llegue completa y utilizable: registra lo que entra, rechaza lo que no sirve, empaca por tipo de producto y prepara envíos con la documentación que pide el transporte.",
        },
        {
          q: "¿Quién puede abrir un centro de acopio?",
          a: "Cualquier grupo organizado: una asociación, una iglesia, una escuela, una empresa o un gobierno local. Conviene coordinarse con protección civil y con la organización que recibirá la carga en destino.",
        },
        {
          q: "¿Un centro de acopio reparte la ayuda a las personas?",
          a: "Normalmente no. Despacha la carga a la zona afectada, donde la distribuyen albergues, organizaciones locales o autoridades.",
        },
      ],
    },
    en: {
      title: "What is a collection center and what is it for",
      description:
        "What a humanitarian collection center is, what it does, who runs it, and what happens to your donation from the moment it arrives until it reaches the people who need it.",
      shortTitle: "What is a collection center",
      cardDesc:
        "What a humanitarian collection center does, who runs it, and the journey of a donation from intake to the affected area.",
      intro:
        "A collection center is a temporary site where in-kind donations (water, food, medicine, hygiene items) are received, sorted and packed to be shipped to an area hit by a disaster. It does not hand aid to people directly: it gathers, organizes and dispatches, so that aid arrives complete and ready to use.",
      sections: [
        {
          h2: "What a collection center is for",
          blocks: [
            {
              kind: "p",
              text: "After an earthquake, a flood or a hurricane, thousands of people want to help at once and each brings something different. Without a place to receive and organize it, aid arrives mixed, nobody knows what there is or how much, and it gets stuck in warehouses or at customs. The collection center turns scattered generosity into cargo that can be transported and delivered.",
            },
            {
              kind: "cards",
              items: [
                { icon: "📥", title: "Receives", desc: "Records each donation: what it is, how much, which batch and which expiry date." },
                { icon: "🔎", title: "Checks", desc: "Rejects what is useless or unsafe, such as medicine about to expire or opened food." },
                { icon: "📦", title: "Packs", desc: "Builds single-product boxes with a label, so nobody at the destination has to open them to know what's inside." },
                { icon: "🚚", title: "Dispatches", desc: "Consolidates boxes into pallets and shipments with a content list, which is what carriers and inspectors ask for." },
              ],
            },
          ],
        },
        {
          h2: "Who runs a collection center",
          blocks: [
            {
              kind: "p",
              text: "Almost always, volunteers. Churches, universities, neighborhood associations, diaspora communities, companies and local governments open them. Some last a few days; others run for months while the emergency lasts. What makes a center trustworthy is not its size but that it knows at every moment what it holds and where every box went.",
            },
          ],
        },
        {
          h2: "The journey of your donation",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "You arrive with your donation and a volunteer records it.",
                "It is checked: expiry date, sealed packaging and whether it is actually needed.",
                "It is sorted by type and packed into homogeneous boxes (for example, only water or only rice).",
                "Each box gets a label or code stating what it contains.",
                "Boxes are grouped into pallets, and pallets into a shipment with its cargo manifest.",
                "The shipment travels to the affected area, where another organization distributes to families.",
              ],
            },
          ],
        },
        {
          h2: "A collection center is not a shelter or a food bank",
          blocks: [
            {
              kind: "table",
              head: ["Place", "What it does", "Serves people directly"],
              rows: [
                ["Collection center", "Receives, organizes and ships donations", "No, it dispatches cargo"],
                ["Shelter", "Provides temporary housing, food and safety", "Yes"],
                ["Food bank", "Rescues and distributes food on an ongoing basis", "Yes, through partner organizations"],
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "Online, \"collection center\" can also mean a recycling drop-off or a parcel pickup point. This guide covers only humanitarian aid collection centers.",
            },
          ],
        },
        {
          h2: "How to know what a center needs before you go",
          blocks: [
            {
              kind: "p",
              text: "What is missing changes every day. Bringing what is already in surplus takes up space and volunteer hours needed elsewhere. Before buying, check the list the center publishes, or the priorities of the campaigns using Araguaney, which mark by category what is urgent and what not to bring for now.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "What is a collection center?",
          a: "A temporary site where in-kind donations are received, sorted and packed to be shipped to a disaster area. It gathers and organizes aid; distribution to families is done by another organization at the destination.",
        },
        {
          q: "What is a collection center for?",
          a: "To make aid arrive complete and usable: it records what comes in, rejects what is unusable, packs by product type and prepares shipments with the paperwork carriers require.",
        },
        {
          q: "Who can open a collection center?",
          a: "Any organized group: an association, a church, a school, a company or a local government. It is wise to coordinate with civil protection and with the organization receiving the cargo at the destination.",
        },
        {
          q: "Does a collection center hand aid to people?",
          a: "Usually not. It ships cargo to the affected area, where shelters, local organizations or authorities distribute it.",
        },
      ],
    },
    pt: {
      title: "O que é um centro de coleta de doações e para que serve",
      description:
        "O que é um centro de coleta de ajuda humanitária, para que serve, quem o opera e o que acontece com a sua doação desde a entrada até chegar a quem precisa.",
      shortTitle: "O que é um centro de coleta",
      cardDesc:
        "O que faz um centro de coleta de ajuda humanitária, quem o opera e o caminho de uma doação desde a entrada até a área atingida.",
      intro:
        "Um centro de coleta (ou ponto de arrecadação) é um local temporário onde doações em espécie (água, alimentos, medicamentos, itens de higiene) são recebidas, triadas e embaladas para serem enviadas a uma área atingida por um desastre. Ele não entrega a ajuda diretamente às pessoas: reúne, organiza e despacha, para que a ajuda chegue completa e em condições de uso.",
      sections: [
        {
          h2: "Para que serve um centro de coleta",
          blocks: [
            {
              kind: "p",
              text: "Depois de um terremoto, de uma enchente ou de um furacão, milhares de pessoas querem ajudar ao mesmo tempo e cada uma traz algo diferente. Sem um ponto que receba e organize, a ajuda chega misturada, ninguém sabe o que há nem quanto, e ela fica parada em depósitos ou na alfândega. O centro de coleta transforma a generosidade dispersa em carga que pode ser transportada e entregue.",
            },
            {
              kind: "cards",
              items: [
                { icon: "📥", title: "Recebe", desc: "Registra cada doação: o que é, quanto, de qual lote e com qual validade." },
                { icon: "🔎", title: "Confere", desc: "Recusa o que não serve ou não é seguro, como medicamentos perto do vencimento ou alimentos abertos." },
                { icon: "📦", title: "Embala", desc: "Monta caixas de um só tipo de produto, com etiqueta, para que no destino ninguém precise abri-las para saber o que contêm." },
                { icon: "🚚", title: "Despacha", desc: "Consolida as caixas em paletes e envios com a lista de conteúdo, que é o que pedem a transportadora e a fiscalização." },
              ],
            },
          ],
        },
        {
          h2: "Quem opera um centro de coleta",
          blocks: [
            {
              kind: "p",
              text: "Quase sempre, voluntários. Igrejas, universidades, associações de moradores, comunidades de imigrantes, empresas e prefeituras os abrem. Alguns duram poucos dias; outros funcionam por meses enquanto dura a emergência. O que torna um centro confiável não é o tamanho, e sim saber a todo momento o que tem e para onde foi cada caixa.",
            },
          ],
        },
        {
          h2: "O caminho da sua doação",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Você chega com a sua doação e um voluntário a registra.",
                "Ela é conferida: validade, embalagem fechada e se é algo de que se precisa.",
                "É separada por tipo e embalada em caixas homogêneas (por exemplo, só água ou só arroz).",
                "Cada caixa recebe uma etiqueta ou um código que diz o que contém.",
                "As caixas são agrupadas em paletes, e os paletes em um envio com o manifesto de carga.",
                "O envio segue para a área atingida, onde outra organização distribui às famílias.",
              ],
            },
          ],
        },
        {
          h2: "Centro de coleta não é abrigo nem banco de alimentos",
          blocks: [
            {
              kind: "table",
              head: ["Local", "O que faz", "Atende pessoas diretamente"],
              rows: [
                ["Centro de coleta", "Recebe, organiza e envia doações", "Não, despacha carga"],
                ["Abrigo", "Oferece moradia temporária, comida e proteção", "Sim"],
                ["Banco de alimentos", "Resgata e distribui alimentos de forma permanente", "Sim, por meio de organizações parceiras"],
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "Na internet, \"ponto de coleta\" também se usa para reciclagem ou retirada de encomendas. Este guia trata só dos centros de coleta de ajuda humanitária.",
            },
          ],
        },
        {
          h2: "Como saber do que um centro precisa antes de ir",
          blocks: [
            {
              kind: "p",
              text: "O que falta muda todos os dias. Levar o que já sobra ocupa espaço e horas de voluntários que fazem falta em outra tarefa. Antes de comprar, confira a lista que o centro publica ou as prioridades das campanhas que usam o Araguaney, que indicam por categoria o que é urgente e o que não trazer por enquanto.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "O que é um centro de coleta de doações?",
          a: "É um local temporário onde doações em espécie são recebidas, triadas e embaladas para serem enviadas a uma área atingida por um desastre. Ele reúne e organiza a ajuda; a entrega às famílias é feita por outra organização no destino.",
        },
        {
          q: "Para que serve um centro de coleta?",
          a: "Para que a ajuda chegue completa e utilizável: registra o que entra, recusa o que não serve, embala por tipo de produto e prepara envios com a documentação que o transporte exige.",
        },
        {
          q: "Quem pode abrir um centro de coleta?",
          a: "Qualquer grupo organizado: uma associação, uma igreja, uma escola, uma empresa ou uma prefeitura. Vale coordenar com a Defesa Civil e com a organização que vai receber a carga no destino.",
        },
        {
          q: "O centro de coleta entrega a ajuda às pessoas?",
          a: "Normalmente não. Ele despacha a carga para a área atingida, onde abrigos, organizações locais ou autoridades fazem a distribuição.",
        },
      ],
    },
  },
}
