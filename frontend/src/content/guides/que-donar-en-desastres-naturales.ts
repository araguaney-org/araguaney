import type { GuideDefinition } from "./types"

export const queDonarEnDesastresNaturales: GuideDefinition = {
  key: "guias/que-donar-en-desastres-naturales",
  audience: "donors",
  cta: { primary: "necesidades", secondary: "donar" },
  related: [
    "guias/que-se-puede-donar",
    "guias/que-llevar-a-un-centro-de-acopio",
    "guias/como-donar-medicamentos",
  ],
  content: {
    es: {
      title: "Qué donar (y qué no) en un desastre natural",
      description:
        "Qué donar en desastres naturales y qué no: por qué la ropa usada, los perecederos y las cajas mezcladas estorban, y cómo ayudar sin crear un segundo desastre.",
      shortTitle: "Qué donar en un desastre natural",
      cardDesc:
        "Los errores más comunes al donar después de un sismo, una inundación o un huracán, por qué hacen daño y qué hacer en su lugar.",
      intro:
        "En un desastre natural conviene donar lo que alguien pidió: agua, alimentos no perecederos sellados, artículos de higiene nuevos o dinero a organizaciones con experiencia en emergencias. La ropa usada, los perecederos, lo abierto o caducado y las cajas mezcladas suelen estorbar más de lo que ayudan, porque ocupan transporte, bodega y horas de voluntarios que hacen falta para lo urgente.",
      sections: [
        {
          h2: "El segundo desastre: cuando la ayuda estorba",
          blocks: [
            {
              kind: "p",
              text: "Después de un sismo, una inundación o un huracán, la reacción natural es vaciar el clóset y la alacena y llevar todo a donde se esté juntando ayuda. Con la mejor intención, eso produce montañas de bultos sin clasificar que alguien tiene que abrir, revisar y separar antes de poder enviar nada.",
            },
            {
              kind: "p",
              text: "En el sector humanitario a esto se le llama el segundo desastre: donaciones que nadie pidió y que saturan bodegas, camiones, aeropuertos y aduanas justo cuando más se necesitan para el agua, los alimentos y los medicamentos. Una parte termina en la basura, y deshacerse de ella también cuesta dinero y trabajo en la zona afectada.",
            },
          ],
        },
        {
          h2: "Lo que no conviene donar y por qué",
          blocks: [
            {
              kind: "table",
              head: ["Donación", "Por qué causa problemas", "Qué hacer en su lugar"],
              rows: [
                [
                  "Ropa usada",
                  "Hay que lavarla, revisarla y clasificarla por talla y temporada. Ocupa mucho volumen y casi nunca es lo que falta.",
                  "Donarla a un bazar o tienda solidaria local y, si un albergue lo pide, llevar ropa interior o calcetines nuevos.",
                ],
                [
                  "Perecederos y comida preparada",
                  "Se echan a perder antes de llegar y pueden enfermar a quien los come. Un envío tarda días o semanas.",
                  "Llevar alimentos secos o enlatados sellados con caducidad larga, o apoyar comedores locales que cocinan en la zona.",
                ],
                [
                  "Productos abiertos, caducados o muestras",
                  "No se pueden verificar ni distribuir con seguridad. El centro tiene que desecharlos.",
                  "Donar solo empaques originales cerrados, con fecha de caducidad legible y lejana.",
                ],
                [
                  "Cajas y bolsas mezcladas",
                  "Una caja con arroz, jabón y pañales hay que abrirla y separarla. En destino nadie sabe qué trae sin abrirla.",
                  "Separar por tipo de producto y rotular cada bolsa o caja con su contenido.",
                ],
                [
                  "Medicamentos sin información",
                  "Sin caja, lote o caducidad no se pueden identificar. Los sobrantes de una receta o las muestras médicas no se aceptan.",
                  "Donar solo los que el centro pidió, en su caja original, con vida útil larga.",
                ],
                [
                  "Objetos que nadie pidió",
                  "Muebles, juguetes usados o aparatos ocupan transporte que no hay y no tienen quién los reciba.",
                  "Preguntar primero. Si nadie lo pidió, probablemente no hace falta.",
                ],
              ],
            },
          ],
        },
        {
          h2: "¿Se puede donar ropa usada?",
          blocks: [
            {
              kind: "p",
              text: "En una emergencia, casi nunca. La mayoría de los centros de acopio no la reciben porque no tienen cómo lavarla ni clasificarla, y porque mandarla a otro país o a otra región cuesta lo mismo que mandar agua o alimentos, que se necesitan más. En la zona afectada suele haber ropa disponible mucho antes que agua potable o medicamentos.",
            },
            {
              kind: "callout",
              tone: "info",
              title: "La excepción",
              text: "Cuando un albergue o una organización pide algo concreto, como ropa interior nueva, calcetines nuevos, cobijas o ropa de bebé de ciertas tallas, sí sirve. La regla es la misma que para todo lo demás: que alguien lo haya pedido, nuevo o en perfecto estado, y separado por tipo y talla.",
            },
          ],
        },
        {
          h2: "Qué sí conviene hacer",
          blocks: [
            {
              kind: "cards",
              items: [
                { icon: "❓", title: "Pregunta primero", desc: "Llama o revisa las redes del centro o la organización antes de comprar. Lo que falta cambia cada día." },
                { icon: "📊", title: "Revisa qué falta", desc: "Busca listas actualizadas de necesidades, no listas genéricas que circulan en redes desde hace semanas." },
                { icon: "💵", title: "Considera donar dinero", desc: "A organizaciones establecidas con experiencia en emergencias. Es la ayuda más flexible: compra cerca de la zona lo que falta y no ocupa transporte." },
                { icon: "📦", title: "En especie, por un centro organizado", desc: "Si prefieres donar productos, llévalos a un centro que registre, revise y empaque por tipo, no a un punto improvisado sin destino claro." },
              ],
            },
            {
              kind: "p",
              text: "Donar dinero no es menos generoso que donar víveres. Una organización que compra en la región gasta menos en transporte, apoya a los comercios locales y consigue exactamente lo que falta. Verifica que la organización sea conocida y que publique en qué usa lo que recibe.",
            },
          ],
        },
        {
          h2: "Cómo donar en especie sin estorbar",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Confirmé con el centro qué necesita hoy y si sigue recibiendo.",
                "Todo es nuevo o está en su empaque original cerrado.",
                "Los alimentos tienen caducidad lejana y legible.",
                "Separé por tipo de producto: el agua con el agua, el arroz con el arroz.",
                "Rotulé cada bolsa o caja con contenido y cantidad.",
                "No llevo ropa usada, perecederos, comida preparada ni medicamentos sin caja.",
                "Cada caja la puede cargar una sola persona.",
              ],
            },
          ],
        },
        {
          h2: "Medicamentos: el caso más delicado",
          blocks: [
            {
              kind: "p",
              text: "Las guías de la Organización Mundial de la Salud para donar medicamentos piden que respondan a una necesidad expresada, que lleguen con al menos un año de vida útil, que no sean devueltos, abiertos ni muestras, y que estén etiquetados en un idioma que se entienda en destino. Un medicamento sin esos datos no se puede usar con seguridad y en destino se convierte en un residuo peligroso.",
            },
            {
              kind: "p",
              text: "Los centros que usan Araguaney aplican esas reglas al recibir: piden nombre genérico, lote, forma, concentración y caducidad, rechazan lo que tiene menos de 365 días de vida útil y no aceptan medicamentos controlados. Cada campaña publica qué urge y qué no traer por ahora, para que puedas revisarlo antes de comprar.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué donar en desastres naturales?",
          a: "Lo que el centro o la organización pidió: normalmente agua, alimentos no perecederos sellados, artículos de higiene nuevos y, si se piden, medicamentos con caducidad larga. Si no sabes qué falta, el dinero a organizaciones establecidas es la opción más flexible.",
        },
        {
          q: "¿Qué se debe donar en una emergencia?",
          a: "Lo que está en una lista actualizada de necesidades. Las listas cambian cada día, así que conviene revisarlas antes de comprar en lugar de llevar lo que se tiene en casa.",
        },
        {
          q: "¿Se puede donar ropa usada?",
          a: "En emergencias casi nunca, porque hay que lavarla y clasificarla y ocupa transporte que se necesita para agua y alimentos. Solo sirve cuando un albergue pide algo concreto, como ropa interior o calcetines nuevos.",
        },
        {
          q: "¿Es mejor donar dinero o víveres?",
          a: "El dinero a organizaciones con experiencia suele ser más flexible porque compra cerca de la zona lo que falta. Los víveres ayudan cuando un centro organizado los pidió y puede enviarlos.",
        },
        {
          q: "¿Puedo donar medicamentos que me sobraron?",
          a: "No. Los medicamentos abiertos, devueltos o sobrantes de una receta no se aceptan, porque no se puede garantizar cómo se guardaron. Solo se donan en su caja original cerrada, con lote y caducidad lejana.",
        },
        {
          q: "¿Qué pasa con las donaciones que nadie pidió?",
          a: "Ocupan bodega y horas de voluntarios, y muchas terminan desechadas. Por eso se le llama el segundo desastre: estorban justo cuando hace falta espacio para lo urgente.",
        },
      ],
      sources: [
        {
          label: "WHO: Guidelines for medicine donations (2010)",
          url: "https://www.who.int/publications/i/item/9789241501989",
        },
      ],
    },
    en: {
      title: "What to donate (and what not to) after a natural disaster",
      description:
        "What to donate after natural disasters and what not to: why used clothing, perishables and mixed boxes get in the way, and how to help without causing harm.",
      shortTitle: "What to donate after a disaster",
      cardDesc:
        "The most common mistakes when donating after an earthquake, flood or hurricane, why they cause harm and what to do instead.",
      intro:
        "After a natural disaster, donate what someone asked for: water, sealed non-perishable food, new hygiene items, or money to organizations experienced in emergencies. Used clothing, perishables, opened or expired items and mixed boxes usually get in the way more than they help, because they take up transport, storage and volunteer hours needed for what is urgent.",
      sections: [
        {
          h2: "The second disaster: when aid gets in the way",
          blocks: [
            {
              kind: "p",
              text: "After an earthquake, a flood or a hurricane, the natural reaction is to empty the closet and the pantry and take everything to wherever aid is being collected. With the best intentions, that creates mountains of unsorted bags that someone has to open, check and separate before anything can be shipped.",
            },
            {
              kind: "p",
              text: "The humanitarian sector calls this the second disaster: donations nobody asked for that clog warehouses, trucks, airports and customs exactly when they are most needed for water, food and medicine. Some of it ends up in the trash, and disposing of it also costs money and work in the affected area.",
            },
          ],
        },
        {
          h2: "What not to donate and why",
          blocks: [
            {
              kind: "table",
              head: ["Donation", "Why it causes problems", "What to do instead"],
              rows: [
                [
                  "Used clothing",
                  "It has to be washed, checked and sorted by size and season. It is bulky and is almost never what is missing.",
                  "Give it to a local thrift store and, if a shelter asks, bring new underwear or socks.",
                ],
                [
                  "Perishables and cooked food",
                  "They spoil before arriving and can make people sick. A shipment takes days or weeks.",
                  "Bring sealed dry or canned food with a long shelf life, or support local kitchens cooking in the area.",
                ],
                [
                  "Opened, expired or sample products",
                  "They cannot be verified or distributed safely. The center has to throw them away.",
                  "Donate only sealed original packaging with a clear, distant expiry date.",
                ],
                [
                  "Mixed boxes and bags",
                  "A box with rice, soap and diapers has to be opened and sorted. At the destination nobody knows what is inside without opening it.",
                  "Separate by product type and label each bag or box with its contents.",
                ],
                [
                  "Medicine without information",
                  "Without its box, batch or expiry it cannot be identified. Leftover prescriptions and medical samples are not accepted.",
                  "Donate only what the center asked for, in its original box, with a long shelf life.",
                ],
                [
                  "Items nobody asked for",
                  "Furniture, used toys or appliances take up transport that is not available and nobody is there to receive them.",
                  "Ask first. If nobody asked for it, it is probably not needed.",
                ],
              ],
            },
          ],
        },
        {
          h2: "Can you donate used clothing?",
          blocks: [
            {
              kind: "p",
              text: "In an emergency, almost never. Most collection centers do not accept it because they cannot wash or sort it, and because shipping it to another country or region costs the same as shipping water or food, which are needed more. Clothing is usually available in the affected area long before safe water or medicine.",
            },
            {
              kind: "callout",
              tone: "info",
              title: "The exception",
              text: "When a shelter or organization asks for something specific, such as new underwear, new socks, blankets or baby clothes in certain sizes, it does help. The rule is the same as for everything else: someone asked for it, it is new or in perfect condition, and it is separated by type and size.",
            },
          ],
        },
        {
          h2: "What to do instead",
          blocks: [
            {
              kind: "cards",
              items: [
                { icon: "❓", title: "Ask first", desc: "Call or check the center's or organization's social media before buying. What is missing changes every day." },
                { icon: "📊", title: "Check what is missing", desc: "Look for up-to-date needs lists, not generic lists that have been circulating online for weeks." },
                { icon: "💵", title: "Consider giving money", desc: "To established organizations with emergency experience. It is the most flexible help: it buys what is missing near the area and takes no transport." },
                { icon: "📦", title: "In kind, through an organized center", desc: "If you prefer to donate goods, take them to a center that records, checks and packs by type, not to an improvised drop-off with no clear destination." },
              ],
            },
            {
              kind: "p",
              text: "Giving money is not less generous than giving supplies. An organization buying in the region spends less on transport, supports local businesses and gets exactly what is missing. Check that the organization is well known and publishes how it uses what it receives.",
            },
          ],
        },
        {
          h2: "How to donate goods without getting in the way",
          blocks: [
            {
              kind: "checklist",
              items: [
                "I confirmed with the center what it needs today and that it is still receiving.",
                "Everything is new or in its sealed original packaging.",
                "Food has a clear, distant expiry date.",
                "I separated by product type: water with water, rice with rice.",
                "I labeled each bag or box with contents and quantity.",
                "I am not bringing used clothing, perishables, cooked food or medicine without its box.",
                "Each box can be lifted by one person.",
              ],
            },
          ],
        },
        {
          h2: "Medicine: the most delicate case",
          blocks: [
            {
              kind: "p",
              text: "The World Health Organization's guidelines for medicine donations ask that donations respond to an expressed need, arrive with at least one year of shelf life, are not returned, opened or samples, and are labeled in a language understood at the destination. A medicine without that information cannot be used safely and becomes hazardous waste at the destination.",
            },
            {
              kind: "p",
              text: "Centers using Araguaney apply those rules at intake: they record the generic name, batch, form, strength and expiry, reject anything with less than 365 days of shelf life and do not accept controlled substances. Each campaign publishes what is urgent and what not to bring for now, so you can check before buying.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "What should I donate after a natural disaster?",
          a: "What the center or organization asked for: usually water, sealed non-perishable food, new hygiene items and, when requested, medicine with a long shelf life. If you do not know what is missing, money to established organizations is the most flexible option.",
        },
        {
          q: "What should be donated in an emergency?",
          a: "Whatever is on an up-to-date needs list. Lists change every day, so check them before buying rather than bringing what you have at home.",
        },
        {
          q: "Can I donate used clothing?",
          a: "In emergencies almost never, because it has to be washed and sorted and it takes transport needed for water and food. It only helps when a shelter asks for something specific, such as new underwear or socks.",
        },
        {
          q: "Is it better to donate money or supplies?",
          a: "Money to experienced organizations is usually more flexible because it buys what is missing close to the area. Supplies help when an organized center asked for them and can ship them.",
        },
        {
          q: "Can I donate leftover medicine?",
          a: "No. Opened, returned or leftover prescription medicine is not accepted, because nobody can tell how it was stored. Medicine is donated only in its sealed original box, with batch and a distant expiry date.",
        },
        {
          q: "What happens to donations nobody asked for?",
          a: "They take up storage and volunteer hours, and many end up thrown away. That is why it is called the second disaster: they get in the way exactly when space is needed for what is urgent.",
        },
      ],
      sources: [
        {
          label: "WHO: Guidelines for medicine donations (2010)",
          url: "https://www.who.int/publications/i/item/9789241501989",
        },
      ],
    },
    pt: {
      title: "O que doar (e o que não doar) em desastres naturais",
      description:
        "O que doar em desastres naturais e o que evitar: por que roupa usada, perecíveis e caixas misturadas atrapalham, e como ajudar sem causar um segundo desastre.",
      shortTitle: "O que doar em desastres naturais",
      cardDesc:
        "Os erros mais comuns ao doar depois de um terremoto, uma enchente ou um furacão, por que eles atrapalham e o que fazer no lugar.",
      intro:
        "Em um desastre natural, o melhor é doar o que alguém pediu: água, alimentos não perecíveis lacrados, itens de higiene novos ou dinheiro para organizações com experiência em emergências. Roupa usada, perecíveis, produtos abertos ou vencidos e caixas misturadas costumam atrapalhar mais do que ajudar, porque ocupam transporte, depósito e horas de voluntários que fazem falta para o que é urgente.",
      sections: [
        {
          h2: "O segundo desastre: quando a ajuda atrapalha",
          blocks: [
            {
              kind: "p",
              text: "Depois de um terremoto, de uma enchente ou de um furacão, a reação natural é esvaziar o armário e a despensa e levar tudo para onde estão arrecadando. Com a melhor das intenções, isso gera montanhas de sacolas sem triagem que alguém precisa abrir, conferir e separar antes de enviar qualquer coisa.",
            },
            {
              kind: "p",
              text: "No setor humanitário isso é chamado de segundo desastre: doações que ninguém pediu e que lotam depósitos, caminhões, aeroportos e alfândegas justamente quando são mais necessários para água, alimentos e medicamentos. Parte vai para o lixo, e descartar isso também custa dinheiro e trabalho na área atingida.",
            },
          ],
        },
        {
          h2: "O que não doar e por quê",
          blocks: [
            {
              kind: "table",
              head: ["Doação", "Por que atrapalha", "O que fazer no lugar"],
              rows: [
                [
                  "Roupa usada",
                  "Precisa ser lavada, conferida e separada por tamanho e estação. Ocupa muito volume e quase nunca é o que falta.",
                  "Doar para um bazar beneficente local e, se um abrigo pedir, levar roupa íntima ou meias novas.",
                ],
                [
                  "Perecíveis e comida pronta",
                  "Estragam antes de chegar e podem fazer mal a quem come. Um envio leva dias ou semanas.",
                  "Levar alimentos secos ou enlatados lacrados com validade longa, ou apoiar cozinhas solidárias que cozinham na região.",
                ],
                [
                  "Produtos abertos, vencidos ou amostras",
                  "Não dá para conferir nem distribuir com segurança. O centro precisa descartar.",
                  "Doar só embalagens originais fechadas, com validade legível e distante.",
                ],
                [
                  "Caixas e sacolas misturadas",
                  "Uma caixa com arroz, sabonete e fraldas precisa ser aberta e separada. No destino ninguém sabe o que contém sem abrir.",
                  "Separar por tipo de produto e identificar cada sacola ou caixa com o conteúdo.",
                ],
                [
                  "Medicamentos sem informação",
                  "Sem caixa, lote ou validade não dá para identificar. Sobras de receita e amostras grátis não são aceitas.",
                  "Doar só o que o centro pediu, na caixa original, com validade longa.",
                ],
                [
                  "Objetos que ninguém pediu",
                  "Móveis, brinquedos usados ou eletrodomésticos ocupam um transporte que não existe e não há quem os receba.",
                  "Perguntar antes. Se ninguém pediu, provavelmente não faz falta.",
                ],
              ],
            },
          ],
        },
        {
          h2: "Pode doar roupa usada?",
          blocks: [
            {
              kind: "p",
              text: "Em uma emergência, quase nunca. A maioria dos centros de coleta não recebe porque não tem como lavar nem separar, e porque enviá-la para outro país ou região custa o mesmo que enviar água ou alimentos, que fazem mais falta. Na área atingida costuma haver roupa disponível bem antes de água potável ou medicamentos.",
            },
            {
              kind: "callout",
              tone: "info",
              title: "A exceção",
              text: "Quando um abrigo ou uma organização pede algo específico, como roupa íntima nova, meias novas, cobertores ou roupa de bebê em certos tamanhos, ajuda sim. A regra é a mesma de todo o resto: alguém pediu, é novo ou está em perfeito estado, e vai separado por tipo e tamanho.",
            },
          ],
        },
        {
          h2: "O que fazer no lugar",
          blocks: [
            {
              kind: "cards",
              items: [
                { icon: "❓", title: "Pergunte antes", desc: "Ligue ou confira as redes do centro ou da organização antes de comprar. O que falta muda todos os dias." },
                { icon: "📊", title: "Veja o que falta", desc: "Procure listas de necessidades atualizadas, não listas genéricas que circulam nas redes há semanas." },
                { icon: "💵", title: "Pense em doar dinheiro", desc: "Para organizações reconhecidas e com experiência em emergências. É a ajuda mais flexível: compra perto da área o que falta e não ocupa transporte." },
                { icon: "📦", title: "Em espécie, por um centro organizado", desc: "Se prefere doar produtos, leve a um centro que registre, confira e embale por tipo, não a um ponto improvisado sem destino claro." },
              ],
            },
            {
              kind: "p",
              text: "Doar dinheiro não é menos generoso do que doar mantimentos. Uma organização que compra na região gasta menos com transporte, apoia o comércio local e consegue exatamente o que falta. Confira se a organização é conhecida e se presta contas do que recebe.",
            },
          ],
        },
        {
          h2: "Como doar em espécie sem atrapalhar",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Confirmei com o centro do que ele precisa hoje e se continua recebendo.",
                "Tudo é novo ou está na embalagem original fechada.",
                "Os alimentos têm validade distante e legível.",
                "Separei por tipo de produto: água com água, arroz com arroz.",
                "Identifiquei cada sacola ou caixa com conteúdo e quantidade.",
                "Não estou levando roupa usada, perecíveis, comida pronta nem medicamentos sem caixa.",
                "Cada caixa pode ser carregada por uma pessoa só.",
              ],
            },
          ],
        },
        {
          h2: "Medicamentos: o caso mais delicado",
          blocks: [
            {
              kind: "p",
              text: "As diretrizes da Organização Mundial da Saúde para doação de medicamentos pedem que a doação responda a uma necessidade expressa, chegue com pelo menos um ano de validade, não seja devolvida, aberta nem amostra, e esteja rotulada em um idioma compreendido no destino. Um medicamento sem esses dados não pode ser usado com segurança e vira resíduo perigoso no destino.",
            },
            {
              kind: "p",
              text: "Os centros que usam o Araguaney aplicam essas regras no recebimento: registram nome genérico, lote, forma, concentração e validade, recusam o que tem menos de 365 dias de validade e não aceitam medicamentos controlados. Cada campanha publica o que é urgente e o que não trazer por enquanto, para você conferir antes de comprar.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "O que doar em desastres naturais?",
          a: "O que o centro ou a organização pediu: normalmente água, alimentos não perecíveis lacrados, itens de higiene novos e, quando pedidos, medicamentos com validade longa. Se você não sabe o que falta, dinheiro para organizações reconhecidas é a opção mais flexível.",
        },
        {
          q: "O que doar em uma emergência?",
          a: "O que está em uma lista de necessidades atualizada. As listas mudam todos os dias, então vale conferir antes de comprar em vez de levar o que se tem em casa.",
        },
        {
          q: "Pode doar roupa usada?",
          a: "Em emergências quase nunca, porque precisa ser lavada e separada e ocupa transporte necessário para água e alimentos. Só ajuda quando um abrigo pede algo específico, como roupa íntima ou meias novas.",
        },
        {
          q: "É melhor doar dinheiro ou mantimentos?",
          a: "Dinheiro para organizações experientes costuma ser mais flexível porque compra perto da área o que falta. Mantimentos ajudam quando um centro organizado pediu e consegue enviá-los.",
        },
        {
          q: "Posso doar remédios que sobraram?",
          a: "Não. Medicamentos abertos, devolvidos ou sobras de receita não são aceitos, porque não dá para saber como foram guardados. Só se doa na caixa original fechada, com lote e validade distante.",
        },
        {
          q: "O que acontece com as doações que ninguém pediu?",
          a: "Ocupam depósito e horas de voluntários, e muitas acabam descartadas. Por isso se fala em segundo desastre: atrapalham justamente quando falta espaço para o que é urgente.",
        },
      ],
      sources: [
        {
          label: "WHO: Guidelines for medicine donations (2010)",
          url: "https://www.who.int/publications/i/item/9789241501989",
        },
      ],
    },
  },
}
