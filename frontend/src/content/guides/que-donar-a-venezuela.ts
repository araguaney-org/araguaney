import type { GuideDefinition } from "./types"

export const queDonarAVenezuela: GuideDefinition = {
  key: "guias/que-donar-a-venezuela",
  audience: "donors",
  cta: { primary: "necesidades", secondary: "donar" },
  related: [
    "guias/como-donar-medicamentos",
    "guias/que-necesitan-los-damnificados",
    "guias/como-preparar-carga-humanitaria-para-aduana",
  ],
  content: {
    es: {
      title: "Qué donar a Venezuela y cómo ayudar desde México",
      description:
        "Qué donar a Venezuela tras los sismos: medicamentos, insumos e higiene, cómo elegir un centro de acopio y qué evitar para que tu donación sí llegue.",
      shortTitle: "Qué donar a Venezuela",
      cardDesc:
        "Qué donar a Venezuela después de los sismos de junio de 2026, qué medicamentos sirven y cómo ayudar desde México a través de un centro de acopio organizado.",
      intro:
        "Para ayudar a Venezuela después de los sismos de junio de 2026, lo más útil es donar a través de un centro de acopio organizado lo que ese centro reporta como faltante: casi siempre medicamentos con al menos un año de vigencia, insumos médicos, artículos de higiene y alimentos no perecederos. Un centro que registra cada artículo y envía con manifiesto de carga hace que tu donación pueda viajar, pasar revisión y llegar a quien la necesita.",
      sections: [
        {
          h2: "Cómo ayudar a Venezuela desde México (y desde otros países)",
          blocks: [
            {
              kind: "p",
              text: "El doble sismo del 24 de junio de 2026 en el norte de Venezuela movió a miles de personas a ayudar desde fuera, sobre todo desde México, donde vive una comunidad venezolana grande. La buena voluntad sobra; lo que hace la diferencia es el orden. Una donación suelta, sin registro y mezclada con otras cosas, difícilmente cruza una frontera. Una caja de un solo producto, con su lote, su caducidad y su lugar en un manifiesto, sí.",
            },
            {
              kind: "cards",
              items: [
                { icon: "📍", title: "Elige un centro organizado", desc: "Uno que reciba artículo por artículo, empaque por tipo de producto y diga a dónde envía y con qué organización se coordina en destino." },
                { icon: "📋", title: "Revisa qué falta", desc: "Lo que se necesita cambia cada semana. Dona lo que el centro reporta como faltante, no lo que ya sobra." },
                { icon: "📦", title: "Lleva todo sellado", desc: "Producto nuevo, en su empaque original y con caducidad visible. Lo abierto no se puede enviar." },
                { icon: "🤝", title: "Considera el dinero", desc: "Una aportación en efectivo a una organización establecida suele ser la ayuda más flexible, porque compra lo que falta cerca de la zona y sin flete." },
              ],
            },
          ],
        },
        {
          h2: "Qué donar a Venezuela: lo que suelen pedir los centros",
          blocks: [
            {
              kind: "p",
              text: "No existe una lista fija: depende de la fase de la emergencia y de lo que ya se envió. Esta tabla resume las categorías que más se piden para un envío internacional y lo que conviene cuidar en cada una.",
            },
            {
              kind: "table",
              head: ["Categoría", "Ejemplos", "Qué cuidar"],
              rows: [
                ["Medicamentos", "Analgésicos, antibióticos, antihipertensivos, medicamentos para diabetes", "Al menos un año de vigencia, empaque cerrado, sin muestras médicas"],
                ["Insumos médicos", "Gasas, vendas, jeringas, guantes, material de curación", "Nuevos, sellados y con su caducidad cuando la tienen"],
                ["Higiene", "Jabón, pasta y cepillos de dientes, toallas sanitarias, pañales", "Producto nuevo, separado por tipo"],
                ["Alimentos no perecederos", "Leche en polvo, atún, granos, cereales, fórmula infantil si se pide", "Vida útil larga, latas sin golpes, sin vidrio"],
                ["Agua", "Agua embotellada, pastillas o filtros para potabilizar", "Pesa mucho para un envío internacional: dónala solo si el centro la pide"],
              ],
            },
          ],
        },
        {
          h2: "Qué medicamentos donar a Venezuela",
          blocks: [
            {
              kind: "p",
              text: "Los medicamentos son lo más pedido y también lo que más se rechaza. Las Directrices de la OMS sobre donativos de medicamentos piden donar según la necesidad expresada en destino, con vida útil suficiente al llegar y etiquetado en un idioma que se entienda allá. Los centros que usan Araguaney aplican esas reglas al recibir, antes de sellar la caja.",
            },
            {
              kind: "checklist",
              items: [
                "Que le queden al menos 365 días de vigencia el día que lo entregas.",
                "Empaque original cerrado, con el nombre genérico (DCI) visible.",
                "Lote, forma farmacéutica (tableta, jarabe, ampolleta) y concentración legibles.",
                "Etiqueta en español: en Venezuela se lee en español.",
                "Nada abierto, a medio usar, devuelto por un paciente ni marcado como muestra médica.",
                "Nada controlado (psicotrópicos, estupefacientes): el centro lo bloquea en la recepción.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "Si vas a comprar medicamentos para donar, pregunta antes cuáles faltan. Diez cajas de un analgésico que ya sobra ocupan el lugar de un antihipertensivo que no hay.",
            },
          ],
        },
        {
          h2: "Qué no enviar",
          blocks: [
            {
              kind: "list",
              items: [
                "Ropa usada: pesa, ocupa volumen y casi nunca es lo que falta en un envío internacional.",
                "Perecederos: fruta, pan, comida preparada. No aguantan el tiempo de viaje.",
                "Cajas mezcladas con un poco de todo: en destino hay que abrirlas y reclasificarlas, y se atoran en la revisión.",
                "Medicamentos sueltos, en bolsitas, sin caja o sin caducidad legible.",
                "Productos en frascos de vidrio, aerosoles o líquidos inflamables, que complican el transporte.",
              ],
            },
            {
              kind: "p",
              text: "El sector humanitario llama \"segundo desastre\" a las donaciones que nadie pidió: llenan bodegas, consumen horas de voluntarios y a veces terminan destruidas. Donar menos, pero lo que falta, ayuda más.",
            },
          ],
        },
        {
          h2: "Centro de acopio o caja por paquetería: dos cosas distintas",
          blocks: [
            {
              kind: "p",
              text: "Mandar una caja personal a tu familia por una empresa de paquetería es un envío privado: lo paga quien lo manda, viaja con las reglas de esa empresa y llega a una persona en particular. Esta guía no cubre ese caso. Donar a un centro de acopio es distinto: la donación se vuelve parte de una carga humanitaria consolidada que recibe y distribuye una organización en destino.",
            },
            {
              kind: "callout",
              tone: "warn",
              title: "Sobre aduana",
              text: "Las reglas de importación y aduana las fija cada país y cambian. No las damos por hechas aquí. Para un envío humanitario, el centro debe preparar su lista de empaque y confirmar los requisitos con un agente aduanal o despachante; para una caja personal, pregunta directamente a la empresa de paquetería.",
            },
          ],
        },
        {
          h2: "Cómo encontrar un centro de acopio para Venezuela y saber qué falta",
          blocks: [
            {
              kind: "p",
              text: "Busca centros que publiquen qué reciben, a dónde envían y con quién se coordinan en Venezuela. Los que usan Araguaney registran cada donación caja por caja y su inventario se suma en un panel público que muestra qué hay y qué falta por categoría en todos los centros. Revisarlo antes de comprar te dice dónde rinde más tu donación.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué donar a Venezuela?",
          a: "Lo que el centro de acopio reporta como faltante. Por lo general son medicamentos con al menos un año de vigencia, insumos médicos, artículos de higiene y alimentos no perecederos, todo nuevo y sellado.",
        },
        {
          q: "¿Qué medicamentos donar a Venezuela?",
          a: "Los que el centro pide, en su empaque original cerrado, con nombre genérico, lote y caducidad visibles y al menos 365 días de vigencia. No se aceptan muestras médicas, medicamentos abiertos ni controlados.",
        },
        {
          q: "¿Dónde hay un centro de acopio para Venezuela?",
          a: "En muchas ciudades de México hay centros abiertos por comunidades venezolanas, iglesias y asociaciones. Elige uno que diga a dónde envía y con qué organización se coordina en destino, y revisa qué le falta antes de ir.",
        },
        {
          q: "¿Cómo ayudar a Venezuela desde México?",
          a: "Donando lo que falta en un centro de acopio organizado, dando tu tiempo como voluntario en uno o aportando dinero a una organización establecida, que puede comprar cerca de la zona afectada.",
        },
        {
          q: "¿Puedo mandar una caja a mi familia en Venezuela?",
          a: "Es un envío privado por paquetería, distinto de una donación humanitaria. Pregunta las reglas a la empresa que lo transporta; esta guía no las cubre.",
        },
      ],
      sources: [
        { label: "OMS: Directrices sobre donativos de medicamentos (2010)", url: "https://www.who.int/publications/i/item/9789241501989" },
      ],
    },
    en: {
      title: "What to donate to Venezuela and how to help from abroad",
      description:
        "What to donate to Venezuela after the earthquakes: medicine, medical supplies and hygiene items, how to choose a collection center and what to avoid sending.",
      shortTitle: "What to donate to Venezuela",
      cardDesc:
        "What to donate to Venezuela after the June 2026 earthquakes, which medicines are useful and how to help from Mexico or elsewhere through an organized collection center.",
      intro:
        "To help Venezuela after the June 2026 earthquakes, the most useful thing is to give, through an organized collection center, whatever that center reports as missing: usually medicine with at least one year of shelf life left, medical supplies, hygiene items and non-perishable food. A center that records every item and ships with a cargo manifest makes it possible for your donation to travel, clear inspection and reach the people who need it.",
      sections: [
        {
          h2: "How to help Venezuela from Mexico (and other countries)",
          blocks: [
            {
              kind: "p",
              text: "The double earthquake of June 24, 2026 in northern Venezuela moved thousands of people abroad to help, especially in Mexico, home to a large Venezuelan community. Goodwill is plentiful; what makes the difference is organization. A loose donation, unrecorded and mixed with other things, will hardly cross a border. A box holding a single product, with its batch, its expiry date and its line on a manifest, will.",
            },
            {
              kind: "cards",
              items: [
                { icon: "📍", title: "Pick an organized center", desc: "One that records item by item, packs by product type and says where it ships and which organization it works with at the destination." },
                { icon: "📋", title: "Check what is missing", desc: "Needs change every week. Give what the center reports as missing, not what is already in surplus." },
                { icon: "📦", title: "Bring everything sealed", desc: "New products in their original packaging with a visible expiry date. Opened items cannot be shipped." },
                { icon: "🤝", title: "Consider giving money", desc: "Cash to an established organization is often the most flexible help: it buys what is missing close to the affected area, with no freight." },
              ],
            },
          ],
        },
        {
          h2: "What to donate to Venezuela: what centers usually ask for",
          blocks: [
            {
              kind: "p",
              text: "There is no fixed list: it depends on the phase of the emergency and on what has already been shipped. This table sums up the categories most requested for an international shipment and what to watch in each.",
            },
            {
              kind: "table",
              head: ["Category", "Examples", "What to watch"],
              rows: [
                ["Medicine", "Pain relievers, antibiotics, blood pressure and diabetes medication", "At least one year of shelf life, sealed packaging, no free samples"],
                ["Medical supplies", "Gauze, bandages, syringes, gloves, wound care materials", "New, sealed and with an expiry date when they have one"],
                ["Hygiene", "Soap, toothpaste and toothbrushes, menstrual pads, diapers", "New products, separated by type"],
                ["Non-perishable food", "Powdered milk, canned tuna, grains, cereal, infant formula if requested", "Long shelf life, undented cans, no glass"],
                ["Water", "Bottled water, purification tablets or filters", "Very heavy for an international shipment: give it only if the center asks"],
              ],
            },
          ],
        },
        {
          h2: "Which medicines to donate to Venezuela",
          blocks: [
            {
              kind: "p",
              text: "Medicine is the most requested item and also the most rejected. The WHO Guidelines for medicine donations ask that donations respond to the need expressed at the destination, have enough shelf life on arrival and be labelled in a language understood there. Centers using Araguaney apply those rules at intake, before a box is sealed.",
            },
            {
              kind: "checklist",
              items: [
                "At least 365 days of shelf life left on the day you hand it in.",
                "Original sealed packaging, with the generic name (INN) visible.",
                "Batch, dosage form (tablet, syrup, ampoule) and strength legible.",
                "Spanish labelling: Spanish is what is read in Venezuela.",
                "Nothing opened, half used, returned by a patient or marked as a free sample.",
                "No controlled substances: the center blocks them at intake.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "If you plan to buy medicine to donate, ask first which ones are missing. Ten boxes of a pain reliever already in surplus take the place of a blood pressure drug nobody has.",
            },
          ],
        },
        {
          h2: "What not to send",
          blocks: [
            {
              kind: "list",
              items: [
                "Used clothing: it is heavy, bulky and rarely what is missing in an international shipment.",
                "Perishables: fruit, bread, prepared food. They will not survive the journey.",
                "Mixed boxes with a bit of everything: they must be opened and re-sorted at the destination and get stuck at inspection.",
                "Loose medicine, in small bags, without a box or a legible expiry date.",
                "Glass jars, aerosols or flammable liquids, which complicate transport.",
              ],
            },
            {
              kind: "p",
              text: "The humanitarian sector calls unsolicited donations a \"second disaster\": they fill warehouses, eat up volunteer hours and sometimes end up destroyed. Giving less, but giving what is missing, helps more.",
            },
          ],
        },
        {
          h2: "Collection center or courier parcel: two different things",
          blocks: [
            {
              kind: "p",
              text: "Sending a personal box to your family through a courier is a private shipment: the sender pays, it travels under that company's rules and it reaches one specific person. This guide does not cover that case. Giving to a collection center is different: your donation becomes part of a consolidated humanitarian cargo received and distributed by an organization at the destination.",
            },
            {
              kind: "callout",
              tone: "warn",
              title: "About customs",
              text: "Import and customs rules are set by each country and they change. We do not state them here. For a humanitarian shipment, the center should prepare its packing list and confirm the requirements with a customs broker; for a personal parcel, ask the courier directly.",
            },
          ],
        },
        {
          h2: "How to find a collection center for Venezuela and see what is missing",
          blocks: [
            {
              kind: "p",
              text: "Look for centers that publish what they accept, where they ship and who they coordinate with in Venezuela. Centers using Araguaney record every donation box by box, and their inventory adds up on a public panel showing what there is and what is missing by category across all centers. Checking it before you buy tells you where your donation goes furthest.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "What should I donate to Venezuela?",
          a: "Whatever the collection center reports as missing. Usually that means medicine with at least one year of shelf life, medical supplies, hygiene items and non-perishable food, all new and sealed.",
        },
        {
          q: "Which medicines can I donate to Venezuela?",
          a: "The ones the center asks for, in their original sealed packaging, with generic name, batch and expiry date visible and at least 365 days of shelf life. Free samples, opened medicine and controlled substances are not accepted.",
        },
        {
          q: "Where can I find a collection center for Venezuela?",
          a: "Many cities in Mexico and elsewhere have centers opened by Venezuelan communities, churches and associations. Pick one that says where it ships and which organization it works with at the destination, and check what it is missing before you go.",
        },
        {
          q: "How can I help Venezuela from abroad?",
          a: "By giving what is missing at an organized collection center, volunteering at one, or giving money to an established organization that can buy close to the affected area.",
        },
        {
          q: "Can I send a box to my family in Venezuela?",
          a: "That is a private courier shipment, not a humanitarian donation. Ask the company carrying it about its rules; this guide does not cover them.",
        },
      ],
      sources: [
        { label: "WHO: Guidelines for medicine donations (2010)", url: "https://www.who.int/publications/i/item/9789241501989" },
      ],
    },
    pt: {
      title: "O que doar para a Venezuela e como ajudar de fora",
      description:
        "O que doar para a Venezuela depois dos terremotos: medicamentos, insumos e higiene, como escolher um centro de coleta e o que evitar para a doação chegar.",
      shortTitle: "O que doar para a Venezuela",
      cardDesc:
        "O que doar para a Venezuela depois dos terremotos de junho de 2026, quais medicamentos servem e como ajudar do Brasil ou de outro país por meio de um centro de coleta organizado.",
      intro:
        "Para ajudar a Venezuela depois dos terremotos de junho de 2026, o mais útil é doar, por meio de um centro de coleta organizado, aquilo que esse centro informa que está faltando: quase sempre medicamentos com pelo menos um ano de validade, insumos médicos, itens de higiene e alimentos não perecíveis. Um centro que registra cada item e envia com manifesto de carga faz a sua doação conseguir viajar, passar pela fiscalização e chegar a quem precisa.",
      sections: [
        {
          h2: "Como ajudar a Venezuela do Brasil e de outros países",
          blocks: [
            {
              kind: "p",
              text: "O duplo terremoto de 24 de junho de 2026 no norte da Venezuela mobilizou milhares de pessoas fora do país, no México, no Brasil, que faz fronteira com a Venezuela, e em muitos outros lugares. Boa vontade não falta; o que faz diferença é a organização. Uma doação avulsa, sem registro e misturada com outras coisas, dificilmente atravessa uma fronteira. Uma caixa com um só produto, com lote, validade e uma linha no manifesto, atravessa.",
            },
            {
              kind: "cards",
              items: [
                { icon: "📍", title: "Escolha um centro organizado", desc: "Um que registre item por item, embale por tipo de produto e diga para onde envia e com qual organização trabalha no destino." },
                { icon: "📋", title: "Veja o que está faltando", desc: "A necessidade muda toda semana. Doe o que o centro informa que falta, não o que já sobra." },
                { icon: "📦", title: "Leve tudo lacrado", desc: "Produto novo, na embalagem original e com a validade visível. O que foi aberto não pode ser enviado." },
                { icon: "🤝", title: "Pense em doar dinheiro", desc: "Uma doação em dinheiro a uma organização estabelecida costuma ser a ajuda mais flexível: compra o que falta perto da área atingida, sem frete." },
              ],
            },
          ],
        },
        {
          h2: "O que doar para a Venezuela: o que os centros costumam pedir",
          blocks: [
            {
              kind: "p",
              text: "Não existe uma lista fixa: depende da fase da emergência e do que já foi enviado. A tabela resume as categorias mais pedidas para um envio internacional e o cuidado em cada uma.",
            },
            {
              kind: "table",
              head: ["Categoria", "Exemplos", "Cuidado"],
              rows: [
                ["Medicamentos", "Analgésicos, antibióticos, remédios para pressão e diabetes", "Pelo menos um ano de validade, embalagem lacrada, sem amostra grátis"],
                ["Insumos médicos", "Gaze, ataduras, seringas, luvas, material de curativo", "Novos, lacrados e com validade quando tiverem"],
                ["Higiene", "Sabonete, creme e escova de dente, absorventes, fraldas", "Produto novo, separado por tipo"],
                ["Alimentos não perecíveis", "Leite em pó, atum, grãos, cereais, fórmula infantil se for pedida", "Validade longa, latas sem amassado, nada de vidro"],
                ["Água", "Água mineral, pastilhas ou filtros para purificar", "Pesa muito para um envio internacional: doe só se o centro pedir"],
              ],
            },
          ],
        },
        {
          h2: "Quais medicamentos doar para a Venezuela",
          blocks: [
            {
              kind: "p",
              text: "Medicamentos são o item mais pedido e também o mais recusado. As diretrizes da OMS para doação de medicamentos pedem que a doação responda à necessidade informada pelo destino, tenha validade suficiente na chegada e venha rotulada em uma língua compreendida lá. Os centros que usam o Araguaney aplicam essas regras no recebimento, antes de fechar a caixa.",
            },
            {
              kind: "checklist",
              items: [
                "Pelo menos 365 dias de validade no dia em que você entrega.",
                "Embalagem original lacrada, com o nome genérico (DCI) visível.",
                "Lote, forma farmacêutica (comprimido, xarope, ampola) e concentração legíveis.",
                "Atenção ao idioma: na Venezuela se lê em espanhol, e bula só em português pode ser recusada.",
                "Nada aberto, pela metade, devolvido por paciente ou marcado como amostra grátis.",
                "Nada controlado (tarja preta, psicotrópicos): o centro bloqueia no recebimento.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "Se for comprar medicamentos para doar, pergunte antes quais estão faltando. Dez caixas de um analgésico que já sobra ocupam o lugar de um remédio para pressão que não tem.",
            },
          ],
        },
        {
          h2: "O que não enviar",
          blocks: [
            {
              kind: "list",
              items: [
                "Roupa usada: pesa, ocupa volume e quase nunca é o que falta em um envio internacional.",
                "Perecíveis: fruta, pão, comida pronta. Não aguentam o tempo de viagem.",
                "Caixas misturadas com um pouco de tudo: no destino precisam ser abertas e triadas de novo, e ficam paradas na fiscalização.",
                "Medicamentos soltos, em saquinhos, sem caixa ou sem validade legível.",
                "Vidros, aerossóis ou líquidos inflamáveis, que complicam o transporte.",
              ],
            },
            {
              kind: "p",
              text: "O setor humanitário chama de \"segundo desastre\" as doações que ninguém pediu: lotam depósitos, consomem horas de voluntários e às vezes acabam descartadas. Doar menos, mas o que falta, ajuda mais.",
            },
          ],
        },
        {
          h2: "Centro de coleta ou caixa por transportadora: duas coisas diferentes",
          blocks: [
            {
              kind: "p",
              text: "Mandar uma caixa pessoal para a sua família por uma transportadora é um envio particular: quem manda paga, ele segue as regras daquela empresa e chega a uma pessoa específica. Este guia não trata desse caso. Doar a um centro de coleta é outra coisa: a doação passa a fazer parte de uma carga humanitária consolidada, recebida e distribuída por uma organização no destino.",
            },
            {
              kind: "callout",
              tone: "warn",
              title: "Sobre alfândega",
              text: "As regras de importação e alfândega são definidas por cada país e mudam. Não as afirmamos aqui. Para um envio humanitário, o centro deve preparar a lista de embalagem e confirmar as exigências com um despachante aduaneiro; para uma caixa pessoal, pergunte diretamente à transportadora.",
            },
          ],
        },
        {
          h2: "Como encontrar um centro de coleta para a Venezuela e ver o que falta",
          blocks: [
            {
              kind: "p",
              text: "Procure centros que publiquem o que recebem, para onde enviam e com quem se coordenam na Venezuela. Os que usam o Araguaney registram cada doação caixa por caixa, e o estoque deles se soma em um painel público que mostra o que há e o que falta por categoria em todos os centros. Conferir antes de comprar mostra onde a sua doação rende mais.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "O que doar para a Venezuela?",
          a: "O que o centro de coleta informa que está faltando. Em geral, medicamentos com pelo menos um ano de validade, insumos médicos, itens de higiene e alimentos não perecíveis, tudo novo e lacrado.",
        },
        {
          q: "Quais medicamentos posso doar para a Venezuela?",
          a: "Os que o centro pede, na embalagem original lacrada, com nome genérico, lote e validade visíveis e pelo menos 365 dias de validade. Amostras grátis, remédios abertos e controlados não são aceitos.",
        },
        {
          q: "Onde há um centro de coleta para a Venezuela?",
          a: "Comunidades venezuelanas, igrejas e associações abrem pontos de arrecadação em várias cidades. Escolha um que diga para onde envia e com qual organização trabalha no destino, e veja o que está faltando antes de ir.",
        },
        {
          q: "Como ajudar a Venezuela do Brasil?",
          a: "Doando o que falta em um centro de coleta organizado, sendo voluntário em um deles ou doando dinheiro a uma organização estabelecida, que pode comprar perto da área atingida.",
        },
        {
          q: "Posso mandar uma caixa para a minha família na Venezuela?",
          a: "Isso é um envio particular por transportadora, não uma doação humanitária. Pergunte as regras à empresa que faz o transporte; este guia não trata delas.",
        },
      ],
      sources: [
        { label: "OMS: diretrizes para doação de medicamentos (2010)", url: "https://www.who.int/publications/i/item/9789241501989" },
      ],
    },
  },
}
