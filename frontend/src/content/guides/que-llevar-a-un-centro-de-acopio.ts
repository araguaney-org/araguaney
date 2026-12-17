import type { GuideDefinition } from "./types"

export const queLlevarAUnCentroDeAcopio: GuideDefinition = {
  key: "guias/que-llevar-a-un-centro-de-acopio",
  audience: "donors",
  cta: { primary: "necesidades", secondary: "donar" },
  related: [
    "guias/que-se-puede-donar",
    "guias/despensa-para-damnificados",
    "guias/que-es-un-centro-de-acopio",
  ],
  content: {
    es: {
      title: "Qué llevar a un centro de acopio y cómo empacarlo",
      description:
        "Qué llevar a un centro de acopio, cómo empacar tu donación para que no la rechacen, qué pasa al llegar y cómo saber si viajó. Incluye una lista para imprimir.",
      shortTitle: "Qué llevar a un centro de acopio",
      cardDesc:
        "La visita práctica: revisar la lista del centro, empacar por tipo, qué pasa en la recepción y una lista para imprimir antes de salir.",
      intro:
        "A un centro de acopio conviene llevar lo que ese centro pidió esta semana, casi siempre agua embotellada, víveres no perecederos sellados y artículos de higiene nuevos, separados por tipo y con la caducidad a la vista. Antes de salir, revisa su lista y su horario: lo que falta cambia cada día, y una donación bien empacada se registra en minutos y viaja antes.",
      sections: [
        {
          h2: "Antes de salir: revisa la lista del centro",
          blocks: [
            {
              kind: "p",
              text: "Cada centro publica lo que necesita en sus redes, en un cartel en la puerta o por teléfono. Esa lista manda sobre cualquier lista genérica que circule en internet, porque refleja lo que tiene y lo que ya le sobra. Llevar lo que sobra no ayuda: ocupa espacio y tiempo de voluntarios.",
            },
            {
              kind: "list",
              items: [
                "Confirma que el centro sigue recibiendo. Muchos cierran la recepción cuando preparan un envío o cuando la emergencia termina.",
                "Revisa el horario de recepción, que no siempre es el mismo que el horario del centro.",
                "Pregunta si aceptan medicamentos. Muchos no los reciben porque no tienen quién los revise.",
                "Si el centro usa Araguaney, revisa las prioridades de su campaña: qué urge, qué también se recibe y qué no traer por ahora.",
              ],
            },
          ],
        },
        {
          h2: "Qué llevar a un centro de acopio",
          blocks: [
            {
              kind: "cards",
              items: [
                { icon: "💧", title: "Agua", desc: "Embotellada y sellada, en paquetes o garrafones de fábrica. Casi siempre está en la lista." },
                { icon: "🥫", title: "Víveres no perecederos", desc: "Arroz, frijol, lentejas, pasta, atún, aceite, leche en polvo, avena. Sellados y con caducidad lejana." },
                { icon: "🧼", title: "Higiene", desc: "Jabón, pasta y cepillo de dientes, toallas sanitarias, papel higiénico, pañales por talla. Todo nuevo." },
                { icon: "💊", title: "Medicamentos", desc: "Solo si el centro los pidió, en su caja original cerrada, con lote y caducidad de al menos un año." },
              ],
            },
            {
              kind: "p",
              text: "El acopio de víveres funciona mejor con pocos productos en cantidad que con muchos productos sueltos. Diez bolsas de arroz del mismo tipo se empacan en una caja en un minuto; diez productos distintos obligan a abrir diez cajas.",
            },
          ],
        },
        {
          h2: "Cómo empacar tu donación",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Separa por tipo de producto: el agua en una bolsa o caja, el arroz en otra, el jabón en otra.",
                "Deja todo en su empaque original cerrado. No trasvases arroz o frijol a bolsas sin etiqueta.",
                "Rotula cada bolsa o caja con el contenido, la cantidad y la caducidad más próxima, por ejemplo: arroz 1 kg, 10 piezas, caduca 03/2028.",
                "No mezcles en la misma bolsa alimentos con productos de limpieza: el olor y los derrames contaminan la comida.",
                "Evita el vidrio cuando haya otra opción: se rompe en el transporte.",
                "Usa cajas firmes que una sola persona pueda cargar.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              title: "Por qué importa separar",
              text: "Los centros organizados arman cajas homogéneas: un solo producto, un solo lote y una sola caducidad por caja. Si llegas con todo separado, tu donación pasa casi directo a su caja. Si llega mezclada, alguien tiene que abrirla y clasificarla antes.",
            },
          ],
        },
        {
          h2: "Agua y cosas pesadas",
          blocks: [
            {
              kind: "p",
              text: "El agua pesa: un litro es un kilo. Un paquete de botellas o un garrafón se carga bien, pero una caja llena de botellas sueltas puede romperse o lastimar a quien la levanta. Lleva el agua en sus paquetes de fábrica y no la reempaques.",
            },
            {
              kind: "list",
              items: [
                "Si llevas mucha carga, avisa antes para que haya alguien que ayude a descargar.",
                "Estaciona donde no bloquees la entrada de camiones: el centro también despacha.",
                "No apiles cajas pesadas sobre cajas con productos que se aplastan, como pan de caja o pañales.",
              ],
            },
          ],
        },
        {
          h2: "Qué pasa cuando llegas",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Un voluntario recibe tu donación y la registra: qué es, cuánto y con qué caducidad.",
                "Se revisa que el empaque esté cerrado y que la caducidad cumpla las reglas del centro.",
                "Lo que se acepta pasa a clasificación; lo que no, se te explica por qué.",
                "Algunos centros te ofrecen dejar tus datos o un código para seguir tu donación. Es opcional: donar sin identificarte sigue siendo lo normal.",
              ],
            },
            {
              kind: "table",
              head: ["Motivo de rechazo", "Por qué"],
              rows: [
                ["Caducidad corta", "El envío tarda y el producto tiene que llegar con vida útil. Los medicamentos necesitan al menos un año."],
                ["Empaque abierto o dañado", "No se puede garantizar que el contenido esté en buen estado."],
                ["Medicamento controlado o sin caja", "No se puede identificar ni enviar con seguridad."],
                ["Algo que no está en la lista", "El centro no tiene cómo enviarlo o ya le sobra."],
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              text: "Si te rechazan algo, no lo tomes como desprecio. El voluntario está cuidando que el envío completo no se atore por un producto que en destino no se puede usar.",
            },
          ],
        },
        {
          h2: "Cómo saber si tu donación viajó",
          blocks: [
            {
              kind: "p",
              text: "Pregunta en la recepción cómo informa el centro sus envíos. Los centros que llevan registro por caja pueden decir cuándo salió un envío y qué contenía. Si el centro usa Araguaney, puedes registrar tu donación en línea antes de ir y recibir un código que el centro liga a lo que entregaste.",
            },
          ],
        },
        {
          h2: "Lista para imprimir",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Revisé la lista de necesidades del centro de esta semana.",
                "Confirmé que sigue recibiendo y su horario de recepción.",
                "Todo es nuevo o está en su empaque original cerrado.",
                "Revisé caducidades: lejanas y legibles.",
                "Separé por tipo de producto, sin mezclar alimentos con limpieza.",
                "Rotulé cada bolsa o caja con contenido, cantidad y caducidad.",
                "Cada caja la puede cargar una sola persona.",
                "Avisé si llevo mucha carga o agua.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué llevar a un centro de acopio?",
          a: "Lo que el centro pidió esta semana. Por lo general: agua embotellada, víveres no perecederos sellados y artículos de higiene nuevos, separados por tipo y con la caducidad visible.",
        },
        {
          q: "¿Qué puedo llevar a un centro de acopio?",
          a: "Productos nuevos o en su empaque original cerrado que estén en la lista del centro. Ropa usada, perecederos, comida preparada y medicamentos abiertos casi nunca se aceptan.",
        },
        {
          q: "¿Qué es el acopio de víveres?",
          a: "Es la recolección de alimentos no perecederos, como arroz, frijol, atún, aceite o leche en polvo, para enviarlos a una zona afectada. Funciona mejor con pocos productos en cantidad y bien separados.",
        },
        {
          q: "¿Puedo llevar comida hecha en casa?",
          a: "A un centro de acopio no, porque la carga tarda días en llegar y se echa a perder. Si quieres cocinar, busca un comedor comunitario o un albergue que la reparta el mismo día.",
        },
        {
          q: "¿Por qué rechazaron mi donación?",
          a: "Casi siempre por caducidad corta, empaque abierto o porque no estaba en la lista del centro. No es desprecio: el centro evita enviar algo que en destino no se pueda usar.",
        },
        {
          q: "¿Tengo que dejar mis datos al donar?",
          a: "No. Donar sin identificarte es lo normal. Algunos centros te ofrecen dejar tus datos o un código para seguir tu donación, siempre de forma opcional.",
        },
      ],
    },
    en: {
      title: "What to bring to a collection center and how to pack it",
      description:
        "What to bring to a donation collection center, how to pack it so it is not rejected, what happens when you arrive and how to know it shipped. With a checklist.",
      shortTitle: "What to bring to a collection center",
      cardDesc:
        "The practical visit: check the center's list, pack by type, what happens at intake and a printable checklist before you leave.",
      intro:
        "Bring what that collection center asked for this week, usually bottled water, sealed non-perishable food and new hygiene items, separated by type with the expiry date visible. Before leaving, check its list and hours: what is missing changes every day, and a well-packed donation is recorded in minutes and ships sooner.",
      sections: [
        {
          h2: "Before you go: check the center's list",
          blocks: [
            {
              kind: "p",
              text: "Each center publishes what it needs on social media, on a sign at the door or by phone. That list outranks any generic list circulating online, because it reflects what the center has and what it already has too much of. Bringing surplus does not help: it takes up space and volunteer time.",
            },
            {
              kind: "list",
              items: [
                "Confirm the center is still receiving. Many pause intake while preparing a shipment or when the emergency ends.",
                "Check intake hours, which are not always the same as the center's opening hours.",
                "Ask whether they accept medicine. Many do not, because nobody there can check it.",
                "If the center uses Araguaney, check its campaign's priorities: what is urgent, what is also accepted and what not to bring for now.",
              ],
            },
          ],
        },
        {
          h2: "What to bring to a collection center",
          blocks: [
            {
              kind: "cards",
              items: [
                { icon: "💧", title: "Water", desc: "Bottled and sealed, in factory packs or jugs. It is almost always on the list." },
                { icon: "🥫", title: "Non-perishable food", desc: "Rice, beans, lentils, pasta, canned tuna, cooking oil, powdered milk, oats. Sealed and with a distant expiry date." },
                { icon: "🧼", title: "Hygiene", desc: "Soap, toothpaste and toothbrushes, sanitary pads, toilet paper, diapers by size. All new." },
                { icon: "💊", title: "Medicine", desc: "Only if the center asked for it, in its sealed original box, with batch and at least one year of shelf life." },
              ],
            },
            {
              kind: "p",
              text: "Food drives work better with a few products in quantity than with many loose items. Ten bags of the same rice go into one box in a minute; ten different products mean opening ten boxes.",
            },
          ],
        },
        {
          h2: "How to pack your donation",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Separate by product type: water in one bag or box, rice in another, soap in another.",
                "Keep everything in its sealed original packaging. Do not repack rice or beans into unlabeled bags.",
                "Label each bag or box with contents, quantity and the nearest expiry date, for example: rice 1 kg, 10 units, expires 03/2028.",
                "Do not mix food with cleaning products in the same bag: smells and spills contaminate food.",
                "Avoid glass when there is another option: it breaks in transit.",
                "Use sturdy boxes that one person can lift.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              title: "Why separating matters",
              text: "Organized centers build homogeneous boxes: one product, one batch and one expiry date per box. If you arrive with everything separated, your donation goes almost straight into its box. If it arrives mixed, someone has to open and sort it first.",
            },
          ],
        },
        {
          h2: "Water and heavy items",
          blocks: [
            {
              kind: "p",
              text: "Water is heavy: one liter weighs one kilogram. A pack of bottles or a jug carries well, but a box full of loose bottles can break or hurt whoever lifts it. Bring water in its factory packs and do not repack it.",
            },
            {
              kind: "list",
              items: [
                "If you are bringing a large load, call ahead so someone can help unload.",
                "Park where you do not block truck access: the center also ships out.",
                "Do not stack heavy boxes on items that crush, such as sliced bread or diapers.",
              ],
            },
          ],
        },
        {
          h2: "What happens when you arrive",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "A volunteer receives your donation and records it: what it is, how much and its expiry date.",
                "They check that packaging is sealed and the expiry date meets the center's rules.",
                "What is accepted goes to sorting; what is not, they explain why.",
                "Some centers offer to take your details or give you a code to follow your donation. It is optional: donating anonymously is still the norm.",
              ],
            },
            {
              kind: "table",
              head: ["Reason for rejection", "Why"],
              rows: [
                ["Short expiry", "Shipping takes time and the product has to arrive with shelf life left. Medicine needs at least one year."],
                ["Opened or damaged packaging", "Nobody can guarantee the contents are in good condition."],
                ["Controlled medicine or no box", "It cannot be identified or shipped safely."],
                ["Not on the list", "The center cannot ship it or already has too much."],
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              text: "If something is rejected, do not take it personally. The volunteer is making sure the whole shipment is not held up by a product that cannot be used at the destination.",
            },
          ],
        },
        {
          h2: "How to know your donation shipped",
          blocks: [
            {
              kind: "p",
              text: "Ask at intake how the center reports its shipments. Centers that keep records box by box can tell when a shipment left and what it contained. If the center uses Araguaney, you can register your donation online before going and get a code the center links to what you dropped off.",
            },
          ],
        },
        {
          h2: "Printable checklist",
          blocks: [
            {
              kind: "checklist",
              items: [
                "I checked the center's needs list for this week.",
                "I confirmed it is still receiving and its intake hours.",
                "Everything is new or in sealed original packaging.",
                "I checked expiry dates: distant and legible.",
                "I separated by product type, without mixing food and cleaning products.",
                "I labeled each bag or box with contents, quantity and expiry date.",
                "Each box can be lifted by one person.",
                "I called ahead if I am bringing a large load or water.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "What should I bring to a collection center?",
          a: "What the center asked for this week. Usually bottled water, sealed non-perishable food and new hygiene items, separated by type with the expiry date visible.",
        },
        {
          q: "What can I bring to a donation drop-off?",
          a: "New products or items in sealed original packaging that are on the center's list. Used clothing, perishables, cooked food and opened medicine are almost never accepted.",
        },
        {
          q: "What is a food drive for disaster relief?",
          a: "Collecting non-perishable food such as rice, beans, canned tuna, cooking oil or powdered milk to ship to an affected area. It works best with a few products in quantity, well separated.",
        },
        {
          q: "Can I bring homemade food?",
          a: "Not to a collection center, because cargo takes days to arrive and food spoils. If you want to cook, look for a community kitchen or shelter that serves it the same day.",
        },
        {
          q: "Why was my donation rejected?",
          a: "Almost always because of a short expiry date, opened packaging or because it was not on the center's list. The center avoids shipping something that cannot be used at the destination.",
        },
        {
          q: "Do I have to leave my details when donating?",
          a: "No. Donating anonymously is the norm. Some centers offer to take your details or give you a code to follow your donation, always optionally.",
        },
      ],
    },
    pt: {
      title: "O que levar a um centro de coleta e como embalar",
      description:
        "O que levar a um centro de coleta de doações, como embalar para não ser recusado, o que acontece ao chegar e como saber se a doação foi enviada. Com lista.",
      shortTitle: "O que levar a um centro de coleta",
      cardDesc:
        "A visita na prática: conferir a lista do centro, embalar por tipo, o que acontece no recebimento e uma lista para imprimir antes de sair.",
      intro:
        "Leve a um centro de coleta o que ele pediu nesta semana, quase sempre água mineral, alimentos não perecíveis lacrados e itens de higiene novos, separados por tipo e com a validade à vista. Antes de sair, confira a lista e o horário: o que falta muda todos os dias, e uma doação bem embalada é registrada em minutos e segue antes.",
      sections: [
        {
          h2: "Antes de sair: confira a lista do centro",
          blocks: [
            {
              kind: "p",
              text: "Cada centro divulga do que precisa nas redes sociais, em um cartaz na porta ou por telefone. Essa lista vale mais do que qualquer lista genérica que circula na internet, porque mostra o que o centro tem e o que já sobra. Levar o que sobra não ajuda: ocupa espaço e tempo de voluntários.",
            },
            {
              kind: "list",
              items: [
                "Confirme que o centro continua recebendo. Muitos suspendem o recebimento enquanto preparam um envio ou quando a emergência termina.",
                "Veja o horário de recebimento, que nem sempre é o mesmo horário de funcionamento do centro.",
                "Pergunte se aceitam medicamentos. Muitos não aceitam porque não têm quem confira.",
                "Se o centro usa o Araguaney, confira as prioridades da campanha dele: o que é urgente, o que também é recebido e o que não trazer por enquanto.",
              ],
            },
          ],
        },
        {
          h2: "O que levar a um centro de coleta",
          blocks: [
            {
              kind: "cards",
              items: [
                { icon: "💧", title: "Água", desc: "Mineral e lacrada, em fardos ou galões de fábrica. Quase sempre está na lista." },
                { icon: "🥫", title: "Alimentos não perecíveis", desc: "Arroz, feijão, lentilha, macarrão, atum, óleo, leite em pó, aveia. Lacrados e com validade distante." },
                { icon: "🧼", title: "Higiene", desc: "Sabonete, creme e escova de dentes, absorventes, papel higiênico, fraldas por tamanho. Tudo novo." },
                { icon: "💊", title: "Medicamentos", desc: "Só se o centro pediu, na caixa original fechada, com lote e pelo menos um ano de validade." },
              ],
            },
            {
              kind: "p",
              text: "A arrecadação de alimentos funciona melhor com poucos produtos em quantidade do que com muitos itens avulsos. Dez pacotes do mesmo arroz entram em uma caixa em um minuto; dez produtos diferentes obrigam a abrir dez caixas. É a mesma lógica de uma boa cesta básica.",
            },
          ],
        },
        {
          h2: "Como embalar a sua doação",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Separe por tipo de produto: água em uma sacola ou caixa, arroz em outra, sabonete em outra.",
                "Deixe tudo na embalagem original fechada. Não passe arroz ou feijão para sacos sem rótulo.",
                "Identifique cada sacola ou caixa com conteúdo, quantidade e a validade mais próxima, por exemplo: arroz 1 kg, 10 unidades, vence 03/2028.",
                "Não misture alimentos com produtos de limpeza na mesma sacola: cheiro e vazamentos contaminam a comida.",
                "Evite vidro quando houver outra opção: quebra no transporte.",
                "Use caixas firmes que uma pessoa só consiga carregar.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              title: "Por que separar faz diferença",
              text: "Centros organizados montam caixas homogêneas: um só produto, um só lote e uma só validade por caixa. Se você chega com tudo separado, a doação vai quase direto para a caixa dela. Se chega misturada, alguém precisa abrir e triar antes.",
            },
          ],
        },
        {
          h2: "Água e itens pesados",
          blocks: [
            {
              kind: "p",
              text: "Água pesa: um litro é um quilo. Um fardo de garrafas ou um galão se carrega bem, mas uma caixa cheia de garrafas soltas pode rasgar ou machucar quem levanta. Leve a água nos fardos de fábrica e não reembale.",
            },
            {
              kind: "list",
              items: [
                "Se vai levar muita carga, avise antes para que alguém ajude a descarregar.",
                "Estacione sem bloquear a entrada de caminhões: o centro também despacha.",
                "Não empilhe caixas pesadas sobre produtos que amassam, como pão de forma ou fraldas.",
              ],
            },
          ],
        },
        {
          h2: "O que acontece quando você chega",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Um voluntário recebe a doação e registra: o que é, quanto e qual a validade.",
                "Confere se a embalagem está fechada e se a validade atende às regras do centro.",
                "O que é aceito vai para a triagem; o que não é, ele explica por quê.",
                "Alguns centros oferecem registrar seus dados ou um código para acompanhar a doação. É opcional: doar sem se identificar continua sendo o normal.",
              ],
            },
            {
              kind: "table",
              head: ["Motivo da recusa", "Por quê"],
              rows: [
                ["Validade curta", "O envio demora e o produto precisa chegar dentro da validade. Medicamentos precisam de pelo menos um ano."],
                ["Embalagem aberta ou danificada", "Não dá para garantir que o conteúdo esteja em boas condições."],
                ["Medicamento controlado ou sem caixa", "Não dá para identificar nem enviar com segurança."],
                ["Item fora da lista", "O centro não tem como enviar ou já tem de sobra."],
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              text: "Se algo for recusado, não leve para o lado pessoal. O voluntário está cuidando para que o envio inteiro não fique parado por um produto que não pode ser usado no destino.",
            },
          ],
        },
        {
          h2: "Como saber se a sua doação foi enviada",
          blocks: [
            {
              kind: "p",
              text: "Pergunte no recebimento como o centro informa os envios. Centros que registram caixa por caixa conseguem dizer quando um envio saiu e o que levava. Se o centro usa o Araguaney, você pode registrar a doação on-line antes de ir e receber um código que o centro vincula ao que você entregou.",
            },
          ],
        },
        {
          h2: "Lista para imprimir",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Conferi a lista de necessidades do centro desta semana.",
                "Confirmei que continua recebendo e o horário de recebimento.",
                "Tudo é novo ou está na embalagem original fechada.",
                "Conferi as validades: distantes e legíveis.",
                "Separei por tipo de produto, sem misturar alimentos e limpeza.",
                "Identifiquei cada sacola ou caixa com conteúdo, quantidade e validade.",
                "Cada caixa pode ser carregada por uma pessoa só.",
                "Avisei se vou levar muita carga ou água.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "O que levar a um centro de coleta?",
          a: "O que o centro pediu nesta semana. Em geral: água mineral, alimentos não perecíveis lacrados e itens de higiene novos, separados por tipo e com a validade visível.",
        },
        {
          q: "O que posso levar a um ponto de arrecadação?",
          a: "Produtos novos ou na embalagem original fechada que estejam na lista do centro. Roupa usada, perecíveis, comida pronta e remédios abertos quase nunca são aceitos.",
        },
        {
          q: "O que é a arrecadação de alimentos?",
          a: "É a coleta de alimentos não perecíveis, como arroz, feijão, atum, óleo ou leite em pó, para enviar a uma área atingida. Funciona melhor com poucos produtos em quantidade e bem separados.",
        },
        {
          q: "Posso levar comida feita em casa?",
          a: "Para um centro de coleta não, porque a carga leva dias para chegar e a comida estraga. Se quiser cozinhar, procure uma cozinha solidária ou um abrigo que sirva no mesmo dia.",
        },
        {
          q: "Por que recusaram a minha doação?",
          a: "Quase sempre por validade curta, embalagem aberta ou porque o item não estava na lista do centro. O centro evita enviar algo que não pode ser usado no destino.",
        },
        {
          q: "Preciso deixar meus dados para doar?",
          a: "Não. Doar sem se identificar é o normal. Alguns centros oferecem registrar seus dados ou um código para acompanhar a doação, sempre de forma opcional.",
        },
      ],
    },
  },
}
