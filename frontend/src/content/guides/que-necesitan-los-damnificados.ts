import type { GuideDefinition } from "./types"

export const queNecesitanLosDamnificados: GuideDefinition = {
  key: "guias/que-necesitan-los-damnificados",
  audience: "donors",
  cta: { primary: "necesidades", secondary: "donar" },
  related: [
    "guias/que-se-puede-donar",
    "guias/despensa-para-damnificados",
    "guias/como-ayudar-despues-de-un-desastre",
  ],
  content: {
    es: {
      title: "Qué necesitan los damnificados después de un desastre",
      description:
        "Qué necesitan los damnificados de un terremoto, inundación o huracán según la etapa de la emergencia, y cómo saber qué falta hoy antes de comprar o donar.",
      shortTitle: "Qué necesitan los damnificados",
      cardDesc:
        "Las necesidades cambian en las primeras horas, las primeras semanas y la reconstrucción. Cómo saber qué falta de verdad antes de donar.",
      intro:
        "Lo que más necesitan los damnificados depende de la etapa y del tipo de desastre: en los primeros días, agua, alimentos que no requieren cocción, higiene y atención médica; después, artículos para vivir semanas fuera de casa; y en la reconstrucción, herramientas, materiales y dinero. La forma más segura de acertar es revisar qué falta hoy en los centros de acopio antes de comprar.",
      sections: [
        {
          h2: "Las necesidades cambian con el tiempo",
          blocks: [
            {
              kind: "p",
              text: "Una lista fija de qué donar sirve poco, porque lo urgente el primer día deja de serlo en dos semanas. Pensar la emergencia por etapas ayuda a entender por qué un centro pide agua un lunes y, unos días después, rechaza agua y pide pañales.",
            },
            {
              kind: "cards",
              items: [
                {
                  icon: "⏱️",
                  title: "Primeras 72 horas",
                  desc: "Rescate, atención de heridos, agua segura y refugio. Lo cubren sobre todo los equipos locales; lo que se dona desde lejos casi nunca llega en este plazo.",
                },
                {
                  icon: "🏕️",
                  title: "Primeras semanas",
                  desc: "Agua, alimentos listos para comer, higiene, cobijas o colchonetas según el clima y medicamentos para enfermedades crónicas que se quedaron sin tratamiento.",
                },
                {
                  icon: "🧱",
                  title: "Reconstrucción",
                  desc: "Herramientas, materiales de construcción, limpieza y apoyo para recuperar el sustento. Aquí el dinero a organizaciones establecidas suele rendir más que los bienes.",
                },
              ],
            },
          ],
        },
        {
          h2: "Lo básico que casi siempre se necesita",
          blocks: [
            {
              kind: "p",
              text: "Hay necesidades que aparecen en casi cualquier emergencia. Las normas mínimas del sector humanitario (Manual Esfera) sirven de referencia para dimensionarlas: alrededor de 15 litros de agua por persona al día para beber, cocinar y asearse, y cerca de 2,100 kilocalorías diarias por persona.",
            },
            {
              kind: "list",
              items: [
                "Agua potable embotellada, en envases cerrados de fábrica.",
                "Alimentos no perecederos que no necesiten refrigeración y, de preferencia, tampoco cocción.",
                "Artículos de higiene personal: jabón, pasta y cepillo de dientes, toallas sanitarias, papel higiénico.",
                "Pañales de bebé y de adulto, en tallas variadas.",
                "Medicamentos e insumos de curación, siempre en su empaque original y con caducidad lejana.",
                "Cobijas, colchonetas o lonas, cuando el clima o la pérdida de vivienda lo piden.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "Qué se acepta en cada categoría y qué se rechaza (caducidades, empaques abiertos, ropa usada) está explicado en la guía Qué se puede donar. Aquí nos enfocamos en cuándo y por qué se necesita cada cosa.",
            },
          ],
        },
        {
          h2: "Según el tipo de desastre",
          blocks: [
            {
              kind: "table",
              head: ["Desastre", "Necesidades que suelen destacar", "Por qué"],
              rows: [
                [
                  "Terremoto",
                  "Material de curación, lonas, casas de campaña, herramientas para remover escombros",
                  "Hay heridos y muchas viviendas quedan inhabitables o en riesgo de colapso",
                ],
                [
                  "Inundación",
                  "Agua embotellada, pastillas o filtros potabilizadores, productos de limpieza, botas",
                  "Las fuentes de agua se contaminan y las casas quedan cubiertas de lodo",
                ],
                [
                  "Huracán o tormenta",
                  "Lonas para techo, linternas y pilas, agua, alimentos listos para comer",
                  "Se pierden techos, electricidad y abasto durante días",
                ],
                [
                  "Desplazamiento prolongado",
                  "Higiene, pañales, artículos escolares, medicamentos de uso crónico",
                  "Las familias pasan semanas o meses lejos de su casa",
                ],
              ],
            },
          ],
        },
        {
          h2: "Lo que no necesitan, aunque se done mucho",
          blocks: [
            {
              kind: "p",
              text: "El sector humanitario llama segundo desastre a la avalancha de donaciones que nadie pidió: ropa usada sin clasificar, comida perecedera, cajas con productos mezclados y medicamentos abiertos. Ocupan bodegas, transporte y horas de voluntarios, y muchas veces terminan en la basura. Donar algo que no se necesita no es neutral: le quita espacio a lo que sí.",
            },
            {
              kind: "list",
              items: [
                "Ropa usada, salvo que un centro la pida de forma expresa y por talla.",
                "Comida casera, refrigerada o con caducidad cercana.",
                "Medicamentos abiertos, muestras médicas o por caducar.",
                "Cajas con artículos revueltos, sin etiqueta ni separación.",
                "Fórmula infantil sin que una organización la solicite: su reparto sin control puede desplazar la lactancia.",
              ],
            },
          ],
        },
        {
          h2: "Cómo saber qué falta hoy",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Revisa la lista que publica el centro de acopio al que piensas ir: en redes, en su puerta o por teléfono.",
                "Consulta las prioridades de las campañas que usan Araguaney, que marcan por categoría qué urge, qué también se recibe y qué no traer por ahora.",
                "Si la lista dice que algo ya sobra, no lo compres aunque lo tengas en mente desde el principio.",
                "Ante la duda, pregunta antes de comprar. Una llamada ahorra un viaje y una caja que nadie va a usar.",
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              title: "La ayuda en dinero también cuenta",
              text: "Si no tienes claro qué falta, una aportación económica a una organización establecida y con presencia en la zona suele ser la ayuda más flexible: compra lo que hace falta cerca del lugar y sin costo de transporte.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué es lo que más necesitan los damnificados del terremoto?",
          a: "En las primeras semanas: agua potable, alimentos listos para comer, material de curación, artículos de higiene y refugio temporal como lonas o casas de campaña. Después, herramientas y materiales para reconstruir. Lo que falta cambia cada día, así que conviene revisar la lista del centro antes de comprar.",
        },
        {
          q: "¿Qué se puede donar a damnificados?",
          a: "Agua embotellada, alimentos no perecederos, artículos de higiene, pañales, medicamentos con caducidad lejana y en empaque original, y cobijas cuando se piden. La guía Qué se puede donar detalla qué acepta y qué rechaza un centro en cada categoría.",
        },
        {
          q: "¿Los damnificados necesitan ropa?",
          a: "Casi nunca en las primeras semanas. La ropa usada es de lo que más se dona y de lo que más se desperdicia, porque hay que clasificarla por talla y estado. Dónala solo si un centro la pide de forma expresa.",
        },
        {
          q: "¿Cómo sé qué falta en un centro de acopio?",
          a: "Revisa la lista que publica el centro o las prioridades de las campañas que usan Araguaney, que marcan por categoría qué urge y qué no traer por ahora. Si tienes dudas, llama antes de comprar.",
        },
        {
          q: "¿Es mejor donar dinero o víveres?",
          a: "Depende. Los víveres ayudan cuando un centro los pide y los puede enviar. El dinero a organizaciones establecidas suele ser más flexible, porque compra lo que falta cerca de la zona y sin gastos de transporte.",
        },
      ],
      sources: [{ label: "Manual Esfera (Sphere Handbook)", url: "https://spherestandards.org/handbook/" }],
    },
    en: {
      title: "What disaster victims need after an earthquake, flood or hurricane",
      description:
        "What people hit by an earthquake, flood or hurricane need at each stage of the emergency, and how to find out what is missing today before you buy or donate.",
      shortTitle: "What disaster victims need",
      cardDesc:
        "Needs shift between the first hours, the first weeks and reconstruction. How to find out what is actually missing before you donate.",
      intro:
        "What disaster victims need most depends on the stage and the type of disaster: in the first days, water, food that needs no cooking, hygiene items and medical care; later, what it takes to live for weeks away from home; and during reconstruction, tools, materials and money. The safest way to get it right is to check what collection centers are missing today before you buy anything.",
      sections: [
        {
          h2: "Needs change over time",
          blocks: [
            {
              kind: "p",
              text: "A fixed list of what to donate is of little use, because what is urgent on day one is no longer urgent two weeks later. Thinking about the emergency in stages explains why a center asks for water on Monday and, a few days later, turns water away and asks for diapers.",
            },
            {
              kind: "cards",
              items: [
                {
                  icon: "⏱️",
                  title: "First 72 hours",
                  desc: "Rescue, care for the injured, safe water and shelter. Mostly handled by local teams; donations sent from far away rarely arrive within this window.",
                },
                {
                  icon: "🏕️",
                  title: "First weeks",
                  desc: "Water, ready-to-eat food, hygiene items, blankets or sleeping mats depending on the climate, and medicine for chronic conditions left without treatment.",
                },
                {
                  icon: "🧱",
                  title: "Reconstruction",
                  desc: "Tools, building materials, cleaning supplies and support to recover livelihoods. At this stage, money to established organizations often goes further than goods.",
                },
              ],
            },
          ],
        },
        {
          h2: "The basics that are almost always needed",
          blocks: [
            {
              kind: "p",
              text: "Some needs show up in almost every emergency. The humanitarian sector's minimum standards (the Sphere Handbook) are a useful reference for sizing them: about 15 liters of water per person per day for drinking, cooking and washing, and around 2,100 kilocalories per person per day.",
            },
            {
              kind: "list",
              items: [
                "Bottled drinking water, factory-sealed.",
                "Non-perishable food that needs no refrigeration and, ideally, no cooking.",
                "Personal hygiene items: soap, toothpaste and toothbrushes, sanitary pads, toilet paper.",
                "Baby and adult diapers in a range of sizes.",
                "Medicine and first-aid supplies, always in original packaging and with a distant expiry date.",
                "Blankets, sleeping mats or tarps when the climate or the loss of housing calls for them.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "What is accepted in each category and what gets rejected (expiry dates, opened packages, used clothing) is covered in the guide What can be donated. This guide focuses on when and why each thing is needed.",
            },
          ],
        },
        {
          h2: "By type of disaster",
          blocks: [
            {
              kind: "table",
              head: ["Disaster", "Needs that usually stand out", "Why"],
              rows: [
                [
                  "Earthquake",
                  "First-aid supplies, tarps, tents, tools to clear rubble",
                  "There are injuries and many homes become uninhabitable or at risk of collapse",
                ],
                [
                  "Flood",
                  "Bottled water, purification tablets or filters, cleaning products, boots",
                  "Water sources get contaminated and homes are left covered in mud",
                ],
                [
                  "Hurricane or storm",
                  "Roofing tarps, flashlights and batteries, water, ready-to-eat food",
                  "Roofs, electricity and supply chains are lost for days",
                ],
                [
                  "Prolonged displacement",
                  "Hygiene items, diapers, school supplies, medicine for chronic conditions",
                  "Families spend weeks or months away from home",
                ],
              ],
            },
          ],
        },
        {
          h2: "What they don't need, even though it gets donated a lot",
          blocks: [
            {
              kind: "p",
              text: "The humanitarian sector calls the flood of unrequested donations a second disaster: unsorted used clothing, perishable food, boxes of mixed items and opened medicine. They take up warehouses, transport and volunteer hours, and often end up in the trash. Donating something that is not needed is not neutral: it takes space away from what is.",
            },
            {
              kind: "list",
              items: [
                "Used clothing, unless a center explicitly asks for it by size.",
                "Homemade, refrigerated or nearly expired food.",
                "Opened medicine, medical samples or medicine close to expiry.",
                "Boxes of mixed items with no label or separation.",
                "Infant formula that no organization requested: uncontrolled distribution can undermine breastfeeding.",
              ],
            },
          ],
        },
        {
          h2: "How to find out what is missing today",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Check the list published by the collection center you plan to visit: on social media, at its door or by phone.",
                "Look at the priorities of the campaigns using Araguaney, which mark by category what is urgent, what is also accepted and what not to bring for now.",
                "If the list says something is already in surplus, don't buy it, even if it was your first idea.",
                "When in doubt, ask before buying. A phone call saves a trip and a box nobody will use.",
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              title: "Money counts too",
              text: "If you are not sure what is missing, a financial contribution to an established organization working in the area is often the most flexible help: it buys what is needed close to the site, with no shipping cost.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "What do earthquake victims need most?",
          a: "In the first weeks: drinking water, ready-to-eat food, first-aid supplies, hygiene items and temporary shelter such as tarps or tents. Later, tools and materials to rebuild. What is missing changes daily, so check the center's list before buying.",
        },
        {
          q: "What can I donate to disaster victims?",
          a: "Bottled water, non-perishable food, hygiene items, diapers, medicine with a distant expiry date in original packaging, and blankets when requested. The guide What can be donated details what a center accepts and rejects in each category.",
        },
        {
          q: "Do disaster victims need clothes?",
          a: "Rarely in the first weeks. Used clothing is among the most donated and most wasted items, because it has to be sorted by size and condition. Donate it only if a center explicitly asks for it.",
        },
        {
          q: "How do I know what a collection center is missing?",
          a: "Check the list the center publishes, or the priorities of the campaigns using Araguaney, which mark by category what is urgent and what not to bring for now. If in doubt, call before buying.",
        },
        {
          q: "Is it better to donate money or supplies?",
          a: "It depends. Supplies help when a center asks for them and can ship them. Money to established organizations is usually more flexible, because it buys what is missing near the area with no shipping costs.",
        },
      ],
      sources: [{ label: "Sphere Handbook", url: "https://spherestandards.org/handbook/" }],
    },
    pt: {
      title: "Do que os desabrigados precisam depois de um desastre",
      description:
        "Do que precisam os desabrigados por terremoto, enchente ou furacão em cada fase da emergência, e como saber o que falta hoje antes de comprar ou doar.",
      shortTitle: "Do que os desabrigados precisam",
      cardDesc:
        "As necessidades mudam nas primeiras horas, nas primeiras semanas e na reconstrução. Como saber o que realmente falta antes de doar.",
      intro:
        "Do que os desabrigados mais precisam depende da fase e do tipo de desastre: nos primeiros dias, água, alimentos que dispensam cozimento, higiene e atendimento médico; depois, o necessário para viver semanas fora de casa; e na reconstrução, ferramentas, materiais e dinheiro. O jeito mais seguro de acertar é conferir o que está faltando hoje nos centros de coleta antes de comprar.",
      sections: [
        {
          h2: "As necessidades mudam com o tempo",
          blocks: [
            {
              kind: "p",
              text: "Uma lista fixa do que doar ajuda pouco, porque o que é urgente no primeiro dia deixa de ser em duas semanas. Pensar a emergência por fases explica por que um ponto de arrecadação pede água na segunda-feira e, dias depois, recusa água e pede fraldas.",
            },
            {
              kind: "cards",
              items: [
                {
                  icon: "⏱️",
                  title: "Primeiras 72 horas",
                  desc: "Resgate, atendimento a feridos, água segura e abrigo. Fica principalmente a cargo das equipes locais e da Defesa Civil; doações vindas de longe quase nunca chegam nesse prazo.",
                },
                {
                  icon: "🏕️",
                  title: "Primeiras semanas",
                  desc: "Água, alimentos prontos para consumo, higiene, cobertores ou colchonetes conforme o clima e remédios de uso contínuo para quem ficou sem tratamento.",
                },
                {
                  icon: "🧱",
                  title: "Reconstrução",
                  desc: "Ferramentas, material de construção, limpeza e apoio para retomar o sustento. Nessa fase, dinheiro para organizações estabelecidas costuma render mais que bens.",
                },
              ],
            },
          ],
        },
        {
          h2: "O básico que quase sempre falta",
          blocks: [
            {
              kind: "p",
              text: "Algumas necessidades aparecem em quase toda emergência. As normas mínimas do setor humanitário (Manual Esfera) servem de referência para dimensioná-las: cerca de 15 litros de água por pessoa por dia para beber, cozinhar e se lavar, e por volta de 2.100 quilocalorias diárias por pessoa.",
            },
            {
              kind: "list",
              items: [
                "Água potável engarrafada, lacrada de fábrica.",
                "Alimentos não perecíveis que não precisem de geladeira e, de preferência, nem de cozimento.",
                "Itens de higiene pessoal: sabonete, creme e escova de dentes, absorventes, papel higiênico.",
                "Fraldas infantis e geriátricas, em tamanhos variados.",
                "Medicamentos e material de curativo, sempre na embalagem original e com validade longa.",
                "Cobertores, colchonetes ou lonas, quando o clima ou a perda da moradia exigem.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "O que é aceito em cada categoria e o que é recusado (validade, embalagens abertas, roupa usada) está no guia O que pode ser doado. Aqui o foco é quando e por que cada item é necessário.",
            },
          ],
        },
        {
          h2: "Conforme o tipo de desastre",
          blocks: [
            {
              kind: "table",
              head: ["Desastre", "Necessidades que costumam se destacar", "Por quê"],
              rows: [
                [
                  "Terremoto",
                  "Material de curativo, lonas, barracas, ferramentas para remover entulho",
                  "Há feridos e muitas casas ficam inabitáveis ou com risco de desabamento",
                ],
                [
                  "Enchente",
                  "Água engarrafada, pastilhas ou filtros para purificar água, produtos de limpeza, botas",
                  "As fontes de água ficam contaminadas e as casas cobertas de lama",
                ],
                [
                  "Furacão ou temporal",
                  "Lonas para telhado, lanternas e pilhas, água, alimentos prontos para consumo",
                  "Perdem-se telhados, energia elétrica e abastecimento por dias",
                ],
                [
                  "Deslocamento prolongado",
                  "Higiene, fraldas, material escolar, remédios de uso contínuo",
                  "As famílias passam semanas ou meses longe de casa",
                ],
              ],
            },
          ],
        },
        {
          h2: "O que não precisam, mesmo sendo muito doado",
          blocks: [
            {
              kind: "p",
              text: "O setor humanitário chama de segundo desastre a avalanche de doações que ninguém pediu: roupa usada sem triagem, comida perecível, caixas com itens misturados e remédios abertos. Elas ocupam depósitos, transporte e horas de voluntários, e muitas vezes acabam no lixo. Doar algo que não é necessário não é neutro: tira espaço do que é.",
            },
            {
              kind: "list",
              items: [
                "Roupa usada, a menos que um centro peça expressamente e por tamanho.",
                "Comida caseira, refrigerada ou perto do vencimento.",
                "Remédios abertos, amostras grátis ou perto da validade.",
                "Caixas com itens misturados, sem etiqueta nem separação.",
                "Fórmula infantil sem pedido de uma organização: a distribuição sem controle pode prejudicar a amamentação.",
              ],
            },
          ],
        },
        {
          h2: "Como saber o que falta hoje",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Confira a lista publicada pelo centro de coleta que você pretende visitar: nas redes, na porta ou por telefone.",
                "Consulte as prioridades das campanhas que usam o Araguaney, que indicam por categoria o que é urgente, o que também é recebido e o que não trazer por enquanto.",
                "Se a lista diz que algo já sobra, não compre, mesmo que fosse sua primeira ideia.",
                "Na dúvida, pergunte antes de comprar. Uma ligação economiza uma viagem e uma caixa que ninguém vai usar.",
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              title: "Doação em dinheiro também conta",
              text: "Se você não sabe bem o que falta, uma contribuição financeira para uma organização estabelecida e com atuação na região costuma ser a ajuda mais flexível: compra o necessário perto do local, sem custo de frete.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "Do que os desabrigados mais precisam?",
          a: "Nas primeiras semanas: água potável, alimentos prontos para consumo, itens de higiene, fraldas, material de curativo e abrigo temporário. Depois, ferramentas e materiais para reconstruir. O que falta muda todo dia, então confira a lista do centro antes de comprar.",
        },
        {
          q: "O que doar para os atingidos pelas enchentes?",
          a: "Água engarrafada, produtos de limpeza, itens de higiene, fraldas e alimentos não perecíveis. Água contaminada e casas tomadas pela lama tornam esses itens os mais pedidos depois de uma enchente.",
        },
        {
          q: "Os desabrigados precisam de roupa?",
          a: "Raramente nas primeiras semanas. Roupa usada está entre o que mais se doa e o que mais se desperdiça, porque precisa de triagem por tamanho e estado. Doe só se um centro pedir expressamente.",
        },
        {
          q: "Como saber o que está faltando em um ponto de arrecadação?",
          a: "Confira a lista que o centro publica ou as prioridades das campanhas que usam o Araguaney, que indicam por categoria o que é urgente e o que não trazer por enquanto. Na dúvida, ligue antes de comprar.",
        },
        {
          q: "É melhor doar dinheiro ou mantimentos?",
          a: "Depende. Mantimentos ajudam quando um centro pede e consegue enviar. Dinheiro para organizações estabelecidas costuma ser mais flexível, porque compra o que falta perto da região e sem custo de transporte.",
        },
      ],
      sources: [{ label: "Manual Esfera (Sphere Handbook)", url: "https://spherestandards.org/handbook/" }],
    },
  },
}
