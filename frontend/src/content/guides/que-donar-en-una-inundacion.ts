import type { GuideDefinition } from "./types"

export const queDonarEnUnaInundacion: GuideDefinition = {
  key: "guias/que-donar-en-una-inundacion",
  audience: "donors",
  cta: { primary: "necesidades", secondary: "donar" },
  related: [
    "guias/kit-de-higiene-para-damnificados",
    "guias/que-necesitan-los-damnificados",
    "guias/que-donar-en-desastres-naturales",
  ],
  content: {
    es: {
      title: "Qué donar en inundaciones: lista de lo que más se necesita",
      description:
        "Qué donar en inundaciones: agua potable, higiene, cloro, botas y guantes para limpiar, comida lista para comer y pañales. Qué evitar y por qué, fase por fase.",
      shortTitle: "Qué donar en una inundación",
      cardDesc:
        "Lo que más se necesita después de una inundación, fase por fase: agua potable, higiene, material de limpieza y comida lista para comer, y lo que conviene no enviar.",
      intro:
        "En una inundación lo primero que falta es agua potable, porque el agua de la llave y de los pozos se contamina. Después se necesitan artículos de higiene, cloro y material de limpieza, botas y guantes para sacar el lodo, comida lista para comer y pañales. La ropa usada y los perecederos casi nunca son lo que falta y suelen estorbar.",
      sections: [
        {
          h2: "Por qué una inundación pide cosas distintas",
          blocks: [
            {
              kind: "p",
              text: "Un sismo tira casas; una inundación las deja en pie pero llenas de lodo, con el agua contaminada y la cocina inservible. Las familias pierden comida, colchones y ropa de golpe, y durante semanas viven entre humedad, basura y agua estancada. Por eso, más que en otros desastres, lo urgente es agua segura para beber, cómo mantenerse limpio y con qué limpiar.",
            },
          ],
        },
        {
          h2: "Qué se necesita en cada fase",
          blocks: [
            {
              kind: "table",
              head: ["Fase", "Qué está pasando", "Qué suele faltar"],
              rows: [
                ["Rescate (primeros días)", "Evacuación y atención de emergencia, a cargo de autoridades y equipos especializados", "Agua embotellada, comida lista para comer, linternas y pilas. Lo demás puede esperar"],
                ["Albergues (primeras semanas)", "Familias en escuelas, iglesias o deportivos", "Agua, higiene, pañales, toallas sanitarias, cobijas nuevas, alimentos no perecederos"],
                ["Limpieza y regreso a casa", "Sacar lodo, desinfectar, recuperar lo que se pueda", "Cloro, botas de hule, guantes, cubrebocas, cubetas, escobas, jaladores, bolsas de basura"],
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "No vayas por tu cuenta a la zona en la fase de rescate. Si quieres ayudar en persona, súmate a un centro de acopio o espera a que protección civil o la autoridad local abra el paso a voluntarios.",
            },
          ],
        },
        {
          h2: "Lista de lo que más se necesita después de una inundación",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Agua embotellada (garrafones o paquetes de botellas).",
                "Pastillas o filtros para potabilizar agua, si el centro los pide.",
                "Cloro o blanqueador para desinfectar casas y trastes.",
                "Botas de hule en tallas de adulto.",
                "Guantes de hule o de carnaza.",
                "Cubrebocas.",
                "Cubetas, escobas, jaladores y cepillos.",
                "Bolsas de basura grandes y resistentes.",
                "Jabón de manos, jabón para ropa y gel antibacterial.",
                "Toallas sanitarias, pañales de bebé y de adulto.",
                "Comida lista para comer: atún, frijoles en lata, galletas, barras, leche en caja.",
                "Repelente de insectos.",
                "Linternas y pilas.",
              ],
            },
          ],
        },
        {
          h2: "El agua va primero",
          blocks: [
            {
              kind: "p",
              text: "El Manual Esfera fija como mínimo unos 15 litros de agua por persona al día para todos los usos: beber, cocinar y asearse. Cuando la red está contaminada, cada litro seguro cuenta, y beber agua de la inundación causa enfermedades diarreicas que en un albergue se contagian rápido. Por eso el agua embotellada y los medios para potabilizar encabezan casi todas las listas.",
            },
            {
              kind: "p",
              text: "El agua pesa mucho y cuesta moverla. Si la inundación está lejos, a veces es más útil apoyar a quien compra agua cerca de la zona que mandarla desde otra ciudad. Pregunta al centro qué le conviene.",
            },
          ],
        },
        {
          h2: "Qué no donar en una inundación",
          blocks: [
            {
              kind: "list",
              items: [
                "Ropa usada en montones: con la humedad se echa a perder, no hay dónde guardarla y clasificarla quita horas de voluntarios.",
                "Perecederos y comida preparada: sin refrigeración se pudren en un día.",
                "Colchones, muebles o electrodomésticos usados, salvo que una organización los pida y los recoja.",
                "Medicamentos sin que nadie los haya pedido, abiertos o por caducar.",
                "Comida que hay que cocinar mucho tiempo, cuando en los albergues no hay estufa ni gas.",
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              text: "El sector humanitario llama \"segundo desastre\" a las donaciones que nadie pidió. Después de una inundación es especialmente grave: lo que no se usa se moja, se pudre y termina siendo más basura en una zona que ya no puede con la que tiene.",
            },
          ],
        },
        {
          h2: "Cómo donar para que sí llegue",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Revisa qué falta antes de comprar: lo que se necesita cambia cada pocos días.",
                "Dona nuevo y sellado, separado por tipo de producto.",
                "El cloro líquido puede gotear y dañar lo demás: entrégalo aparte y pregunta al centro cómo lo envía.",
                "Si no sabes qué llevar, una aportación en efectivo a una organización establecida suele ser la ayuda más flexible.",
              ],
            },
            {
              kind: "p",
              text: "Los centros que usan Araguaney registran cada caja y suman su inventario en un panel público, donde se ve por categoría qué hay y qué falta. Es la forma más rápida de saber si hoy se necesitan botas o ya sobran.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué donar en inundaciones?",
          a: "Agua potable, artículos de higiene, cloro y material de limpieza, botas y guantes, comida lista para comer y pañales. Revisa la lista del centro, porque lo que falta cambia por fase.",
        },
        {
          q: "¿Qué se necesita después de una inundación?",
          a: "Primero agua segura y comida que no haya que cocinar; luego higiene para los albergues, y en la fase de limpieza cloro, botas, guantes, cubetas y bolsas de basura.",
        },
        {
          q: "¿Sirve donar ropa en una inundación?",
          a: "Casi nunca en montones. Si un centro pide ropa, suele ser nueva y de tallas concretas, como ropa interior o calcetines. Pregunta antes.",
        },
        {
          q: "¿Sirve donar cloro?",
          a: "Sí, es de lo más pedido en la fase de limpieza para desinfectar casas y trastes. Entrégalo sellado y aparte de lo demás.",
        },
        {
          q: "¿Qué alimentos donar en una inundación?",
          a: "Alimentos listos para comer y no perecederos, en lata o en caja: atún, frijoles, galletas, barras, leche en caja. En muchos albergues no hay dónde cocinar.",
        },
      ],
      sources: [{ label: "Manual Esfera", url: "https://spherestandards.org/handbook/" }],
    },
    en: {
      title: "What to donate after a flood: the most needed items",
      description:
        "What to donate after a flood: drinking water, hygiene, bleach, boots and gloves for cleanup, ready-to-eat food and diapers. What to avoid, phase by phase.",
      shortTitle: "What to donate after a flood",
      cardDesc:
        "What is most needed after a flood, phase by phase: drinking water, hygiene, cleaning supplies and ready-to-eat food, and what is better not to send.",
      intro:
        "After a flood, the first thing to run out is drinking water, because tap and well water get contaminated. Then come hygiene items, bleach and cleaning supplies, boots and gloves to shovel out mud, ready-to-eat food and diapers. Used clothing and perishables are rarely what is missing and usually get in the way.",
      sections: [
        {
          h2: "Why a flood calls for different things",
          blocks: [
            {
              kind: "p",
              text: "An earthquake knocks houses down; a flood leaves them standing but full of mud, with contaminated water and an unusable kitchen. Families lose food, mattresses and clothing all at once, and for weeks they live among damp, garbage and standing water. That is why, more than in other disasters, the urgent needs are safe drinking water, ways to stay clean and something to clean with.",
            },
          ],
        },
        {
          h2: "What is needed in each phase",
          blocks: [
            {
              kind: "table",
              head: ["Phase", "What is happening", "What is usually missing"],
              rows: [
                ["Rescue (first days)", "Evacuation and emergency care, handled by authorities and specialized teams", "Bottled water, ready-to-eat food, flashlights and batteries. Everything else can wait"],
                ["Shelters (first weeks)", "Families in schools, churches or sports centers", "Water, hygiene items, diapers, menstrual pads, new blankets, non-perishable food"],
                ["Cleanup and returning home", "Removing mud, disinfecting, salvaging what can be saved", "Bleach, rubber boots, gloves, face masks, buckets, brooms, squeegees, garbage bags"],
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "Do not head to the area on your own during the rescue phase. If you want to help in person, join a collection center or wait until civil protection or the local authority opens access to volunteers.",
            },
          ],
        },
        {
          h2: "Checklist of the most needed items after a flood",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Bottled water (large jugs or packs of bottles).",
                "Water purification tablets or filters, if the center asks for them.",
                "Bleach to disinfect homes and dishes.",
                "Rubber boots in adult sizes.",
                "Rubber or work gloves.",
                "Face masks.",
                "Buckets, brooms, squeegees and scrub brushes.",
                "Large, heavy-duty garbage bags.",
                "Hand soap, laundry soap and hand sanitizer.",
                "Menstrual pads, baby and adult diapers.",
                "Ready-to-eat food: canned tuna, canned beans, crackers, bars, shelf-stable milk.",
                "Insect repellent.",
                "Flashlights and batteries.",
              ],
            },
          ],
        },
        {
          h2: "Water comes first",
          blocks: [
            {
              kind: "p",
              text: "The Sphere Handbook sets a minimum of about 15 liters of water per person per day for all uses: drinking, cooking and washing. When the supply is contaminated, every safe liter counts, and drinking floodwater causes diarrheal disease that spreads quickly in a shelter. That is why bottled water and ways to purify it top almost every list.",
            },
            {
              kind: "p",
              text: "Water is heavy and costly to move. If the flood is far away, supporting someone who buys water near the area is sometimes more useful than shipping it from another city. Ask the center what works best.",
            },
          ],
        },
        {
          h2: "What not to donate after a flood",
          blocks: [
            {
              kind: "list",
              items: [
                "Piles of used clothing: it spoils in the damp, there is nowhere to store it and sorting it eats up volunteer hours.",
                "Perishables and prepared food: without refrigeration they rot within a day.",
                "Used mattresses, furniture or appliances, unless an organization asks for them and picks them up.",
                "Medicine nobody asked for, opened or close to expiry.",
                "Food that needs long cooking, when shelters have no stove or gas.",
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              text: "The humanitarian sector calls unsolicited donations a \"second disaster\". After a flood it is especially serious: whatever goes unused gets wet, rots and ends up as more garbage in an area that cannot cope with what it already has.",
            },
          ],
        },
        {
          h2: "How to donate so it actually arrives",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Check what is missing before you buy: needs change every few days.",
                "Donate new and sealed items, separated by product type.",
                "Liquid bleach can leak and damage everything else: hand it in separately and ask the center how it ships it.",
                "If you are unsure what to bring, cash to an established organization is often the most flexible help.",
              ],
            },
            {
              kind: "p",
              text: "Centers using Araguaney record every box and add up their inventory on a public panel showing, by category, what there is and what is missing. It is the quickest way to know whether boots are needed today or already in surplus.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "What should I donate after a flood?",
          a: "Drinking water, hygiene items, bleach and cleaning supplies, boots and gloves, ready-to-eat food and diapers. Check the center's list, because what is missing changes by phase.",
        },
        {
          q: "What is needed after a flood?",
          a: "First, safe water and food that needs no cooking; then hygiene items for shelters; and in the cleanup phase, bleach, boots, gloves, buckets and garbage bags.",
        },
        {
          q: "Should I donate clothes after a flood?",
          a: "Almost never in bulk. When a center asks for clothing, it is usually new and in specific sizes, such as underwear or socks. Ask first.",
        },
        {
          q: "Is donating bleach useful?",
          a: "Yes, it is one of the most requested items in the cleanup phase to disinfect homes and dishes. Hand it in sealed and separate from everything else.",
        },
        {
          q: "What food should I donate after a flood?",
          a: "Ready-to-eat, non-perishable food in cans or cartons: tuna, beans, crackers, bars, shelf-stable milk. Many shelters have nowhere to cook.",
        },
      ],
      sources: [{ label: "Sphere Handbook", url: "https://spherestandards.org/handbook/" }],
    },
    pt: {
      title: "O que doar em enchentes: lista do que mais se precisa",
      description:
        "O que doar em enchentes: água potável, higiene, água sanitária, botas e luvas para a limpeza, comida pronta e fraldas. O que evitar e por quê, fase por fase.",
      shortTitle: "O que doar em enchentes",
      cardDesc:
        "O que mais se precisa depois de uma enchente, fase por fase: água potável, higiene, material de limpeza e comida pronta, e o que é melhor não enviar.",
      intro:
        "Numa enchente, a primeira coisa que falta é água potável, porque a água da torneira e dos poços fica contaminada. Depois vêm itens de higiene, água sanitária e material de limpeza, botas e luvas para tirar a lama, comida pronta para consumo e fraldas. Roupa usada e perecíveis quase nunca são o que falta e costumam atrapalhar.",
      sections: [
        {
          h2: "Por que uma enchente pede coisas diferentes",
          blocks: [
            {
              kind: "p",
              text: "Um terremoto derruba casas; uma enchente as deixa de pé, mas cheias de lama, com a água contaminada e a cozinha inutilizada. As famílias perdem comida, colchões e roupas de uma vez, e por semanas vivem no meio de umidade, lixo e água parada. Por isso, mais do que em outros desastres, o urgente é água segura para beber, meios para se manter limpo e material para limpar. As enchentes no Sul do Brasil mostraram como as doações podem se acumular mais rápido do que se consegue triar, enquanto itens específicos seguem em falta. Doar o que foi pedido faz toda a diferença.",
            },
          ],
        },
        {
          h2: "O que se precisa em cada fase",
          blocks: [
            {
              kind: "table",
              head: ["Fase", "O que está acontecendo", "O que costuma faltar"],
              rows: [
                ["Resgate (primeiros dias)", "Evacuação e atendimento de emergência, feitos pela Defesa Civil e por equipes especializadas", "Água mineral, comida pronta, lanternas e pilhas. O resto pode esperar"],
                ["Abrigos (primeiras semanas)", "Famílias em escolas, igrejas ou ginásios", "Água, higiene, fraldas, absorventes, cobertores novos, alimentos não perecíveis"],
                ["Limpeza e volta para casa", "Tirar a lama, desinfetar, salvar o que der", "Água sanitária, botas de borracha, luvas, máscaras, baldes, vassouras, rodos, sacos de lixo"],
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "Não vá por conta própria até a área atingida na fase de resgate. Se quiser ajudar pessoalmente, procure um centro de coleta ou espere a Defesa Civil ou a prefeitura liberar a entrada de voluntários.",
            },
          ],
        },
        {
          h2: "Lista do que mais se precisa depois de uma enchente",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Água mineral (galões ou fardos de garrafas).",
                "Pastilhas ou filtros para purificar água, se o centro pedir.",
                "Água sanitária para desinfetar casas e louça.",
                "Botas de borracha em tamanhos adultos.",
                "Luvas de borracha ou de raspa.",
                "Máscaras.",
                "Baldes, vassouras, rodos e escovas.",
                "Sacos de lixo grandes e resistentes.",
                "Sabonete, sabão para roupa e álcool em gel.",
                "Absorventes, fraldas infantis e geriátricas.",
                "Comida pronta para consumo: atum, feijão em lata, biscoitos, barras de cereal, leite longa vida.",
                "Repelente.",
                "Lanternas e pilhas.",
              ],
            },
          ],
        },
        {
          h2: "A água vem primeiro",
          blocks: [
            {
              kind: "p",
              text: "O Manual Esfera estabelece um mínimo de cerca de 15 litros de água por pessoa por dia para todos os usos: beber, cozinhar e se lavar. Quando a rede está contaminada, cada litro seguro conta, e beber a água da enchente causa diarreias que se espalham rápido em um abrigo. Por isso a água mineral e os meios para purificar encabeçam quase todas as listas.",
            },
            {
              kind: "p",
              text: "Água pesa muito e é cara de transportar. Se a enchente está longe, às vezes é mais útil apoiar quem compra água perto da área atingida do que mandá-la de outra cidade. Pergunte ao centro o que funciona melhor.",
            },
          ],
        },
        {
          h2: "O que não doar em enchentes",
          blocks: [
            {
              kind: "list",
              items: [
                "Montanhas de roupa usada: com a umidade estragam, não há onde guardar e a triagem consome horas de voluntários.",
                "Perecíveis e comida pronta caseira: sem geladeira, estragam em um dia.",
                "Colchões, móveis ou eletrodomésticos usados, a não ser que uma organização peça e busque.",
                "Medicamentos que ninguém pediu, abertos ou perto do vencimento.",
                "Alimentos que exigem muito tempo de cozimento, quando os abrigos não têm fogão nem gás.",
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              text: "O setor humanitário chama de \"segundo desastre\" as doações que ninguém pediu. Depois de uma enchente isso é ainda mais grave: o que não é usado molha, apodrece e vira mais lixo em uma área que já não dá conta do que tem.",
            },
          ],
        },
        {
          h2: "Como doar para que chegue de verdade",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Veja o que está faltando antes de comprar: a necessidade muda a cada poucos dias.",
                "Doe itens novos e lacrados, separados por tipo de produto.",
                "Água sanitária pode vazar e estragar o resto: entregue separado e pergunte ao centro como ele envia.",
                "Se não souber o que levar, doar dinheiro a uma organização estabelecida costuma ser a ajuda mais flexível.",
              ],
            },
            {
              kind: "p",
              text: "Os centros que usam o Araguaney registram cada caixa e somam o estoque em um painel público, onde se vê por categoria o que há e o que falta. É o jeito mais rápido de saber se hoje faltam botas ou se já sobram.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "O que doar em enchentes?",
          a: "Água potável, itens de higiene, água sanitária e material de limpeza, botas e luvas, comida pronta e fraldas. Confira a lista do centro, porque o que falta muda conforme a fase.",
        },
        {
          q: "Do que os atingidos precisam depois de uma enchente?",
          a: "Primeiro água segura e comida que não precise cozinhar; depois higiene para os abrigos; e, na fase de limpeza, água sanitária, botas, luvas, baldes e sacos de lixo.",
        },
        {
          q: "Vale doar roupa em enchentes?",
          a: "Quase nunca em grande volume. Quando um centro pede roupa, costuma ser nova e de tamanhos específicos, como roupa íntima ou meias. Pergunte antes.",
        },
        {
          q: "Vale doar água sanitária?",
          a: "Sim, é um dos itens mais pedidos na fase de limpeza para desinfetar casas e louça. Entregue lacrada e separada do resto.",
        },
        {
          q: "Quais alimentos doar em enchentes?",
          a: "Alimentos prontos e não perecíveis, em lata ou caixinha: atum, feijão, biscoitos, barras de cereal, leite longa vida. Muitos abrigos não têm onde cozinhar.",
        },
      ],
      sources: [{ label: "Manual Esfera", url: "https://spherestandards.org/handbook/" }],
    },
  },
}
