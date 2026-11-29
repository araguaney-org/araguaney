import type { GuideDefinition } from "./types"

export const requisitosParaAbrirUnCentroDeAcopio: GuideDefinition = {
  key: "guias/requisitos-para-abrir-un-centro-de-acopio",
  audience: "centers",
  cta: { primary: "registrar-centro", secondary: "necesidades" },
  related: [
    "guias/como-organizar-un-centro-de-acopio",
    "guias/como-registrar-voluntarios-en-un-centro-de-acopio",
    "guias/como-preparar-carga-humanitaria-para-aduana",
  ],
  content: {
    es: {
      title: "Requisitos para abrir un centro de acopio: lista antes de empezar",
      description:
        "Requisitos para abrir un centro de acopio: quién recibe en destino, espacio, equipo, reglas de aceptación, registro, material y plan de cierre antes de abrir.",
      shortTitle: "Requisitos para abrir un centro de acopio",
      cardDesc:
        "Lo que necesitas resolver antes de abrir la puerta: contraparte en destino, espacio, equipo, reglas, registro, material y cómo vas a cerrar.",
      intro:
        "Para abrir un centro de acopio necesitas, antes que nada, una organización que reciba la carga en destino; después, un espacio techado y seco con acceso para carga, un equipo con roles claros, reglas de qué aceptas, un registro de entradas desde el primer día y un plan de cierre. Los permisos varían por país y municipio, así que consulta con protección civil o la autoridad local antes de abrir.",
      sections: [
        {
          h2: "Lo primero: quién recibe la carga en destino",
          blocks: [
            {
              kind: "p",
              text: "Un centro de acopio sin destino es una bodega que se llena. Antes de pedir donaciones, confirma con quién vas a trabajar del otro lado: un albergue, una organización local, una red de parroquias o una autoridad que reciba, distribuya y te diga qué necesita. Esa contraparte define qué aceptas, cómo empacas y qué documentos acompañan cada envío.",
            },
            {
              kind: "list",
              items: [
                "Nombre de la organización receptora y una persona de contacto que responda.",
                "Qué necesita y en qué cantidades, con una forma de actualizarlo.",
                "Cómo llega la carga: quién la transporta y quién paga ese transporte.",
                "Qué documentos pide para recibir: lista de contenido, manifiesto, cartas.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              title: "Permisos y requisitos legales",
              text: "Los requisitos legales para operar un centro de acopio cambian según el país, el estado y el municipio. Consulta con protección civil o con la autoridad local antes de abrir, y con un agente aduanal o despachante si vas a enviar carga a otro país. Esta guía cubre solo los requisitos prácticos.",
            },
          ],
        },
        {
          h2: "Espacio: techado, seco y con acceso para carga",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Techo firme y piso seco: el cartón mojado se deshace y arruina lo que contiene.",
                "Acceso para que un camión o camioneta se acerque a cargar y descargar.",
                "Zonas separadas para recibir, clasificar, empacar y guardar lo listo para enviar.",
                "Un área aparte para lo rechazado, para que no se mezcle con lo aceptado.",
                "Lejos del sol directo y del calor, sobre todo para alimentos y medicamentos.",
                "Baños, agua y una mesa para quienes trabajan turnos largos.",
                "Un lugar donde se pueda cerrar con llave por la noche.",
              ],
            },
          ],
        },
        {
          h2: "Equipo y roles",
          blocks: [
            {
              kind: "p",
              text: "No hace falta mucha gente, pero sí que cada quien sepa qué le toca. Un centro donde todos hacen de todo pierde el registro el segundo día.",
            },
            {
              kind: "table",
              head: ["Rol", "Qué hace"],
              rows: [
                ["Coordinación", "Decide qué se acepta, habla con la contraparte en destino y responde por el centro."],
                ["Recepción", "Recibe a quien dona, revisa caducidad y empaque, y registra cada entrada."],
                ["Clasificación y empaque", "Separa por tipo de producto y arma cajas de un solo producto con su etiqueta."],
                ["Almacén y despacho", "Ordena las cajas, arma tarimas y prepara el envío con su lista de contenido."],
                ["Comunicación", "Publica qué falta y qué sobra, y contesta preguntas de donantes y voluntarios."],
              ],
            },
          ],
        },
        {
          h2: "Reglas de qué aceptas",
          blocks: [
            {
              kind: "p",
              text: "Escríbelas antes de abrir y ponlas a la vista en la entrada. Una regla clara ahorra discusiones en la recepción y evita que la bodega se llene de lo que no se puede enviar.",
            },
            {
              kind: "list",
              items: [
                "Solo lo que pide la contraparte en destino.",
                "Productos nuevos o en su empaque original cerrado.",
                "Alimentos con caducidad lejana; fija un mínimo de días y aplícalo igual a todos.",
                "Medicamentos, si los aceptas, con al menos un año de vida útil, en su caja, con lote y nombre genérico, como piden las guías de la OMS. Nada de medicamentos controlados.",
                "Sin ropa usada, perecederos ni comida preparada, salvo que el destino pida algo concreto.",
              ],
            },
          ],
        },
        {
          h2: "Registro y material desde el primer día",
          blocks: [
            {
              kind: "p",
              text: "El registro es lo que se deja para después y lo que más cuesta reconstruir. Desde la primera donación, anota qué entró, cuánto, de qué lote y con qué caducidad, y en qué caja quedó. Sin eso no hay manifiesto, y sin manifiesto la carga se atora. Puede ser una hoja de cálculo bien diseñada o una herramienta como Araguaney, que es gratuita y lleva el registro por caja con etiqueta QR.",
            },
            {
              kind: "checklist",
              items: [
                "Cajas de cartón firmes de pocos tamaños, para que se apilen bien.",
                "Cinta canela, plumones y etiquetas, o una impresora para etiquetas.",
                "Una báscula para pesar cajas y tarimas.",
                "Tarimas y playo o película para emplayar.",
                "Guantes y un carrito o diablito para mover peso.",
                "Un teléfono o computadora para el registro, con un respaldo.",
              ],
            },
          ],
        },
        {
          h2: "Comunicar necesidades y planear el cierre",
          blocks: [
            {
              kind: "p",
              text: "Publica qué falta y también qué ya no recibes. Si solo pides, la gente trae de todo; si avisas que ya sobra el agua, deja de llegar. Actualiza la lista con fecha, para que nadie compre con una lista vieja.",
            },
            {
              kind: "p",
              text: "Decide desde el inicio cómo vas a cerrar: hasta qué fecha recibes, qué pasa con lo que quede y a quién se lo entregas. Un centro que cierra sin plan deja bodegas llenas de donaciones que nadie despacha. Avisa el cierre con anticipación y entrega el inventario restante a una organización que lo pueda usar.",
            },
          ],
        },
        {
          h2: "Lista de verificación antes de abrir",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Tengo una organización receptora en destino y un contacto que responde.",
                "Consulté con protección civil o la autoridad local qué se necesita para operar.",
                "El espacio es techado, seco, con acceso para carga y se puede cerrar.",
                "Cada rol tiene una persona responsable.",
                "Las reglas de qué acepto están escritas y a la vista.",
                "El registro de entradas está listo antes de la primera donación.",
                "Tengo cajas, etiquetas, báscula y tarimas.",
                "Hay un canal para publicar qué falta y qué sobra.",
                "Sé hasta cuándo recibo y qué pasará con lo que quede.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué requisitos hay para abrir un centro de acopio?",
          a: "Una organización que reciba la carga en destino, un espacio techado y seco con acceso para carga, un equipo con roles, reglas de qué aceptas, un registro desde el primer día y un plan de cierre. Los requisitos legales varían por país: consulta con protección civil o la autoridad local.",
        },
        {
          q: "¿Qué se necesita para un centro de acopio?",
          a: "Además del espacio y el equipo, material básico: cajas firmes, etiquetas, cinta, una báscula, tarimas y una forma de registrar cada entrada.",
        },
        {
          q: "¿Cómo abrir un centro de acopio?",
          a: "Empieza por confirmar quién recibirá la carga en destino. Después consigue el espacio, define roles y reglas de aceptación, prepara el registro y publica qué necesitas. Para operar el día a día, sigue la guía de cómo organizar un centro de acopio.",
        },
        {
          q: "¿Cómo hacer un centro de acopio en mi escuela o colonia?",
          a: "Igual que cualquier otro: un salón o espacio techado con acceso para carga, un grupo pequeño con roles claros y una organización de confianza que reciba en destino. Avisa a la autoridad local y a protección civil.",
        },
        {
          q: "¿Necesito permiso para abrir un centro de acopio?",
          a: "Depende del país y del municipio. Consulta con protección civil o con la autoridad local antes de abrir, y con un agente aduanal si vas a enviar carga a otro país.",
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
      title: "Requirements to open a collection center: checklist before you start",
      description:
        "Requirements to open a donation collection center: a receiving partner, space, team, acceptance rules, records, supplies and a closing plan before you open.",
      shortTitle: "Requirements to open a collection center",
      cardDesc:
        "What to settle before opening the door: receiving partner, space, team, rules, records, supplies and how you will close.",
      intro:
        "To open a collection center you first need an organization that will receive the cargo at the destination; then a covered, dry space with loading access, a team with clear roles, rules on what you accept, intake records from day one and a closing plan. Permits vary by country and municipality, so check with civil protection or the local authority before opening.",
      sections: [
        {
          h2: "First: who receives the cargo at the destination",
          blocks: [
            {
              kind: "p",
              text: "A collection center with no destination is a warehouse that fills up. Before asking for donations, confirm who you will work with on the other end: a shelter, a local organization, a network of parishes or an authority that receives, distributes and tells you what it needs. That partner defines what you accept, how you pack and which documents travel with each shipment.",
            },
            {
              kind: "list",
              items: [
                "Name of the receiving organization and a contact person who answers.",
                "What it needs and in what quantities, with a way to update it.",
                "How cargo gets there: who transports it and who pays for transport.",
                "Which documents it requires to receive: content list, manifest, letters.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              title: "Permits and legal requirements",
              text: "Legal requirements for running a collection center change by country, state and municipality. Check with civil protection or the local authority before opening, and with a customs broker if you will ship cargo abroad. This guide covers practical requirements only.",
            },
          ],
        },
        {
          h2: "Space: covered, dry and with loading access",
          blocks: [
            {
              kind: "checklist",
              items: [
                "A solid roof and dry floor: wet cardboard falls apart and ruins what is inside.",
                "Access for a truck or van to pull up for loading and unloading.",
                "Separate areas to receive, sort, pack and store what is ready to ship.",
                "A separate area for rejected items, so they do not mix with accepted ones.",
                "Away from direct sun and heat, especially for food and medicine.",
                "Restrooms, water and a table for people working long shifts.",
                "A place that can be locked at night.",
              ],
            },
          ],
        },
        {
          h2: "Team and roles",
          blocks: [
            {
              kind: "p",
              text: "You do not need many people, but everyone needs to know their job. A center where everyone does everything loses its records by the second day.",
            },
            {
              kind: "table",
              head: ["Role", "What it does"],
              rows: [
                ["Coordination", "Decides what is accepted, talks to the receiving partner and answers for the center."],
                ["Intake", "Greets donors, checks expiry and packaging, and records every entry."],
                ["Sorting and packing", "Separates by product type and builds single-product boxes with a label."],
                ["Storage and dispatch", "Organizes boxes, builds pallets and prepares the shipment with its content list."],
                ["Communication", "Publishes what is missing and what is in surplus, and answers donors and volunteers."],
              ],
            },
          ],
        },
        {
          h2: "Rules on what you accept",
          blocks: [
            {
              kind: "p",
              text: "Write them before opening and post them at the entrance. A clear rule saves arguments at intake and keeps the warehouse from filling with things that cannot be shipped.",
            },
            {
              kind: "list",
              items: [
                "Only what the receiving partner asks for.",
                "New products or items in sealed original packaging.",
                "Food with a distant expiry date; set a minimum number of days and apply it to everyone.",
                "Medicine, if you accept it, with at least one year of shelf life, in its box, with batch and generic name, as the WHO guidelines ask. No controlled substances.",
                "No used clothing, perishables or cooked food, unless the destination asks for something specific.",
              ],
            },
          ],
        },
        {
          h2: "Records and supplies from day one",
          blocks: [
            {
              kind: "p",
              text: "Records are what gets left for later and what is hardest to rebuild. From the first donation, write down what came in, how much, which batch and expiry date, and which box it went into. Without that there is no manifest, and without a manifest cargo gets stuck. It can be a well-designed spreadsheet or a tool like Araguaney, which is free and keeps records box by box with a QR label.",
            },
            {
              kind: "checklist",
              items: [
                "Sturdy cardboard boxes in a few sizes, so they stack well.",
                "Packing tape, markers and labels, or a label printer.",
                "A scale to weigh boxes and pallets.",
                "Pallets and stretch wrap.",
                "Gloves and a hand truck to move weight.",
                "A phone or computer for records, with a backup.",
              ],
            },
          ],
        },
        {
          h2: "Communicating needs and planning the closure",
          blocks: [
            {
              kind: "p",
              text: "Publish what is missing and also what you no longer accept. If you only ask, people bring everything; if you say you have enough water, it stops arriving. Date every update so nobody shops with an old list.",
            },
            {
              kind: "p",
              text: "Decide from the start how you will close: until when you receive, what happens to what is left and who it goes to. A center that closes without a plan leaves warehouses full of donations nobody ships. Announce the closure in advance and hand the remaining inventory to an organization that can use it.",
            },
          ],
        },
        {
          h2: "Checklist before opening",
          blocks: [
            {
              kind: "checklist",
              items: [
                "I have a receiving organization at the destination and a contact who answers.",
                "I checked with civil protection or the local authority what is needed to operate.",
                "The space is covered, dry, has loading access and can be locked.",
                "Every role has a responsible person.",
                "The acceptance rules are written and posted.",
                "Intake records are ready before the first donation.",
                "I have boxes, labels, a scale and pallets.",
                "There is a channel to publish what is missing and what is in surplus.",
                "I know until when I will receive and what will happen to what is left.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "What are the requirements to open a collection center?",
          a: "An organization to receive cargo at the destination, a covered and dry space with loading access, a team with roles, acceptance rules, records from day one and a closing plan. Legal requirements vary by country: check with civil protection or the local authority.",
        },
        {
          q: "What do you need for a donation collection center?",
          a: "Besides space and a team, basic supplies: sturdy boxes, labels, tape, a scale, pallets and a way to record every entry.",
        },
        {
          q: "How do you open a collection center?",
          a: "Start by confirming who will receive the cargo at the destination. Then secure the space, define roles and acceptance rules, set up records and publish what you need. For day-to-day operations, follow the guide on how to organize a collection center.",
        },
        {
          q: "How do I set up a donation drive at my school or neighborhood?",
          a: "Like any other center: a covered room or space with loading access, a small group with clear roles and a trusted organization receiving at the destination. Let the local authority and civil protection know.",
        },
        {
          q: "Do I need a permit to open a collection center?",
          a: "It depends on the country and municipality. Check with civil protection or the local authority before opening, and with a customs broker if you will ship cargo abroad.",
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
      title: "Como abrir um centro de coleta: requisitos antes de começar",
      description:
        "Como abrir um centro de coleta de doações: quem recebe no destino, espaço, equipe, regras de aceite, registro, materiais e um plano de encerramento.",
      shortTitle: "Como abrir um centro de coleta",
      cardDesc:
        "O que resolver antes de abrir a porta: parceiro no destino, espaço, equipe, regras, registro, materiais e como encerrar.",
      intro:
        "Para abrir um centro de coleta você precisa, antes de tudo, de uma organização que receba a carga no destino; depois, de um espaço coberto e seco com acesso para carga, uma equipe com funções claras, regras do que aceita, registro de entradas desde o primeiro dia e um plano de encerramento. As exigências legais variam por país e município, então consulte a Defesa Civil ou a prefeitura antes de abrir.",
      sections: [
        {
          h2: "Primeiro: quem recebe a carga no destino",
          blocks: [
            {
              kind: "p",
              text: "Um centro de coleta sem destino é um depósito que enche. Antes de pedir doações, confirme com quem você vai trabalhar do outro lado: um abrigo, uma organização local, uma rede de paróquias ou um órgão público que receba, distribua e diga do que precisa. Esse parceiro define o que você aceita, como embala e quais documentos acompanham cada envio.",
            },
            {
              kind: "list",
              items: [
                "Nome da organização que recebe e uma pessoa de contato que responda.",
                "Do que precisa e em que quantidades, com uma forma de atualizar.",
                "Como a carga chega: quem transporta e quem paga o transporte.",
                "Quais documentos exige para receber: lista de conteúdo, manifesto, cartas.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              title: "Licenças e exigências legais",
              text: "As exigências legais para operar um centro de coleta mudam conforme o país, o estado e o município. Consulte a Defesa Civil ou a prefeitura antes de abrir, e um despachante aduaneiro se for enviar carga para outro país. Este guia trata só dos requisitos práticos.",
            },
          ],
        },
        {
          h2: "Espaço: coberto, seco e com acesso para carga",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Telhado firme e piso seco: papelão molhado se desfaz e estraga o que está dentro.",
                "Acesso para um caminhão ou van encostar para carregar e descarregar.",
                "Áreas separadas para receber, triar, embalar e guardar o que está pronto para envio.",
                "Uma área à parte para o que foi recusado, para não misturar com o aceito.",
                "Longe do sol direto e do calor, principalmente para alimentos e medicamentos.",
                "Banheiro, água e uma mesa para quem trabalha em turnos longos.",
                "Um lugar que possa ser trancado à noite.",
              ],
            },
          ],
        },
        {
          h2: "Equipe e funções",
          blocks: [
            {
              kind: "p",
              text: "Não é preciso muita gente, mas cada um precisa saber o que lhe cabe. Um centro onde todos fazem de tudo perde o controle do registro no segundo dia.",
            },
            {
              kind: "table",
              head: ["Função", "O que faz"],
              rows: [
                ["Coordenação", "Decide o que é aceito, fala com o parceiro no destino e responde pelo centro."],
                ["Recebimento", "Atende quem doa, confere validade e embalagem e registra cada entrada."],
                ["Triagem e embalagem", "Separa por tipo de produto e monta caixas de um só produto com etiqueta."],
                ["Estoque e expedição", "Organiza as caixas, monta paletes e prepara o envio com a lista de conteúdo."],
                ["Comunicação", "Divulga o que falta e o que sobra e responde doadores e voluntários."],
              ],
            },
          ],
        },
        {
          h2: "Regras do que você aceita",
          blocks: [
            {
              kind: "p",
              text: "Escreva as regras antes de abrir e deixe-as visíveis na entrada. Uma regra clara evita discussão no recebimento e impede que o depósito se encha do que não pode ser enviado.",
            },
            {
              kind: "list",
              items: [
                "Só o que o parceiro no destino pede.",
                "Produtos novos ou na embalagem original fechada.",
                "Alimentos com validade distante; defina um mínimo de dias e aplique a todos igualmente.",
                "Medicamentos, se aceitar, com pelo menos um ano de validade, na caixa, com lote e nome genérico, como pedem as diretrizes da OMS. Nada de medicamentos controlados.",
                "Sem roupa usada, perecíveis nem comida pronta, a menos que o destino peça algo específico.",
              ],
            },
          ],
        },
        {
          h2: "Registro e materiais desde o primeiro dia",
          blocks: [
            {
              kind: "p",
              text: "O registro é o que fica para depois e o que mais custa reconstruir. Desde a primeira doação, anote o que entrou, quanto, de qual lote e com qual validade, e em qual caixa ficou. Sem isso não há manifesto, e sem manifesto a carga fica parada. Pode ser uma planilha bem montada ou uma ferramenta como o Araguaney, que é gratuita e registra o estoque caixa por caixa com etiqueta QR.",
            },
            {
              kind: "checklist",
              items: [
                "Caixas de papelão firmes em poucos tamanhos, para empilhar bem.",
                "Fita adesiva, canetões e etiquetas, ou uma impressora de etiquetas.",
                "Uma balança para pesar caixas e paletes.",
                "Paletes e filme stretch.",
                "Luvas e um carrinho de carga para mover peso.",
                "Um celular ou computador para o registro, com cópia de segurança.",
              ],
            },
          ],
        },
        {
          h2: "Divulgar necessidades e planejar o encerramento",
          blocks: [
            {
              kind: "p",
              text: "Divulgue o que falta e também o que você não recebe mais. Se você só pede, as pessoas trazem de tudo; se avisa que a água já sobra, ela para de chegar. Coloque data em cada atualização, para ninguém comprar com uma lista velha.",
            },
            {
              kind: "p",
              text: "Decida desde o início como vai encerrar: até quando recebe, o que acontece com o que sobrar e para quem vai. Um centro que fecha sem plano deixa depósitos cheios de doações que ninguém despacha. Avise o encerramento com antecedência e entregue o estoque restante a uma organização que possa usá-lo.",
            },
          ],
        },
        {
          h2: "Lista de verificação antes de abrir",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Tenho uma organização que recebe no destino e um contato que responde.",
                "Consultei a Defesa Civil ou a prefeitura sobre o que é preciso para operar.",
                "O espaço é coberto, seco, tem acesso para carga e pode ser trancado.",
                "Cada função tem uma pessoa responsável.",
                "As regras do que aceito estão escritas e visíveis.",
                "O registro de entradas está pronto antes da primeira doação.",
                "Tenho caixas, etiquetas, balança e paletes.",
                "Há um canal para divulgar o que falta e o que sobra.",
                "Sei até quando vou receber e o que acontecerá com o que sobrar.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "Quais os requisitos para abrir um centro de coleta?",
          a: "Uma organização que receba a carga no destino, um espaço coberto e seco com acesso para carga, uma equipe com funções, regras de aceite, registro desde o primeiro dia e um plano de encerramento. As exigências legais variam por país: consulte a Defesa Civil ou a prefeitura.",
        },
        {
          q: "O que é preciso para montar um ponto de arrecadação?",
          a: "Além do espaço e da equipe, materiais básicos: caixas firmes, etiquetas, fita, uma balança, paletes e uma forma de registrar cada entrada.",
        },
        {
          q: "Como abrir um centro de coleta de doações?",
          a: "Comece confirmando quem vai receber a carga no destino. Depois garanta o espaço, defina funções e regras de aceite, prepare o registro e divulgue do que precisa. Para a operação do dia a dia, siga o guia de como organizar um centro de coleta.",
        },
        {
          q: "Como fazer uma arrecadação na escola ou no bairro?",
          a: "Como qualquer outro centro: uma sala ou espaço coberto com acesso para carga, um grupo pequeno com funções claras e uma organização de confiança que receba no destino. Avise a prefeitura e a Defesa Civil.",
        },
        {
          q: "Preciso de licença para abrir um centro de coleta?",
          a: "Depende do país e do município. Consulte a Defesa Civil ou a prefeitura antes de abrir, e um despachante aduaneiro se for enviar carga para outro país.",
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
