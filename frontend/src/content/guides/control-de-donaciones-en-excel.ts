import type { GuideDefinition } from "./types"

export const controlDeDonacionesEnExcel: GuideDefinition = {
  key: "guias/control-de-donaciones-en-excel",
  audience: "centers",
  cta: { primary: "registrar-centro", secondary: "centro-de-acopio" },
  related: [
    "guias/inventario-de-donaciones-con-codigo-qr",
    "guias/sistema-de-inventario-para-damnificados",
    "guias/como-organizar-un-centro-de-acopio",
  ],
  content: {
    es: {
      title: "Control de donaciones en Excel: formato, columnas y cuándo dejarlo",
      description:
        "Cómo llevar el control de donaciones en Excel: las columnas que importan, las reglas que evitan que la hoja se rompa y las señales de que ya te quedó chica.",
      shortTitle: "Control de donaciones en Excel",
      cardDesc:
        "Un formato de control de donaciones en hoja de cálculo que sí funciona: columnas, reglas de captura y las señales de que llegó la hora de cambiar de herramienta.",
      intro:
        "Para llevar el control de donaciones en Excel necesitas una fila por producto y lote, con fecha, producto, categoría, cantidad, unidad, lote, caducidad, código de caja, estado y destino. La hoja funciona mientras la edite poca gente y haya un solo centro; cuando necesitas etiquetas, manifiestos por envío o sumar varios centros, empieza a costar más de lo que ahorra.",
      sections: [
        {
          h2: "Qué tiene que responder tu control de donaciones",
          blocks: [
            {
              kind: "p",
              text: "Un inventario de donaciones no es una lista de lo que llegó. Es la forma de contestar, en cualquier momento y sin contar cajas a mano, tres preguntas: qué tienes, dónde está y a dónde se fue. Si tu hoja no responde las tres, sirve como bitácora, pero no te va a ayudar a armar un envío ni a decirle a nadie qué falta.",
            },
            {
              kind: "cards",
              items: [
                { icon: "📋", title: "Qué tienes", desc: "Cuánto hay de cada producto, separado por lote y caducidad, no solo por nombre." },
                { icon: "📍", title: "Dónde está", desc: "En qué caja, y si esa caja ya está cerrada, en tarima o todavía abierta." },
                { icon: "🚚", title: "A dónde se fue", desc: "En qué envío salió cada caja y a qué organización se entregó." },
              ],
            },
          ],
        },
        {
          h2: "Las columnas del formato de control de donaciones",
          blocks: [
            {
              kind: "p",
              text: "Estas son las columnas que recomendamos. Ninguna sobra: cada una contesta una pregunta que alguien te va a hacer, ya sea quien recibe la carga, quien la transporta o la persona que coordina el centro.",
            },
            {
              kind: "table",
              head: ["Columna", "Qué va", "Ejemplo"],
              rows: [
                ["Fecha de entrada", "Día en que se recibió, como fecha real", "2026-11-28"],
                ["Donante", "Opcional; vacío si la donación es anónima", "Anónimo"],
                ["Producto", "Nombre específico, con presentación", "Paracetamol 500 mg tabletas"],
                ["Categoría", "De una lista fija", "Medicamento"],
                ["Cantidad", "Solo el número", "200"],
                ["Unidad", "De una lista fija", "Tableta"],
                ["Lote", "Tal como viene en el empaque", "L2345A"],
                ["Caducidad", "Fecha real, no texto", "2028-03-31"],
                ["Código de caja", "El que va en la etiqueta física", "CAJA-0142"],
                ["Estado", "De una lista fija", "En caja"],
                ["Destino", "Envío u organización receptora", "Envío 07"],
              ],
            },
            {
              kind: "callout",
              tone: "info",
              title: "Sobre el donante",
              text: "Déjalo opcional. La mayoría de la gente dona de forma anónima, y una hoja compartida con nombres y teléfonos es un riesgo de privacidad que no necesitas para controlar inventario.",
            },
          ],
        },
        {
          h2: "Reglas para que la hoja siga sirviendo",
          blocks: [
            {
              kind: "p",
              text: "Casi todas las hojas de donaciones se rompen por lo mismo: cada quien captura a su manera y, a las dos semanas, nadie puede sumar nada. Estas reglas cuestan cinco minutos al principio y ahorran días después.",
            },
            {
              kind: "list",
              items: [
                "Una fila por producto y lote. Nunca \"medicinas varias\" ni \"despensa\": si llegaron tres lotes, son tres filas.",
                "Listas desplegables (validación de datos) para categoría, unidad y estado. Así \"Agua\", \"agua \" y \"AGUA\" no se cuentan como tres cosas distintas.",
                "Nunca combines celdas. Una celda combinada rompe filtros, ordenamientos y tablas dinámicas.",
                "Fechas como fechas, en un solo formato. Una caducidad escrita como texto no se puede filtrar.",
                "La cantidad va sola y la unidad en su columna. \"20 cajas de 12\" no se puede sumar; 240 piezas sí.",
                "No borres filas. Si algo se rechaza o sale, cambia el estado: el historial es lo que te deja explicar a dónde se fue cada cosa.",
                "Una sola persona es dueña de la estructura. Los demás capturan, pero nadie agrega columnas por su cuenta.",
              ],
            },
          ],
        },
        {
          h2: "Una hoja por etapa o una columna de estado",
          blocks: [
            {
              kind: "p",
              text: "Hay dos formas de seguir una donación desde que entra hasta que sale. Las dos funcionan si se respetan; lo que no funciona es mezclarlas.",
            },
            {
              kind: "table",
              head: ["Enfoque", "Cómo funciona", "Cuándo conviene"],
              rows: [
                ["Columna de estado", "Una sola tabla; la fila cambia de Recibido a En caja, En tarima, Enviado o Rechazado", "Casi siempre: un filtro te da el inventario disponible"],
                ["Una hoja por etapa", "Recepción, Cajas y Envíos en pestañas separadas, enlazadas por el código de caja", "Cuando cada etapa la lleva un equipo distinto"],
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              text: "Si usas hojas por etapa, mueve las filas, no las copies. Una fila copiada en dos pestañas es inventario contado dos veces.",
            },
          ],
        },
        {
          h2: "Cómo sacar de la hoja lo que te van a pedir",
          blocks: [
            {
              kind: "list",
              items: [
                "Inventario disponible: filtra por estado y usa una tabla dinámica que sume cantidad por categoría y producto.",
                "Caducidades: ordena por fecha y usa formato condicional para resaltar lo que ya no cumple el mínimo que pide quien recibe (para medicamentos, la OMS recomienda que lleguen con al menos un año de vida útil).",
                "Contenido de un envío: filtra por destino y tendrás la base de la lista de empaque. La guía de carga para aduana explica qué más lleva ese documento.",
                "Qué falta: compara lo que tienes con lo que pidió la organización receptora, no con lo que llegó la semana pasada.",
              ],
            },
          ],
        },
        {
          h2: "Señales de que ya es hora de dejar Excel",
          blocks: [
            {
              kind: "p",
              text: "Excel no tiene nada de malo para empezar. El problema es que sigue pareciendo suficiente mucho después de que dejó de serlo. Si te reconoces en varias de estas, la hoja ya te está costando más de lo que te ahorra:",
            },
            {
              kind: "checklist",
              items: [
                "Varias personas capturan al mismo tiempo y se pisan los cambios.",
                "Hay más de un centro y alguien tiene que juntar sus hojas a mano para saber el total.",
                "Necesitas imprimir una etiqueta o un código QR por caja.",
                "Cada envío significa copiar y pegar filas para armar un manifiesto.",
                "Nadie se entera de una caducidad hasta que la caja ya está en la tarima.",
                "No puedes saber quién cambió una cantidad ni cuándo.",
              ],
            },
            {
              kind: "p",
              text: "Para ese punto existe Araguaney: software gratuito y de código abierto que usa las mismas columnas de esta guía, valida caducidades al recibir, imprime la etiqueta con QR de cada caja, arma el manifiesto del envío y suma el inventario de todos los centros.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Cómo llevar el control de donaciones en Excel?",
          a: "Con una fila por producto y lote, columnas fijas (fecha, producto, categoría, cantidad, unidad, lote, caducidad, código de caja, estado y destino) y listas desplegables para que todos capturen igual. Los cambios se registran en el estado, nunca borrando filas.",
        },
        {
          q: "¿Qué columnas debe tener un formato de control de donaciones?",
          a: "Fecha de entrada, donante (opcional), producto, categoría, cantidad, unidad, lote, caducidad, código de caja, estado y destino. Con esas puedes saber qué tienes, dónde está y a dónde se fue.",
        },
        {
          q: "¿Cómo hacer un inventario de donaciones?",
          a: "Registra cada donación al recibirla, empácala en cajas de un solo producto con un código, y actualiza el estado de cada caja hasta que sale en un envío. El inventario disponible es lo que está recibido o en caja y todavía no se envía.",
        },
        {
          q: "¿Es mejor Excel o Google Sheets para controlar donaciones?",
          a: "Una hoja compartida en línea evita tener versiones distintas del mismo archivo y guarda un historial de cambios. Las reglas de esta guía aplican igual en las dos.",
        },
        {
          q: "¿Cuándo dejar de usar Excel para el inventario de donaciones?",
          a: "Cuando varias personas capturan a la vez, hay más de un centro, necesitas etiquetas o QR por caja, o armas manifiestos copiando y pegando. En ese punto un sistema hecho para eso te ahorra errores y horas.",
        },
      ],
      sources: [
        {
          label: "OMS: Guidelines for medicine donations (2010)",
          url: "https://www.who.int/publications/i/item/9789241501989",
        },
      ],
    },
    en: {
      title: "Donation tracking spreadsheet: columns, rules and when to move on",
      description:
        "How to track donations in a spreadsheet: the columns that matter, the rules that keep the sheet from breaking, and the signs that you have outgrown it.",
      shortTitle: "Donation tracking spreadsheet",
      cardDesc:
        "A donation inventory spreadsheet that actually works: columns, data entry rules, and the signs it is time to switch tools.",
      intro:
        "To track donations in a spreadsheet you need one row per product and batch, with date, product, category, quantity, unit, batch, expiry, box code, status and destination. A sheet works while few people edit it and there is a single center; once you need labels, a manifest per shipment or totals across several centers, it starts costing more than it saves.",
      sections: [
        {
          h2: "What your donation tracking has to answer",
          blocks: [
            {
              kind: "p",
              text: "A donation inventory is not a list of what came in. It is how you answer three questions at any moment without counting boxes by hand: what you have, where it is, and where it went. If your sheet does not answer all three, it works as a log, but it will not help you build a shipment or tell anyone what is missing.",
            },
            {
              kind: "cards",
              items: [
                { icon: "📋", title: "What you have", desc: "How much of each product there is, split by batch and expiry date, not just by name." },
                { icon: "📍", title: "Where it is", desc: "Which box it is in, and whether that box is sealed, on a pallet or still open." },
                { icon: "🚚", title: "Where it went", desc: "Which shipment each box left in and which organization received it." },
              ],
            },
          ],
        },
        {
          h2: "The columns of a donation tracking sheet",
          blocks: [
            {
              kind: "p",
              text: "These are the columns we recommend. None is extra: each one answers a question someone will ask you, whether it is the receiving organization, the carrier or the person running the center.",
            },
            {
              kind: "table",
              head: ["Column", "What goes in it", "Example"],
              rows: [
                ["Date received", "Day it came in, as a real date", "2026-11-28"],
                ["Donor", "Optional; blank if the donation is anonymous", "Anonymous"],
                ["Product", "Specific name, with presentation", "Acetaminophen 500 mg tablets"],
                ["Category", "From a fixed list", "Medicine"],
                ["Quantity", "Number only", "200"],
                ["Unit", "From a fixed list", "Tablet"],
                ["Batch", "Exactly as printed on the package", "L2345A"],
                ["Expiry", "A real date, not text", "2028-03-31"],
                ["Box code", "The one on the physical label", "BOX-0142"],
                ["Status", "From a fixed list", "Boxed"],
                ["Destination", "Shipment or receiving organization", "Shipment 07"],
              ],
            },
            {
              kind: "callout",
              tone: "info",
              title: "About the donor",
              text: "Keep it optional. Most people donate anonymously, and a shared sheet full of names and phone numbers is a privacy risk you do not need in order to track inventory.",
            },
          ],
        },
        {
          h2: "Rules that keep the sheet usable",
          blocks: [
            {
              kind: "p",
              text: "Almost every donation sheet breaks for the same reason: everyone enters data their own way and, two weeks later, nobody can add anything up. These rules take five minutes at the start and save days later.",
            },
            {
              kind: "list",
              items: [
                "One row per product and batch. Never \"assorted medicine\" or \"groceries\": if three batches arrived, that is three rows.",
                "Dropdown lists (data validation) for category, unit and status, so \"Water\", \"water \" and \"WATER\" are not counted as three things.",
                "Never merge cells. A merged cell breaks filters, sorting and pivot tables.",
                "Dates as dates, in one format. An expiry typed as text cannot be filtered.",
                "Quantity on its own, unit in its own column. \"20 cases of 12\" cannot be summed; 240 pieces can.",
                "Do not delete rows. If something is rejected or shipped, change its status: the history is what lets you explain where everything went.",
                "One person owns the structure. Everyone else enters data, but nobody adds columns on their own.",
              ],
            },
          ],
        },
        {
          h2: "One sheet per stage, or a status column",
          blocks: [
            {
              kind: "p",
              text: "There are two ways to follow a donation from intake to dispatch. Both work if you stick to them; what does not work is mixing them.",
            },
            {
              kind: "table",
              head: ["Approach", "How it works", "When it fits"],
              rows: [
                ["Status column", "One table; the row moves from Received to Boxed, On pallet, Shipped or Rejected", "Almost always: one filter gives you available stock"],
                ["One sheet per stage", "Intake, Boxes and Shipments in separate tabs, linked by box code", "When a different team runs each stage"],
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              text: "If you use one sheet per stage, move rows, do not copy them. A row copied into two tabs is stock counted twice.",
            },
          ],
        },
        {
          h2: "Getting what people will ask for out of the sheet",
          blocks: [
            {
              kind: "list",
              items: [
                "Available stock: filter by status and use a pivot table that sums quantity by category and product.",
                "Expiry dates: sort by date and use conditional formatting to flag what no longer meets the receiver's minimum (for medicine, WHO recommends at least one year of shelf life on arrival).",
                "Shipment contents: filter by destination and you have the basis of the packing list. The customs cargo guide explains what else that document needs.",
                "What is missing: compare what you have against what the receiving organization asked for, not against what arrived last week.",
              ],
            },
          ],
        },
        {
          h2: "Signs it is time to leave the spreadsheet",
          blocks: [
            {
              kind: "p",
              text: "There is nothing wrong with a spreadsheet to get started. The problem is that it keeps looking good enough long after it stopped being so. If several of these sound familiar, the sheet is already costing you more than it saves:",
            },
            {
              kind: "checklist",
              items: [
                "Several people enter data at the same time and overwrite each other.",
                "There is more than one center and someone merges their sheets by hand to get a total.",
                "You need to print a label or QR code for every box.",
                "Every shipment means copying and pasting rows to build a manifest.",
                "Nobody notices an expiry date until the box is already on the pallet.",
                "You cannot tell who changed a quantity or when.",
              ],
            },
            {
              kind: "p",
              text: "That is the point Araguaney was built for: free, open-source software that uses the same columns as this guide, checks expiry dates at intake, prints a QR label for each box, builds the shipment manifest and adds up stock across every center.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "How do I track donations in Excel?",
          a: "Use one row per product and batch, fixed columns (date, product, category, quantity, unit, batch, expiry, box code, status and destination) and dropdown lists so everyone enters data the same way. Record changes in the status column, never by deleting rows.",
        },
        {
          q: "What columns should a donation tracking spreadsheet have?",
          a: "Date received, donor (optional), product, category, quantity, unit, batch, expiry, box code, status and destination. With those you know what you have, where it is and where it went.",
        },
        {
          q: "How do I build a donation inventory?",
          a: "Record each donation when it arrives, pack it into single-product boxes with a code, and update each box's status until it leaves in a shipment. Available stock is whatever is received or boxed and not yet shipped.",
        },
        {
          q: "Is Excel or Google Sheets better for tracking donations?",
          a: "A shared online sheet avoids having different versions of the same file and keeps a change history. The rules in this guide apply equally to both.",
        },
        {
          q: "When should I stop using a spreadsheet for donation inventory?",
          a: "When several people enter data at once, there is more than one center, you need labels or QR codes per box, or you build manifests by copying and pasting. At that point a system built for the job saves you errors and hours.",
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
      title: "Controle de doações em planilha: colunas, regras e quando trocar",
      description:
        "Como fazer o controle de doações em planilha: as colunas que importam, as regras que evitam que ela vire bagunça e os sinais de que ela já não dá conta.",
      shortTitle: "Controle de doações em planilha",
      cardDesc:
        "Uma planilha de controle de estoque de doações que funciona de verdade: colunas, regras de preenchimento e os sinais de que é hora de mudar de ferramenta.",
      intro:
        "Para controlar doações em planilha (Excel ou Google Planilhas) você precisa de uma linha por produto e lote, com data, produto, categoria, quantidade, unidade, lote, validade, código da caixa, status e destino. A planilha funciona enquanto pouca gente mexe nela e existe um só centro; quando aparecem etiquetas, manifesto por envio ou a soma de vários centros, ela passa a custar mais do que economiza.",
      sections: [
        {
          h2: "O que o seu controle de doações precisa responder",
          blocks: [
            {
              kind: "p",
              text: "Um estoque de doações não é uma lista do que chegou. É o jeito de responder, a qualquer momento e sem contar caixas na mão, três perguntas: o que você tem, onde está e para onde foi. Se a planilha não responde às três, ela serve como registro, mas não vai ajudar a montar um envio nem a dizer a ninguém o que está faltando.",
            },
            {
              kind: "cards",
              items: [
                { icon: "📋", title: "O que você tem", desc: "Quanto há de cada produto, separado por lote e validade, não só pelo nome." },
                { icon: "📍", title: "Onde está", desc: "Em qual caixa, e se essa caixa já está fechada, no palete ou ainda aberta." },
                { icon: "🚚", title: "Para onde foi", desc: "Em qual envio cada caixa saiu e qual organização a recebeu." },
              ],
            },
          ],
        },
        {
          h2: "As colunas da planilha de controle de doações",
          blocks: [
            {
              kind: "p",
              text: "Estas são as colunas que recomendamos. Nenhuma sobra: cada uma responde a uma pergunta que alguém vai fazer, seja a organização que recebe a carga, a transportadora ou quem coordena o centro.",
            },
            {
              kind: "table",
              head: ["Coluna", "O que vai nela", "Exemplo"],
              rows: [
                ["Data de entrada", "Dia em que foi recebida, como data de verdade", "2026-11-28"],
                ["Doador", "Opcional; em branco se a doação for anônima", "Anônimo"],
                ["Produto", "Nome específico, com apresentação", "Paracetamol 500 mg comprimidos"],
                ["Categoria", "De uma lista fixa", "Medicamento"],
                ["Quantidade", "Só o número", "200"],
                ["Unidade", "De uma lista fixa", "Comprimido"],
                ["Lote", "Do jeito que vem na embalagem", "L2345A"],
                ["Validade", "Data de verdade, não texto", "2028-03-31"],
                ["Código da caixa", "O mesmo da etiqueta física", "CAIXA-0142"],
                ["Status", "De uma lista fixa", "Na caixa"],
                ["Destino", "Envio ou organização que recebe", "Envio 07"],
              ],
            },
            {
              kind: "callout",
              tone: "info",
              title: "Sobre o doador",
              text: "Deixe opcional. A maioria das pessoas doa de forma anônima, e uma planilha compartilhada cheia de nomes e telefones é um risco de privacidade de que você não precisa para controlar estoque.",
            },
          ],
        },
        {
          h2: "Regras para a planilha continuar útil",
          blocks: [
            {
              kind: "p",
              text: "Quase toda planilha de doações quebra pelo mesmo motivo: cada um preenche do seu jeito e, duas semanas depois, ninguém consegue somar nada. Estas regras levam cinco minutos no começo e poupam dias depois.",
            },
            {
              kind: "list",
              items: [
                "Uma linha por produto e lote. Nunca \"remédios diversos\" ou \"cesta básica\": se chegaram três lotes, são três linhas.",
                "Listas suspensas (validação de dados) para categoria, unidade e status. Assim \"Água\", \"água \" e \"ÁGUA\" não viram três coisas diferentes.",
                "Nunca mescle células. Uma célula mesclada quebra filtros, ordenação e tabelas dinâmicas.",
                "Datas como datas, em um só formato. Uma validade digitada como texto não pode ser filtrada.",
                "A quantidade vai sozinha e a unidade na sua coluna. \"20 fardos de 12\" não dá para somar; 240 unidades, sim.",
                "Não apague linhas. Se algo foi recusado ou saiu, mude o status: o histórico é o que permite explicar para onde foi cada coisa.",
                "Uma pessoa só cuida da estrutura. Os outros preenchem, mas ninguém cria colunas por conta própria.",
              ],
            },
          ],
        },
        {
          h2: "Uma aba por etapa ou uma coluna de status",
          blocks: [
            {
              kind: "p",
              text: "Há dois jeitos de acompanhar uma doação da entrada até a saída. Os dois funcionam se forem seguidos à risca; o que não funciona é misturá-los.",
            },
            {
              kind: "table",
              head: ["Abordagem", "Como funciona", "Quando vale a pena"],
              rows: [
                ["Coluna de status", "Uma só tabela; a linha passa de Recebido para Na caixa, No palete, Enviado ou Recusado", "Quase sempre: um filtro mostra o estoque disponível"],
                ["Uma aba por etapa", "Recebimento, Caixas e Envios em abas separadas, ligadas pelo código da caixa", "Quando cada etapa fica com uma equipe diferente"],
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              text: "Se usar uma aba por etapa, mova as linhas, não copie. Uma linha copiada em duas abas é estoque contado duas vezes.",
            },
          ],
        },
        {
          h2: "Como tirar da planilha o que vão pedir para você",
          blocks: [
            {
              kind: "list",
              items: [
                "Estoque disponível: filtre por status e use uma tabela dinâmica que some a quantidade por categoria e produto.",
                "Validades: ordene por data e use formatação condicional para destacar o que já não atende ao mínimo de quem recebe (para medicamentos, a OMS recomenda que cheguem com pelo menos um ano de validade).",
                "Conteúdo de um envio: filtre por destino e você terá a base da lista de embalagem. O guia de carga para a alfândega explica o que mais esse documento leva.",
                "O que está faltando: compare o que você tem com o que a organização de destino pediu, não com o que chegou na semana passada.",
              ],
            },
          ],
        },
        {
          h2: "Sinais de que é hora de largar a planilha",
          blocks: [
            {
              kind: "p",
              text: "Não há nada de errado em começar com planilha. O problema é que ela continua parecendo suficiente muito depois de deixar de ser. Se você se reconhece em vários destes pontos, a planilha já custa mais do que economiza:",
            },
            {
              kind: "checklist",
              items: [
                "Várias pessoas preenchem ao mesmo tempo e uma apaga a alteração da outra.",
                "Há mais de um centro e alguém junta as planilhas na mão para saber o total.",
                "Você precisa imprimir uma etiqueta ou um QR code por caixa.",
                "Cada envio significa copiar e colar linhas para montar um manifesto.",
                "Ninguém percebe uma validade até a caixa já estar no palete.",
                "Não dá para saber quem mudou uma quantidade nem quando.",
              ],
            },
            {
              kind: "p",
              text: "É para esse momento que existe o Araguaney: um software gratuito e de código aberto que usa as mesmas colunas deste guia, confere a validade no recebimento, imprime a etiqueta com QR de cada caixa, monta o manifesto do envio e soma o estoque de todos os centros.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "Como fazer o controle de doações em planilha?",
          a: "Com uma linha por produto e lote, colunas fixas (data, produto, categoria, quantidade, unidade, lote, validade, código da caixa, status e destino) e listas suspensas para que todos preencham do mesmo jeito. As mudanças ficam no status, nunca apagando linhas.",
        },
        {
          q: "Quais colunas uma planilha de controle de doações deve ter?",
          a: "Data de entrada, doador (opcional), produto, categoria, quantidade, unidade, lote, validade, código da caixa, status e destino. Com elas você sabe o que tem, onde está e para onde foi.",
        },
        {
          q: "Como montar um controle de estoque de doações?",
          a: "Registre cada doação ao recebê-la, embale em caixas de um só produto com um código e atualize o status de cada caixa até ela sair em um envio. O estoque disponível é o que foi recebido ou embalado e ainda não foi enviado.",
        },
        {
          q: "Excel ou Google Planilhas: qual é melhor para controlar doações?",
          a: "Uma planilha compartilhada on-line evita versões diferentes do mesmo arquivo e guarda o histórico de alterações. As regras deste guia valem igual para as duas.",
        },
        {
          q: "Quando parar de usar planilha para o estoque de doações?",
          a: "Quando várias pessoas preenchem ao mesmo tempo, há mais de um centro, você precisa de etiquetas ou QR code por caixa ou monta manifestos copiando e colando. Nesse ponto, um sistema feito para isso poupa erros e horas.",
        },
      ],
      sources: [
        {
          label: "OMS: Guidelines for medicine donations (2010)",
          url: "https://www.who.int/publications/i/item/9789241501989",
        },
      ],
    },
  },
}
