import type { GuideDefinition } from "./types"

export const kitDeHigieneParaDamnificados: GuideDefinition = {
  key: "guias/kit-de-higiene-para-damnificados",
  audience: "donors",
  cta: { primary: "necesidades", secondary: "donar" },
  related: [
    "guias/que-necesitan-los-damnificados",
    "guias/despensa-para-damnificados",
    "guias/que-se-puede-donar",
  ],
  content: {
    es: {
      title: "Kit de higiene para damnificados: qué productos de higiene donar",
      description:
        "Lista para imprimir de un kit de higiene familiar para damnificados: qué productos de higiene donar, por qué previenen enfermedades y cómo empacarlos bien.",
      shortTitle: "Kit de higiene para damnificados",
      cardDesc:
        "Lista imprimible de productos de higiene para donar después de un desastre, por qué importan tanto como la comida y cómo entregarlos para que lleguen.",
      intro:
        "Un kit de higiene para damnificados reúne lo básico para que una familia se mantenga limpia mientras no tiene casa ni agua corriente: jabón, pasta y cepillos de dientes, toallas sanitarias, pañales, papel higiénico y poco más. Después de una inundación o un sismo, la higiene previene enfermedades tanto como el agua y la comida. Dona todo nuevo y sellado, y pregunta al centro si prefiere kits armados o cajas por tipo de producto.",
      sections: [
        {
          h2: "Por qué la higiene es prioridad después de un desastre",
          blocks: [
            {
              kind: "p",
              text: "Cuando el agua se contamina y muchas familias comparten un albergue, las enfermedades diarreicas, las infecciones de piel y las respiratorias se contagian rápido. Lavarse las manos con jabón es de las medidas más baratas y efectivas que existen, pero solo funciona si hay jabón. Por eso los artículos de higiene aparecen en casi todas las listas de lo que falta, y por eso se acaban rápido: se usan todos los días.",
            },
            {
              kind: "p",
              text: "El Manual Esfera, la referencia de normas mínimas en respuesta humanitaria, trata los artículos de higiene dentro de su capítulo de agua, saneamiento e higiene. No hay una composición única obligatoria: cada organización ajusta el kit al clima, a la cultura y a quién vive en el albergue. La lista de abajo es una base práctica, no un estándar oficial.",
            },
          ],
        },
        {
          h2: "Lista para imprimir: kit de higiene familiar",
          blocks: [
            {
              kind: "p",
              text: "Pensada para una familia de cuatro a cinco personas durante unas semanas. Imprímela, marca lo que compres y entrega todo en su empaque original.",
            },
            {
              kind: "checklist",
              items: [
                "Jabón de barra o líquido para manos y cuerpo.",
                "Jabón para lavar ropa (en barra o en polvo, en bolsa cerrada).",
                "Pasta de dientes, de preferencia en tubo mediano o grande.",
                "Cepillos de dientes, uno por persona, en su empaque.",
                "Papel higiénico.",
                "Toallas sanitarias desechables.",
                "Pañales para bebé de varias tallas.",
                "Toallitas húmedas.",
                "Champú.",
                "Desodorante (en barra o roll-on, no en aerosol).",
                "Rastrillos desechables.",
                "Cortaúñas y peine.",
                "Gel antibacterial.",
                "Bolsas de basura.",
              ],
            },
          ],
        },
        {
          h2: "Lo que más se olvida y más falta",
          blocks: [
            {
              kind: "cards",
              items: [
                { icon: "🩸", title: "Higiene menstrual", desc: "Toallas sanitarias en cantidad. Una persona que menstrúa las necesita cada mes, y en un albergue nadie puede salir a comprarlas." },
                { icon: "👶", title: "Pañales de todas las tallas", desc: "Se donan muchos de recién nacido y faltan los de tallas grandes. Si puedes, pregunta qué talla falta." },
                { icon: "🧓", title: "Pañal para adulto", desc: "Las personas mayores o con discapacidad también los usan, y casi nadie los dona." },
                { icon: "🧼", title: "Jabón para ropa", desc: "Sin él, la poca ropa limpia que hay deja de estarlo en pocos días." },
              ],
            },
          ],
        },
        {
          h2: "¿Kits armados o cajas por tipo de producto?",
          blocks: [
            {
              kind: "p",
              text: "Armar una bolsa con un poco de todo se siente más personal, pero a un centro de acopio casi siempre le sirve más recibir cajas homogéneas: una caja solo de jabón, otra solo de toallas sanitarias, otra solo de pañales de una talla. Así sabe exactamente cuánto tiene de cada cosa, completa lo que falta y arma los kits en destino según quién los va a recibir.",
            },
            {
              kind: "table",
              head: ["Forma de donar", "Ventaja", "Cuándo usarla"],
              rows: [
                ["Cajas por tipo de producto", "Se cuenta fácil, se etiqueta y viaja en un manifiesto claro", "Casi siempre, sobre todo para envíos lejanos o internacionales"],
                ["Kits familiares armados", "Se reparten tal cual en un albergue", "Solo cuando el centro los pide y te da su lista exacta"],
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "Si el centro pide kits, sigue su lista al pie de la letra y arma todos iguales. Un kit distinto a los demás obliga a abrirlo y revisarlo.",
            },
          ],
        },
        {
          h2: "Reglas básicas para que tu donación sirva",
          blocks: [
            {
              kind: "list",
              items: [
                "Todo nuevo y sellado. Nada abierto, a medio usar ni rellenado.",
                "Revisa la caducidad: pasta de dientes, gel antibacterial, toallitas y algunos jabones la tienen.",
                "Evita aerosoles y envases de vidrio: se rompen, gotean y complican el transporte.",
                "Prefiere tamaños medianos o familiares a muchas presentaciones de viaje sueltas.",
                "Junta lo igual con lo igual y escribe en la bolsa o caja qué es y cuánto.",
              ],
            },
          ],
        },
        {
          h2: "Cómo saber qué productos de higiene faltan",
          blocks: [
            {
              kind: "p",
              text: "Lo que falta cambia: un día sobra el jabón y faltan los pañales talla 5. Antes de comprar, revisa la lista del centro o las prioridades de las campañas que usan Araguaney, donde la coordinación marca si la higiene urge, también se recibe o ya hay suficiente.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué productos de higiene donar a damnificados?",
          a: "Jabón de manos y de ropa, pasta y cepillos de dientes, papel higiénico, toallas sanitarias, pañales de bebé y de adulto, champú, desodorante y toallitas húmedas. Todo nuevo y sellado.",
        },
        {
          q: "¿Qué lleva un kit de higiene para damnificados?",
          a: "Lo básico para la limpieza personal de una familia durante unas semanas. No hay una composición oficial única: el Manual Esfera trata estos artículos en su capítulo de agua, saneamiento e higiene y cada organización ajusta el kit al contexto.",
        },
        {
          q: "¿Puedo donar productos de higiene abiertos o usados?",
          a: "No. Por seguridad, solo se aceptan productos nuevos, sellados y con caducidad vigente cuando la tienen.",
        },
        {
          q: "¿Es mejor armar kits o donar por producto?",
          a: "Casi siempre por producto, en cajas de un solo tipo. Arma kits solo si el centro los pide y te da su lista exacta.",
        },
        {
          q: "¿Se pueden donar toallas sanitarias y pañales?",
          a: "Sí, y son de lo que más falta. Si puedes, pregunta qué talla de pañal se necesita; las grandes y las de adulto suelen escasear.",
        },
      ],
      sources: [{ label: "Manual Esfera", url: "https://spherestandards.org/handbook/" }],
    },
    en: {
      title: "Hygiene kit for disaster victims: which hygiene items to donate",
      description:
        "Printable checklist of a family hygiene kit for disaster victims: which hygiene items to donate, why they prevent disease and how to pack them properly.",
      shortTitle: "Hygiene kit for disaster victims",
      cardDesc:
        "A printable list of hygiene items to donate after a disaster, why they matter as much as food, and how to hand them in so they actually arrive.",
      intro:
        "A hygiene kit for disaster victims gathers the basics a family needs to stay clean while it has no home or running water: soap, toothpaste and toothbrushes, menstrual pads, diapers, toilet paper and little else. After a flood or an earthquake, hygiene prevents disease as much as water and food do. Donate everything new and sealed, and ask the center whether it prefers ready-made kits or boxes by product type.",
      sections: [
        {
          h2: "Why hygiene is a priority after a disaster",
          blocks: [
            {
              kind: "p",
              text: "When water is contaminated and many families share a shelter, diarrheal disease, skin infections and respiratory illness spread fast. Handwashing with soap is one of the cheapest and most effective measures there is, but it only works if there is soap. That is why hygiene items show up on almost every list of what is missing, and why they run out quickly: they are used every day.",
            },
            {
              kind: "p",
              text: "The Sphere Handbook, the reference for minimum standards in humanitarian response, covers hygiene items in its water supply, sanitation and hygiene chapter. There is no single mandatory composition: each organization adapts the kit to the climate, the culture and who is living in the shelter. The list below is a practical baseline, not an official standard.",
            },
          ],
        },
        {
          h2: "Printable checklist: family hygiene kit",
          blocks: [
            {
              kind: "p",
              text: "Designed for a family of four or five for a few weeks. Print it, tick off what you buy and hand everything in its original packaging.",
            },
            {
              kind: "checklist",
              items: [
                "Bar or liquid soap for hands and body.",
                "Laundry soap (bar or powder, in a sealed bag).",
                "Toothpaste, ideally in medium or large tubes.",
                "Toothbrushes, one per person, in their packaging.",
                "Toilet paper.",
                "Disposable menstrual pads.",
                "Baby diapers in several sizes.",
                "Wet wipes.",
                "Shampoo.",
                "Deodorant (stick or roll-on, not aerosol).",
                "Disposable razors.",
                "Nail clippers and a comb.",
                "Hand sanitizer.",
                "Garbage bags.",
              ],
            },
          ],
        },
        {
          h2: "What is most often forgotten and most often missing",
          blocks: [
            {
              kind: "cards",
              items: [
                { icon: "🩸", title: "Menstrual hygiene", desc: "Plenty of menstrual pads. Anyone who menstruates needs them every month, and in a shelter nobody can go out and buy them." },
                { icon: "👶", title: "Diapers in every size", desc: "Lots of newborn sizes get donated while large sizes run short. If you can, ask which size is missing." },
                { icon: "🧓", title: "Adult diapers", desc: "Older people and people with disabilities use them too, and almost nobody donates them." },
                { icon: "🧼", title: "Laundry soap", desc: "Without it, what little clean clothing there is stops being clean within days." },
              ],
            },
          ],
        },
        {
          h2: "Ready-made kits or boxes by product type?",
          blocks: [
            {
              kind: "p",
              text: "Putting together a bag with a bit of everything feels more personal, but a collection center is almost always better served by homogeneous boxes: one box of soap only, another of menstrual pads only, another of one diaper size only. That way it knows exactly how much it has of each item, fills the gaps and assembles kits at the destination according to who will receive them.",
            },
            {
              kind: "table",
              head: ["How to donate", "Advantage", "When to use it"],
              rows: [
                ["Boxes by product type", "Easy to count, label and list clearly on a manifest", "Almost always, especially for long-distance or international shipments"],
                ["Ready-made family kits", "Handed out as they are in a shelter", "Only when the center asks for them and gives you its exact list"],
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "If the center asks for kits, follow its list to the letter and make them all identical. A kit that differs from the rest has to be opened and checked.",
            },
          ],
        },
        {
          h2: "Basic rules so your donation is useful",
          blocks: [
            {
              kind: "list",
              items: [
                "Everything new and sealed. Nothing opened, half used or refilled.",
                "Check expiry dates: toothpaste, hand sanitizer, wipes and some soaps have them.",
                "Avoid aerosols and glass containers: they break, leak and complicate transport.",
                "Prefer medium or family sizes over lots of loose travel-size items.",
                "Group like with like and write on the bag or box what it is and how much.",
              ],
            },
          ],
        },
        {
          h2: "How to know which hygiene items are missing",
          blocks: [
            {
              kind: "p",
              text: "What is missing changes: one day there is too much soap and not enough size 5 diapers. Before buying, check the center's list or the priorities of the campaigns using Araguaney, where the coordinators mark whether hygiene is urgent, also accepted or already enough.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "Which hygiene items should I donate to disaster victims?",
          a: "Hand and laundry soap, toothpaste and toothbrushes, toilet paper, menstrual pads, baby and adult diapers, shampoo, deodorant and wet wipes. All new and sealed.",
        },
        {
          q: "What goes in a hygiene kit for disaster victims?",
          a: "The basics for a family's personal hygiene for a few weeks. There is no single official composition: the Sphere Handbook covers these items in its water, sanitation and hygiene chapter, and each organization adapts the kit to the context.",
        },
        {
          q: "Can I donate opened or used hygiene products?",
          a: "No. For safety, only new, sealed products within their expiry date are accepted.",
        },
        {
          q: "Is it better to make kits or donate by product?",
          a: "Almost always by product, in single-type boxes. Make kits only if the center asks for them and gives you its exact list.",
        },
        {
          q: "Can I donate menstrual pads and diapers?",
          a: "Yes, and they are among the items most often missing. If you can, ask which diaper size is needed; large sizes and adult diapers tend to run short.",
        },
      ],
      sources: [{ label: "Sphere Handbook", url: "https://spherestandards.org/handbook/" }],
    },
    pt: {
      title: "Kit de higiene para desabrigados: quais produtos de higiene doar",
      description:
        "Lista para imprimir de um kit de higiene familiar para desabrigados: quais produtos doar, por que eles previnem doenças e como embalar do jeito certo.",
      shortTitle: "Kit de higiene para desabrigados",
      cardDesc:
        "Lista para imprimir dos produtos de higiene que vale doar depois de um desastre, por que importam tanto quanto a comida e como entregar para que cheguem.",
      intro:
        "Um kit de higiene para desabrigados reúne o básico para uma família se manter limpa enquanto está sem casa ou sem água encanada: sabonete, creme e escova de dente, absorventes, fraldas, papel higiênico e pouco mais. Depois de uma enchente ou de um terremoto, a higiene previne doenças tanto quanto a água e a comida. Doe tudo novo e lacrado, e pergunte ao centro de coleta se ele prefere kits montados ou caixas por tipo de produto.",
      sections: [
        {
          h2: "Por que a higiene é prioridade depois de um desastre",
          blocks: [
            {
              kind: "p",
              text: "Quando a água fica contaminada e muitas famílias dividem um abrigo, diarreias, infecções de pele e doenças respiratórias se espalham rápido. Lavar as mãos com sabonete é uma das medidas mais baratas e eficazes que existem, mas só funciona se houver sabonete. Por isso os itens de higiene aparecem em quase toda lista do que falta, e por isso acabam rápido: são usados todos os dias.",
            },
            {
              kind: "p",
              text: "O Manual Esfera, referência de normas mínimas na resposta humanitária, trata dos itens de higiene no capítulo de abastecimento de água, saneamento e higiene. Não existe uma composição única obrigatória: cada organização adapta o kit ao clima, à cultura e a quem está no abrigo. A lista abaixo é uma base prática, não um padrão oficial.",
            },
          ],
        },
        {
          h2: "Lista para imprimir: kit de higiene familiar",
          blocks: [
            {
              kind: "p",
              text: "Pensada para uma família de quatro ou cinco pessoas por algumas semanas. Imprima, marque o que comprar e entregue tudo na embalagem original.",
            },
            {
              kind: "checklist",
              items: [
                "Sabonete em barra ou líquido.",
                "Sabão para lavar roupa (em barra ou em pó, em pacote fechado).",
                "Creme dental, de preferência em tubo médio ou grande.",
                "Escovas de dente, uma por pessoa, na embalagem.",
                "Papel higiênico.",
                "Absorventes descartáveis.",
                "Fraldas infantis de vários tamanhos.",
                "Lenços umedecidos.",
                "Xampu.",
                "Desodorante (em bastão ou roll-on, não aerossol).",
                "Aparelhos de barbear descartáveis.",
                "Cortador de unhas e pente.",
                "Álcool em gel.",
                "Sacos de lixo.",
              ],
            },
          ],
        },
        {
          h2: "O que mais se esquece e mais falta",
          blocks: [
            {
              kind: "cards",
              items: [
                { icon: "🩸", title: "Higiene menstrual", desc: "Absorventes em quantidade. Quem menstrua precisa deles todo mês, e no abrigo ninguém consegue sair para comprar." },
                { icon: "👶", title: "Fraldas de todos os tamanhos", desc: "Chegam muitas de recém-nascido e faltam as maiores. Se puder, pergunte qual tamanho está em falta." },
                { icon: "🧓", title: "Fralda geriátrica", desc: "Idosos e pessoas com deficiência também usam, e quase ninguém doa." },
                { icon: "🧼", title: "Sabão para roupa", desc: "Sem ele, a pouca roupa limpa que existe deixa de estar limpa em poucos dias." },
              ],
            },
          ],
        },
        {
          h2: "Kits montados ou caixas por tipo de produto?",
          blocks: [
            {
              kind: "p",
              text: "Montar uma sacola com um pouco de tudo parece mais pessoal, mas para um centro de coleta quase sempre é melhor receber caixas homogêneas: uma caixa só de sabonete, outra só de absorventes, outra só de fraldas de um tamanho. Assim ele sabe exatamente quanto tem de cada item, completa o que falta e monta os kits no destino conforme quem vai recebê-los.",
            },
            {
              kind: "table",
              head: ["Forma de doar", "Vantagem", "Quando usar"],
              rows: [
                ["Caixas por tipo de produto", "Fácil de contar, etiquetar e listar no manifesto", "Quase sempre, principalmente em envios longos ou internacionais"],
                ["Kits familiares montados", "São entregues do jeito que estão no abrigo", "Só quando o centro pede e passa a lista exata"],
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "Se o centro pedir kits, siga a lista dele à risca e monte todos iguais. Um kit diferente dos outros precisa ser aberto e conferido.",
            },
          ],
        },
        {
          h2: "Regras básicas para a sua doação servir",
          blocks: [
            {
              kind: "list",
              items: [
                "Tudo novo e lacrado. Nada aberto, pela metade ou reenvasado.",
                "Confira a validade: creme dental, álcool em gel, lenços umedecidos e alguns sabonetes têm.",
                "Evite aerossóis e embalagens de vidro: quebram, vazam e complicam o transporte.",
                "Prefira tamanhos médios ou família a muitas embalagens de viagem soltas.",
                "Junte igual com igual e escreva no saco ou na caixa o que é e quanto.",
              ],
            },
          ],
        },
        {
          h2: "Como saber quais produtos de higiene estão faltando",
          blocks: [
            {
              kind: "p",
              text: "O que falta muda: num dia sobra sabonete e faltam fraldas tamanho XG. Antes de comprar, confira a lista do centro ou as prioridades das campanhas que usam o Araguaney, onde a coordenação indica se a higiene é urgente, também é recebida ou já há o suficiente.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "Quais produtos de higiene doar para desabrigados?",
          a: "Sabonete, sabão para roupa, creme e escova de dente, papel higiênico, absorventes, fraldas infantis e geriátricas, xampu, desodorante e lenços umedecidos. Tudo novo e lacrado.",
        },
        {
          q: "O que vai em um kit de higiene para desabrigados?",
          a: "O básico para a higiene pessoal de uma família por algumas semanas. Não há composição oficial única: o Manual Esfera trata desses itens no capítulo de água, saneamento e higiene, e cada organização adapta o kit ao contexto.",
        },
        {
          q: "Posso doar produtos de higiene abertos ou usados?",
          a: "Não. Por segurança, só são aceitos produtos novos, lacrados e dentro da validade.",
        },
        {
          q: "É melhor montar kits ou doar por produto?",
          a: "Quase sempre por produto, em caixas de um só tipo. Monte kits apenas se o centro pedir e passar a lista exata.",
        },
        {
          q: "Posso doar absorventes e fraldas?",
          a: "Sim, e estão entre os itens que mais faltam. Se puder, pergunte qual tamanho de fralda é necessário; os maiores e as geriátricas costumam faltar.",
        },
      ],
      sources: [{ label: "Manual Esfera", url: "https://spherestandards.org/handbook/" }],
    },
  },
}
