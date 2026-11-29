import type { GuideDefinition } from "./types"

export const despensaParaDamnificados: GuideDefinition = {
  key: "guias/despensa-para-damnificados",
  audience: "donors",
  cta: { primary: "necesidades", secondary: "donar" },
  related: [
    "guias/que-necesitan-los-damnificados",
    "guias/kit-de-higiene-para-damnificados",
    "guias/que-llevar-a-un-centro-de-acopio",
  ],
  content: {
    es: {
      title: "Despensa para damnificados: lista de víveres para donar",
      description:
        "Lista de víveres para una despensa de damnificados: alimentos no perecederos que no requieren cocción ni refrigeración, qué no incluir y cómo empacarla.",
      shortTitle: "Despensa para damnificados",
      cardDesc:
        "Lista imprimible de víveres no perecederos para una familia damnificada, qué no meter en la despensa y cómo empacarla para que sirva.",
      intro:
        "Una despensa para damnificados lleva alimentos no perecederos que no necesitan refrigeración y, de preferencia, tampoco cocción: latas con abre fácil, leche de larga duración, cereales, galletas y algunos granos básicos. Cada producto debe venir cerrado de fábrica y con caducidad lejana (al menos seis meses). Antes de armarla, pregunta al centro si la quiere armada o por producto.",
      sections: [
        {
          h2: "Por qué estos alimentos y no otros",
          blocks: [
            {
              kind: "p",
              text: "Una familia que perdió su casa o vive en un albergue casi nunca tiene refrigerador, a veces no tiene estufa ni gas, y el agua limpia escasea. Por eso la mejor despensa es la que se puede comer al abrirla. Los granos que requieren cocción siguen siendo útiles, pero conviene que no sean lo único.",
            },
            {
              kind: "cards",
              items: [
                { icon: "🥫", title: "Sin cocción", desc: "Lo que se come al abrirse sirve aunque no haya gas, leña ni agua para hervir." },
                { icon: "❄️", title: "Sin refrigeración", desc: "Nada que necesite frío: en una emergencia la electricidad falla primero." },
                { icon: "🔓", title: "Abre fácil", desc: "Las latas con anillo no dependen de un abrelatas que casi nadie tiene a mano en un albergue." },
                { icon: "📅", title: "Caducidad lejana", desc: "La carga tarda semanas en llegar y repartirse. Muchos centros piden al menos 180 días de vida útil restante." },
              ],
            },
          ],
        },
        {
          h2: "Lista de víveres para una despensa familiar",
          blocks: [
            {
              kind: "p",
              text: "Esta es una lista práctica de referencia, no una composición oficial. Las cantidades dependen del tamaño de la familia y de lo que pida el centro; lo importante es combinar proteína, cereales, algo de fruta o verdura y una bebida.",
            },
            {
              kind: "checklist",
              items: [
                "Atún, sardina o pollo en lata con abre fácil",
                "Frijoles, garbanzos o lentejas en lata, listos para comer",
                "Verduras en lata (elote, chícharos, mixtas)",
                "Fruta en lata o en almíbar, con abre fácil",
                "Leche de larga duración (UHT) en envase de cartón o leche en polvo",
                "Cereal en caja o avena instantánea",
                "Galletas saladas y galletas dulces en paquete sellado",
                "Barras de cereal o de granola",
                "Crema de cacahuate en envase de plástico",
                "Arroz, pasta y frijol seco (para quien sí puede cocinar)",
                "Aceite vegetal en botella de plástico",
                "Azúcar y sal en bolsa cerrada",
                "Café soluble o té",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "El agua embotellada es esencial, pero pesa mucho y ocupa espacio. Muchos centros la reciben aparte de la despensa: pregunta antes de meterla en la misma caja.",
            },
          ],
        },
        {
          h2: "Qué no poner en una despensa",
          blocks: [
            {
              kind: "list",
              items: [
                "Envases de vidrio: se rompen en el transporte y mojan o cortan todo lo demás.",
                "Comida casera, preparada o reenvasada en bolsas o recipientes sin etiqueta.",
                "Productos que necesiten refrigeración: lácteos frescos, embutidos, carne, huevo.",
                "Fruta y verdura fresca, pan o tortillas: se echan a perder antes de llegar.",
                "Cualquier producto abierto, golpeado, abombado o con la caducidad cerca.",
                "Bebidas alcohólicas y refrescos en exceso.",
                "Fórmula infantil, salvo que una organización la pida expresamente.",
              ],
            },
          ],
        },
        {
          h2: "Despensa armada o productos por separado",
          blocks: [
            {
              kind: "p",
              text: "Una despensa ya armada es una caja con muchos productos distintos, y eso le complica la vida a un centro que necesita saber exactamente qué envía. Muchos centros la desarman y vuelven a empacar por producto, en cajas de un solo tipo con su lote y su caducidad, porque es lo que se puede inventariar y declarar en el manifiesto de carga.",
            },
            {
              kind: "table",
              head: ["Forma de donar", "Cuándo conviene"],
              rows: [
                ["Despensa familiar armada", "Cuando el centro o el albergue reparte directamente a familias y la pide así"],
                ["Productos por separado, varios del mismo", "Cuando el centro empaca para enviar a otra ciudad o país; es lo más fácil de clasificar"],
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              title: "Pregunta antes de armar",
              text: "Si no sabes qué prefiere el centro, lleva varias unidades del mismo producto en lugar de una mezcla. Diez latas de atún se clasifican en un minuto; diez despensas revueltas, en una tarde.",
            },
          ],
        },
        {
          h2: "Cómo empacar la despensa",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Revisa la fecha de caducidad de cada producto antes de comprarlo y descarta lo que tenga menos de seis meses.",
                "Usa una caja de cartón resistente, sin marcas de otros productos que confundan.",
                "Pon abajo lo pesado (latas, aceite, granos) y arriba lo ligero (galletas, cereal).",
                "Cierra con cinta y escribe en el exterior el contenido, la cantidad y la caducidad más próxima.",
                "Que la caja la pueda cargar una sola persona: si pesa demasiado, divídela en dos.",
              ],
            },
          ],
        },
        {
          h2: "Saber qué alimentos faltan",
          blocks: [
            {
              kind: "p",
              text: "Antes de comprar, revisa la lista del centro o el panel de necesidades de los centros que usan Araguaney, que muestra el inventario por categoría y lo que falta. Si un centro ya tiene arroz para meses, una despensa con más arroz no ayuda tanto como una con proteína en lata.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué lleva una despensa para damnificados?",
          a: "Alimentos no perecederos que no necesitan refrigeración: atún y frijoles en lata con abre fácil, leche de larga duración, cereal, galletas, barras, arroz, pasta, aceite, azúcar y sal. Todo cerrado de fábrica y con caducidad lejana.",
        },
        {
          q: "¿Qué alimentos no perecederos se pueden donar?",
          a: "Latas con abre fácil (atún, sardina, frijoles, verduras, fruta), leche UHT o en polvo, cereales, avena, galletas, crema de cacahuate en envase de plástico y granos secos. Evita el vidrio y cualquier cosa que requiera frío.",
        },
        {
          q: "¿Qué alimentos no se pueden donar a los damnificados?",
          a: "Comida casera o preparada, productos refrigerados, fruta y verdura fresca, pan, envases de vidrio y cualquier producto abierto, golpeado o con caducidad cercana.",
        },
        {
          q: "¿Cuánto tiempo de caducidad deben tener los víveres?",
          a: "Al menos seis meses de vida útil restante el día que los entregas. La carga tarda semanas en llegar y repartirse, y muchos centros rechazan lo que caduca antes.",
        },
        {
          q: "¿Es mejor llevar una despensa armada o productos sueltos?",
          a: "Depende del centro. Si reparte a familias, puede preferir despensas armadas; si envía carga a otra ciudad o país, suele preferir varias unidades del mismo producto para empacar cajas homogéneas. Pregunta antes.",
        },
      ],
    },
    en: {
      title: "Food kit for disaster victims: a non-perishable food list to donate",
      description:
        "A non-perishable food list for a disaster relief food kit: items that need no cooking or refrigeration, what to leave out and how to pack it so it is usable.",
      shortTitle: "Food kit for disaster victims",
      cardDesc:
        "A printable list of non-perishable food for an affected family, what not to put in the kit and how to pack it so it is actually usable.",
      intro:
        "A food kit for disaster victims holds non-perishable food that needs no refrigeration and, ideally, no cooking: pull-tab cans, shelf-stable milk, cereal, crackers and a few staple grains. Every item should be factory-sealed with a distant expiry date (at least six months). Before you assemble one, ask the center whether it wants ready-made kits or separate products.",
      sections: [
        {
          h2: "Why these foods and not others",
          blocks: [
            {
              kind: "p",
              text: "A family that lost its home or is staying in a shelter rarely has a refrigerator, sometimes has no stove or gas, and clean water is scarce. That is why the best food kit is one that can be eaten as soon as it is opened. Grains that need cooking are still useful, but they should not be all there is.",
            },
            {
              kind: "cards",
              items: [
                { icon: "🥫", title: "No cooking", desc: "Food that is eaten straight from the package works even with no gas, firewood or water to boil." },
                { icon: "❄️", title: "No refrigeration", desc: "Nothing that needs cold storage: in an emergency, electricity is the first thing to fail." },
                { icon: "🔓", title: "Easy open", desc: "Pull-tab cans don't depend on a can opener that almost nobody has at hand in a shelter." },
                { icon: "📅", title: "Distant expiry", desc: "Cargo takes weeks to arrive and be distributed. Many centers ask for at least 180 days of remaining shelf life." },
              ],
            },
          ],
        },
        {
          h2: "Food list for a family kit",
          blocks: [
            {
              kind: "p",
              text: "This is a practical reference list, not an official composition. Quantities depend on the family's size and on what the center asks for; what matters is combining protein, grains, some fruit or vegetables and a drink.",
            },
            {
              kind: "checklist",
              items: [
                "Canned tuna, sardines or chicken with pull tab",
                "Canned beans, chickpeas or lentils, ready to eat",
                "Canned vegetables (corn, peas, mixed)",
                "Canned fruit with pull tab",
                "Shelf-stable (UHT) milk in cartons or powdered milk",
                "Boxed cereal or instant oatmeal",
                "Crackers and cookies in sealed packs",
                "Granola or cereal bars",
                "Peanut butter in a plastic jar",
                "Rice, pasta and dry beans (for those who can cook)",
                "Vegetable oil in a plastic bottle",
                "Sugar and salt in sealed bags",
                "Instant coffee or tea",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "Bottled water is essential, but it is heavy and bulky. Many centers take it separately from food kits: ask before putting it in the same box.",
            },
          ],
        },
        {
          h2: "What not to put in a food kit",
          blocks: [
            {
              kind: "list",
              items: [
                "Glass containers: they break in transit and soak or cut everything else.",
                "Homemade, prepared or repackaged food in unlabeled bags or containers.",
                "Anything that needs refrigeration: fresh dairy, cold cuts, meat, eggs.",
                "Fresh fruit and vegetables, bread or tortillas: they spoil before they arrive.",
                "Any product that is opened, dented, bulging or close to its expiry date.",
                "Alcoholic drinks and large amounts of soda.",
                "Infant formula, unless an organization explicitly asks for it.",
              ],
            },
          ],
        },
        {
          h2: "Ready-made kit or separate products",
          blocks: [
            {
              kind: "p",
              text: "A ready-made kit is a box full of different products, and that makes life harder for a center that needs to know exactly what it ships. Many centers unpack kits and repack them by product, in single-product boxes with their batch and expiry date, because that is what can be inventoried and declared on the cargo manifest.",
            },
            {
              kind: "table",
              head: ["How to donate", "When it makes sense"],
              rows: [
                ["Ready-made family kit", "When the center or shelter hands food directly to families and asks for kits"],
                ["Separate products, several of the same", "When the center packs cargo for another city or country; it is the easiest to sort"],
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              title: "Ask before assembling",
              text: "If you don't know what the center prefers, bring several units of the same product instead of a mix. Ten cans of tuna get sorted in a minute; ten mixed kits take an afternoon.",
            },
          ],
        },
        {
          h2: "How to pack the kit",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Check each product's expiry date before buying it and skip anything with less than six months left.",
                "Use a sturdy cardboard box without other products' branding that could confuse people.",
                "Put heavy items at the bottom (cans, oil, grains) and light ones on top (crackers, cereal).",
                "Tape it shut and write the contents, quantity and earliest expiry date on the outside.",
                "Make sure one person can lift it: if it is too heavy, split it in two.",
              ],
            },
          ],
        },
        {
          h2: "Find out which foods are missing",
          blocks: [
            {
              kind: "p",
              text: "Before buying, check the center's list or the needs panel of the centers using Araguaney, which shows inventory by category and what is missing. If a center already has rice for months, a kit with more rice helps less than one with canned protein.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "What goes in a food kit for disaster victims?",
          a: "Non-perishable food that needs no refrigeration: pull-tab canned tuna and beans, shelf-stable milk, cereal, crackers, bars, rice, pasta, oil, sugar and salt. Everything factory-sealed and with a distant expiry date.",
        },
        {
          q: "What non-perishable foods can I donate?",
          a: "Pull-tab cans (tuna, sardines, beans, vegetables, fruit), UHT or powdered milk, cereal, oatmeal, crackers, peanut butter in plastic jars and dry grains. Avoid glass and anything that needs cold storage.",
        },
        {
          q: "What food should not be donated to disaster victims?",
          a: "Homemade or prepared food, refrigerated products, fresh fruit and vegetables, bread, glass containers and any product that is opened, dented or close to expiry.",
        },
        {
          q: "How much shelf life should donated food have?",
          a: "At least six months of remaining shelf life on the day you hand it in. Cargo takes weeks to arrive and be distributed, and many centers reject anything that expires sooner.",
        },
        {
          q: "Is it better to bring a ready-made kit or separate products?",
          a: "It depends on the center. If it hands food to families, it may prefer kits; if it ships cargo to another city or country, it usually prefers several units of the same product to pack single-product boxes. Ask first.",
        },
      ],
    },
    pt: {
      title: "Cesta básica para desabrigados: lista de alimentos para doar",
      description:
        "Lista de alimentos para uma cesta básica de doação a desabrigados: itens não perecíveis que dispensam cozimento e geladeira, o que evitar e como embalar.",
      shortTitle: "Cesta básica para desabrigados",
      cardDesc:
        "Lista para imprimir de alimentos não perecíveis para uma família atingida, o que não colocar na cesta e como embalar para que ela sirva.",
      intro:
        "Uma cesta básica para desabrigados leva alimentos não perecíveis que não precisam de geladeira e, de preferência, nem de cozimento: latas com abre-fácil, leite longa vida, cereais, biscoitos e alguns grãos básicos. Cada item deve estar lacrado de fábrica e com validade longa (pelo menos seis meses). Antes de montar, pergunte ao centro se ele prefere a cesta pronta ou os produtos separados.",
      sections: [
        {
          h2: "Por que esses alimentos e não outros",
          blocks: [
            {
              kind: "p",
              text: "Uma família que perdeu a casa ou está em um abrigo quase nunca tem geladeira, às vezes não tem fogão nem gás, e falta água limpa. Por isso a melhor cesta é a que dá para comer assim que se abre. Grãos que precisam de cozimento continuam úteis, mas não devem ser a única coisa.",
            },
            {
              kind: "cards",
              items: [
                { icon: "🥫", title: "Sem cozimento", desc: "O que se come direto da embalagem serve mesmo sem gás, lenha ou água para ferver." },
                { icon: "❄️", title: "Sem geladeira", desc: "Nada que precise de refrigeração: numa emergência, a energia elétrica é a primeira a cair." },
                { icon: "🔓", title: "Abre-fácil", desc: "Latas com anel não dependem de um abridor que quase ninguém tem à mão num abrigo." },
                { icon: "📅", title: "Validade longa", desc: "A carga leva semanas para chegar e ser distribuída. Muitos centros pedem pelo menos 180 dias de validade restante." },
              ],
            },
          ],
        },
        {
          h2: "Lista de alimentos para uma cesta familiar",
          blocks: [
            {
              kind: "p",
              text: "Esta é uma lista prática de referência, não uma composição oficial. As quantidades dependem do tamanho da família e do que o centro pede; o importante é combinar proteína, cereais, um pouco de fruta ou legume e uma bebida.",
            },
            {
              kind: "checklist",
              items: [
                "Atum, sardinha ou frango em lata com abre-fácil",
                "Feijão, grão-de-bico ou lentilha em lata, prontos para consumo",
                "Legumes em lata (milho, ervilha, seleta)",
                "Fruta em calda em lata com abre-fácil",
                "Leite longa vida em caixinha ou leite em pó",
                "Cereal matinal ou aveia instantânea",
                "Biscoitos salgados e doces em pacote lacrado",
                "Barras de cereal",
                "Pasta de amendoim em pote de plástico",
                "Arroz, macarrão e feijão (para quem consegue cozinhar)",
                "Óleo de soja em garrafa plástica",
                "Açúcar e sal em pacote fechado",
                "Café solúvel ou chá",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "Água mineral é essencial, mas pesa muito e ocupa espaço. Muitos centros recebem a água separada da cesta: pergunte antes de colocá-la na mesma caixa.",
            },
          ],
        },
        {
          h2: "O que não colocar na cesta",
          blocks: [
            {
              kind: "list",
              items: [
                "Embalagens de vidro: quebram no transporte e molham ou cortam o resto.",
                "Comida caseira, pronta ou reembalada em sacos ou potes sem rótulo.",
                "Produtos que precisam de geladeira: laticínios frescos, frios, carne, ovos.",
                "Frutas e verduras frescas ou pão: estragam antes de chegar.",
                "Qualquer produto aberto, amassado, estufado ou perto do vencimento.",
                "Bebidas alcoólicas e refrigerante em excesso.",
                "Fórmula infantil, a menos que uma organização peça expressamente.",
              ],
            },
          ],
        },
        {
          h2: "Cesta pronta ou produtos separados",
          blocks: [
            {
              kind: "p",
              text: "Uma cesta pronta é uma caixa com muitos produtos diferentes, e isso complica a vida de um centro que precisa saber exatamente o que envia. Muitos centros desmontam a cesta e reembalam por produto, em caixas de um só tipo com lote e validade, porque é o que dá para lançar no estoque e declarar no manifesto de carga.",
            },
            {
              kind: "table",
              head: ["Forma de doar", "Quando vale a pena"],
              rows: [
                ["Cesta básica pronta", "Quando o centro ou abrigo entrega direto às famílias e pede assim"],
                ["Produtos separados, várias unidades do mesmo", "Quando o centro embala carga para outra cidade ou país; é o mais fácil de triar"],
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              title: "Pergunte antes de montar",
              text: "Se você não sabe o que o centro prefere, leve várias unidades do mesmo produto em vez de uma mistura. Dez latas de atum se triam em um minuto; dez cestas misturadas, numa tarde inteira.",
            },
          ],
        },
        {
          h2: "Como embalar a cesta",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Confira a validade de cada produto antes de comprar e descarte o que tiver menos de seis meses.",
                "Use uma caixa de papelão resistente, sem marcas de outros produtos que confundam.",
                "Coloque embaixo o que é pesado (latas, óleo, grãos) e em cima o leve (biscoitos, cereal).",
                "Feche com fita e escreva por fora o conteúdo, a quantidade e a validade mais próxima.",
                "A caixa deve poder ser carregada por uma pessoa só: se ficar pesada demais, divida em duas.",
              ],
            },
          ],
        },
        {
          h2: "Saber quais alimentos estão faltando",
          blocks: [
            {
              kind: "p",
              text: "Antes de comprar, confira a lista do centro ou o painel de necessidades dos centros que usam o Araguaney, que mostra o estoque por categoria e o que falta. Se um centro já tem arroz para meses, uma cesta com mais arroz ajuda menos que uma com proteína em lata.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "O que colocar na cesta básica para desabrigados?",
          a: "Alimentos não perecíveis que não precisam de geladeira: atum e feijão em lata com abre-fácil, leite longa vida, cereal, biscoitos, barras, arroz, macarrão, óleo, açúcar e sal. Tudo lacrado de fábrica e com validade longa.",
        },
        {
          q: "Quais alimentos não perecíveis posso doar?",
          a: "Latas com abre-fácil (atum, sardinha, feijão, legumes, fruta), leite longa vida ou em pó, cereais, aveia, biscoitos, pasta de amendoim em pote plástico e grãos secos. Evite vidro e tudo que precise de refrigeração.",
        },
        {
          q: "Quais alimentos não devem ser doados?",
          a: "Comida caseira ou pronta, produtos refrigerados, frutas e verduras frescas, pão, embalagens de vidro e qualquer produto aberto, amassado ou perto do vencimento.",
        },
        {
          q: "Qual validade mínima os alimentos doados devem ter?",
          a: "Pelo menos seis meses de validade restante no dia da entrega. A carga leva semanas para chegar e ser distribuída, e muitos centros recusam o que vence antes.",
        },
        {
          q: "É melhor doar a cesta pronta ou os produtos separados?",
          a: "Depende do centro. Se ele entrega direto às famílias, pode preferir cestas prontas; se envia carga para outra cidade ou país, costuma preferir várias unidades do mesmo produto para montar caixas homogêneas. Pergunte antes.",
        },
      ],
    },
  },
}
