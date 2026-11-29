import type { GuideDefinition } from "./types"

export const voluntarioEnUnCentroDeAcopio: GuideDefinition = {
  key: "guias/voluntario-en-un-centro-de-acopio",
  audience: "donors",
  cta: { primary: "centro-de-acopio", secondary: "necesidades" },
  related: [
    "guias/que-es-un-centro-de-acopio",
    "guias/como-ayudar-despues-de-un-desastre",
    "guias/que-llevar-a-un-centro-de-acopio",
  ],
  content: {
    es: {
      title: "Cómo ser voluntario en un centro de acopio: tareas, qué llevar y cómo cuidarte",
      description:
        "Cómo ser voluntario en un centro de acopio: cómo encontrar uno, qué tareas hay, qué llevar, cómo cuidarte al cargar y cómo sostener tus turnos sin quemarte.",
      shortTitle: "Voluntario en un centro de acopio",
      cardDesc:
        "Para quien quiere ayudar con sus manos: cómo encontrar un centro, qué tareas hay, qué llevar, seguridad básica y cómo no quemarte en las primeras semanas.",
      intro:
        "Para ser voluntario en un centro de acopio basta con encontrar uno que esté pidiendo gente, registrarte con la persona que coordina y presentarte en el turno que te asignen, con zapato cerrado y guantes. No necesitas experiencia: las tareas (recibir, clasificar, empacar, etiquetar, cargar y capturar datos) se aprenden en el momento, y lo que más se valora es que llegues cuando dijiste y sigas las reglas del centro.",
      sections: [
        {
          h2: "Cómo encontrar un centro de acopio que necesite voluntarios",
          blocks: [
            {
              kind: "p",
              text: "Después de un desastre aparecen muchos centros en pocos días, y no todos necesitan gente al mismo tiempo. Antes de ir, confirma que el centro existe, que sigue abierto y que está pidiendo voluntarios para el día y la hora en que puedes.",
            },
            {
              kind: "list",
              items: [
                "Busca en los canales del propio centro o de quien lo organiza: universidades, iglesias, asociaciones, comunidades de migrantes o el gobierno local.",
                "Pregunta en protección civil de tu ciudad qué centros están reconocidos o coordinados.",
                "Fíjate en señales de seriedad: dirección fija, horarios publicados, una persona responsable con nombre y una forma de contacto que responde.",
                "Desconfía de convocatorias que solo existen en un mensaje reenviado, sin dirección ni responsable.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              title: "Si el centro usa Araguaney",
              text: "La coordinación puede compartir un enlace o un código QR para que te registres desde tu teléfono. Tú creas tu cuenta y envías la solicitud; la coordinación la revisa y te da acceso como voluntario de ese centro.",
            },
          ],
        },
        {
          h2: "Qué tareas hay en un centro de acopio",
          blocks: [
            {
              kind: "p",
              text: "Casi todo el trabajo es físico y repetitivo, y casi todo se aprende en diez minutos. Di desde el principio qué se te da bien (cargar, escribir rápido, organizar, hablar con la gente) para que te asignen donde más rindes.",
            },
            {
              kind: "cards",
              items: [
                { icon: "📥", title: "Recepción", desc: "Recibir a quien llega a donar, revisar lo que trae y registrarlo." },
                { icon: "🔎", title: "Clasificación", desc: "Separar por tipo de producto y apartar lo que no sirve: caducado, abierto o que no se necesita." },
                { icon: "📦", title: "Empaque", desc: "Armar cajas de un solo producto, con el mismo lote y la misma caducidad." },
                { icon: "🏷️", title: "Etiquetado", desc: "Pegar la etiqueta o el código de cada caja, en un lugar visible y sin tapar otra información." },
                { icon: "🚚", title: "Carga", desc: "Acomodar cajas en tarimas y subirlas al transporte. Es la tarea más pesada." },
                { icon: "💻", title: "Captura de datos", desc: "Registrar entradas, cajas y envíos. Pide orden y atención más que fuerza." },
              ],
            },
          ],
        },
        {
          h2: "Qué llevar y cómo vestirte",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Zapato cerrado con suela firme (nada de sandalias ni tacones).",
                "Ropa cómoda que se pueda ensuciar, de preferencia con mangas para cuidar los brazos del cartón.",
                "Guantes de trabajo, por si el centro no tiene suficientes.",
                "Una botella de agua con tu nombre y algo de comer.",
                "Teléfono con batería, para registrarte y recibir avisos del turno.",
                "Una identificación, si el centro la pide al registrarte.",
                "Gorra y protector solar si el trabajo es al aire libre.",
                "Un marcador permanente: siempre hace falta uno.",
              ],
            },
          ],
        },
        {
          h2: "Seguridad: cuídate para poder seguir ayudando",
          blocks: [
            {
              kind: "p",
              text: "Una lesión de espalda el primer día le quita al centro un voluntario para el resto de la semana. Estas reglas parecen obvias hasta que la fila de cajas no se acaba.",
            },
            {
              kind: "list",
              items: [
                "Levanta con las piernas, con la espalda recta y la carga pegada al cuerpo. No gires el tronco con peso en las manos.",
                "Pide ayuda para lo pesado o voluminoso: los garrafones de agua y las cajas de latas se cargan entre dos.",
                "No te subas a tarimas ni a pilas de cajas. No apiles más alto de lo que te indiquen.",
                "Usa guantes al mover cartón, vidrio o herramientas.",
                "No abras, pruebes ni te lleves nada de lo donado, aunque parezca que sobra.",
                "Toma agua y descansa aunque no tengas sed ni te sientas cansado.",
                "Reporta cualquier golpe o corte a la coordinación, aunque parezca menor.",
              ],
            },
          ],
        },
        {
          h2: "Turnos y cómo no quemarte",
          blocks: [
            {
              kind: "p",
              text: "La primera semana sobran voluntarios; la tercera faltan. La emergencia dura más que el entusiasmo, y el centro necesita gente constante más que gente que da todo en dos días y no vuelve.",
            },
            {
              kind: "list",
              items: [
                "Comprométete con turnos que puedas sostener: es mejor ir dos veces por semana durante un mes que doce horas seguidas una vez.",
                "Si no puedes llegar, avisa con tiempo. Un turno vacío sin aviso se nota más que uno que se reasignó.",
                "Respeta tus horas de descanso y de sueño. El cansancio aumenta los errores de captura y las lesiones.",
                "Las noticias del desastre y las historias que escuchas pesan. Habla con alguien de confianza y date permiso de tomar distancia unos días.",
              ],
            },
          ],
        },
        {
          h2: "Respeta las reglas y el registro del centro",
          blocks: [
            {
              kind: "p",
              text: "Un centro de acopio funciona porque todos hacen las cosas igual. Aunque tengas una idea mejor, sigue el procedimiento del día y propón el cambio a la coordinación: si cada quien empaca o registra a su manera, el inventario deja de cuadrar y el envío se atora.",
            },
            {
              kind: "list",
              items: [
                "Regístrate antes de empezar. El registro sirve para saber quién está en el lugar y quién capturó cada dato.",
                "La coordinación decide qué se acepta y qué se rechaza. Si un donante insiste, llama a quien coordina.",
                "No prometas a nadie a dónde va a llegar su donación ni cuándo.",
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              text: "No publiques fotos de personas, de documentos, de pantallas ni de etiquetas con datos sin permiso de la coordinación. Lo que se ve en una foto ya no se puede borrar.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Cómo ser voluntario en un centro de acopio?",
          a: "Encuentra un centro que esté pidiendo voluntarios, regístrate con la coordinación y preséntate en el turno asignado con zapato cerrado y guantes. No hace falta experiencia previa.",
        },
        {
          q: "¿Qué hace un voluntario en un centro de acopio?",
          a: "Recibe donaciones, las clasifica, empaca cajas de un solo producto, las etiqueta, ayuda a cargar tarimas y captura datos. La coordinación asigna las tareas según lo que se necesita ese día.",
        },
        {
          q: "¿Qué necesito llevar para ser voluntario?",
          a: "Zapato cerrado, ropa cómoda, guantes de trabajo, agua, algo de comer y tu teléfono con batería. Si el trabajo es al aire libre, gorra y protector solar.",
        },
        {
          q: "¿Puedo ser voluntario en desastres naturales sin experiencia?",
          a: "En un centro de acopio, sí: las tareas se aprenden en el momento. Las labores en la zona afectada (rescate, atención médica) son para personal entrenado, así que no vayas por tu cuenta.",
        },
        {
          q: "¿Cuántas horas tengo que ir?",
          a: "Lo que puedas sostener. Turnos de pocas horas varias veces por semana ayudan más que una sola jornada agotadora, porque la emergencia dura semanas o meses.",
        },
      ],
    },
    en: {
      title: "Volunteering at a collection center: tasks, what to bring and how to stay safe",
      description:
        "How to volunteer at a disaster collection center: finding one, the tasks you will do, what to wear, lifting safely and keeping your shifts without burning out.",
      shortTitle: "Volunteering at a collection center",
      cardDesc:
        "For people who want to help hands-on: how to find a center, which tasks exist, what to bring, basic safety and how not to burn out in the first weeks.",
      intro:
        "To volunteer at a collection center, find one that is asking for people, sign up with the coordinator and show up for your assigned shift in closed-toe shoes and gloves. No experience is needed: the tasks (intake, sorting, packing, labeling, loading and data entry) are learned on the spot, and what matters most is showing up when you said you would and following the center's rules.",
      sections: [
        {
          h2: "How to find a collection center that needs volunteers",
          blocks: [
            {
              kind: "p",
              text: "After a disaster many centers open within a few days, and not all of them need people at the same time. Before you go, confirm the center exists, is still open and is asking for volunteers on the day and at the time you are available.",
            },
            {
              kind: "list",
              items: [
                "Check the channels of the center itself or whoever runs it: universities, churches, associations, diaspora communities or the local government.",
                "Ask your city's emergency management office which centers are recognized or coordinated.",
                "Look for signs it is serious: a fixed address, published hours, a named person in charge and a contact that answers.",
                "Be wary of calls for volunteers that only exist as a forwarded message, with no address or person responsible.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              title: "If the center uses Araguaney",
              text: "The coordinator can share a link or QR code so you can sign up from your phone. You create your account and send a request; the coordinator reviews it and gives you access as a volunteer at that center.",
            },
          ],
        },
        {
          h2: "What tasks there are at a collection center",
          blocks: [
            {
              kind: "p",
              text: "Almost all the work is physical and repetitive, and almost all of it can be learned in ten minutes. Say from the start what you are good at (lifting, typing fast, organizing, talking to people) so you are placed where you help most.",
            },
            {
              kind: "cards",
              items: [
                { icon: "📥", title: "Intake", desc: "Greet people who come to donate, check what they bring and record it." },
                { icon: "🔎", title: "Sorting", desc: "Separate by product type and set aside what is unusable: expired, opened or not needed." },
                { icon: "📦", title: "Packing", desc: "Build boxes holding a single product, with the same batch and expiry date." },
                { icon: "🏷️", title: "Labeling", desc: "Stick each box's label or code where it is visible, without covering other information." },
                { icon: "🚚", title: "Loading", desc: "Stack boxes on pallets and load them onto the truck. The heaviest job." },
                { icon: "💻", title: "Data entry", desc: "Record intakes, boxes and shipments. It takes care and attention more than strength." },
              ],
            },
          ],
        },
        {
          h2: "What to bring and what to wear",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Closed-toe shoes with a firm sole (no sandals or heels).",
                "Comfortable clothes that can get dirty, ideally with sleeves to protect your arms from cardboard.",
                "Work gloves, in case the center runs short.",
                "A water bottle with your name on it and a snack.",
                "A charged phone, to sign up and get shift updates.",
                "A photo ID, if the center asks for it when you register.",
                "A cap and sunscreen if the work is outdoors.",
                "A permanent marker: one is always missing.",
              ],
            },
          ],
        },
        {
          h2: "Safety: look after yourself so you can keep helping",
          blocks: [
            {
              kind: "p",
              text: "A back injury on day one costs the center a volunteer for the rest of the week. These rules seem obvious until the line of boxes never ends.",
            },
            {
              kind: "list",
              items: [
                "Lift with your legs, back straight and the load close to your body. Do not twist with weight in your hands.",
                "Ask for help with heavy or bulky items: water jugs and cases of cans are a two-person lift.",
                "Do not climb on pallets or stacks of boxes. Do not stack higher than you are told.",
                "Wear gloves when handling cardboard, glass or tools.",
                "Do not open, taste or take anything that was donated, even if it looks like surplus.",
                "Drink water and take breaks even if you do not feel thirsty or tired.",
                "Report any bump or cut to the coordinator, even if it seems minor.",
              ],
            },
          ],
        },
        {
          h2: "Shifts and how not to burn out",
          blocks: [
            {
              kind: "p",
              text: "In the first week there are too many volunteers; by the third there are too few. The emergency outlasts the enthusiasm, and the center needs steady people more than people who give everything for two days and never come back.",
            },
            {
              kind: "list",
              items: [
                "Commit to shifts you can keep up: twice a week for a month is better than twelve hours straight once.",
                "If you cannot make it, let them know early. An empty shift with no warning hurts more than one that was reassigned.",
                "Protect your rest and sleep. Fatigue increases data entry errors and injuries.",
                "News of the disaster and the stories you hear weigh on you. Talk to someone you trust and give yourself permission to step back for a few days.",
              ],
            },
          ],
        },
        {
          h2: "Respect the center's rules and registration",
          blocks: [
            {
              kind: "p",
              text: "A collection center works because everyone does things the same way. Even if you have a better idea, follow the day's procedure and suggest the change to the coordinator: if everyone packs or records things their own way, the inventory stops adding up and the shipment gets stuck.",
            },
            {
              kind: "list",
              items: [
                "Sign in before you start. Registration shows who is on site and who entered each piece of data.",
                "The coordinator decides what is accepted and what is rejected. If a donor insists, call the coordinator.",
                "Do not promise anyone where their donation will end up or when.",
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              text: "Do not post photos of people, documents, screens or labels with data without the coordinator's permission. What appears in a photo can never be taken back.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "How do I volunteer at a collection center?",
          a: "Find a center that is asking for volunteers, sign up with the coordinator and show up for your assigned shift in closed-toe shoes and gloves. No previous experience is needed.",
        },
        {
          q: "What does a volunteer do at a collection center?",
          a: "Receives donations, sorts them, packs single-product boxes, labels them, helps load pallets and enters data. The coordinator assigns tasks based on what is needed that day.",
        },
        {
          q: "What should I bring to volunteer?",
          a: "Closed-toe shoes, comfortable clothes, work gloves, water, a snack and a charged phone. If the work is outdoors, a cap and sunscreen.",
        },
        {
          q: "Can I volunteer in natural disasters without experience?",
          a: "At a collection center, yes: the tasks are learned on the spot. Work in the disaster zone itself (rescue, medical care) is for trained personnel, so do not go on your own.",
        },
        {
          q: "How many hours do I have to volunteer?",
          a: "Whatever you can sustain. Short shifts several times a week help more than a single exhausting day, because the emergency lasts weeks or months.",
        },
      ],
    },
    pt: {
      title: "Como ser voluntário em um centro de coleta: tarefas, o que levar e como se cuidar",
      description:
        "Como ser voluntário em um centro de coleta de doações: como encontrar um, quais são as tarefas, o que vestir, como carregar peso com segurança e não se esgotar.",
      shortTitle: "Voluntário em centro de coleta",
      cardDesc:
        "Para quem quer ajudar com as mãos: como achar um centro, quais tarefas existem, o que levar, segurança básica e como não se esgotar nas primeiras semanas.",
      intro:
        "Para ser voluntário em um centro de coleta basta encontrar um que esteja precisando de gente, se cadastrar com a coordenação e aparecer no turno combinado, de calçado fechado e luvas. Não precisa de experiência: as tarefas (recebimento, triagem, embalagem, etiquetagem, carregamento e digitação) se aprendem na hora, e o que mais conta é chegar quando você disse que chegaria e seguir as regras do centro.",
      sections: [
        {
          h2: "Como encontrar um centro de coleta que precisa de voluntários",
          blocks: [
            {
              kind: "p",
              text: "Depois de um desastre surgem muitos pontos de arrecadação em poucos dias, e nem todos precisam de gente ao mesmo tempo. Antes de ir, confirme que o centro existe, que continua aberto e que está pedindo voluntários no dia e no horário em que você pode.",
            },
            {
              kind: "list",
              items: [
                "Procure nos canais do próprio centro ou de quem o organiza: universidades, igrejas, associações, comunidades de imigrantes ou a prefeitura.",
                "Pergunte à Defesa Civil da sua cidade quais centros são reconhecidos ou estão coordenados.",
                "Repare nos sinais de seriedade: endereço fixo, horários divulgados, uma pessoa responsável com nome e um contato que responde.",
                "Desconfie de chamados que só existem como mensagem encaminhada, sem endereço nem responsável.",
              ],
            },
            {
              kind: "callout",
              tone: "info",
              title: "Se o centro usa o Araguaney",
              text: "A coordenação pode compartilhar um link ou um QR code para você se cadastrar pelo celular. Você cria sua conta e envia a solicitação; a coordenação analisa e libera o seu acesso como voluntário daquele centro.",
            },
          ],
        },
        {
          h2: "Quais tarefas existem em um centro de coleta",
          blocks: [
            {
              kind: "p",
              text: "Quase todo o trabalho é físico e repetitivo, e quase tudo se aprende em dez minutos. Diga logo no começo o que você faz bem (carregar peso, digitar rápido, organizar, conversar com as pessoas) para ser colocado onde rende mais.",
            },
            {
              kind: "cards",
              items: [
                { icon: "📥", title: "Recebimento", desc: "Atender quem chega para doar, conferir o que a pessoa traz e registrar." },
                { icon: "🔎", title: "Triagem", desc: "Separar por tipo de produto e deixar de lado o que não serve: vencido, aberto ou que não está sendo pedido." },
                { icon: "📦", title: "Embalagem", desc: "Montar caixas de um só produto, com o mesmo lote e a mesma validade." },
                { icon: "🏷️", title: "Etiquetagem", desc: "Colar a etiqueta ou o código de cada caixa em lugar visível, sem cobrir outras informações." },
                { icon: "🚚", title: "Carregamento", desc: "Arrumar as caixas nos paletes e colocá-las no caminhão. É a tarefa mais pesada." },
                { icon: "💻", title: "Digitação", desc: "Registrar entradas, caixas e envios. Pede mais atenção e organização do que força." },
              ],
            },
          ],
        },
        {
          h2: "O que levar e como se vestir",
          blocks: [
            {
              kind: "checklist",
              items: [
                "Calçado fechado com sola firme (nada de chinelo ou salto).",
                "Roupa confortável que possa sujar, de preferência com mangas para proteger os braços do papelão.",
                "Luvas de trabalho, caso o centro não tenha para todos.",
                "Uma garrafa de água com seu nome e um lanche.",
                "Celular com bateria, para o cadastro e os avisos do turno.",
                "Um documento com foto, se o centro pedir no cadastro.",
                "Boné e protetor solar se o trabalho for ao ar livre.",
                "Uma caneta permanente: sempre falta uma.",
              ],
            },
          ],
        },
        {
          h2: "Segurança: cuide de você para continuar ajudando",
          blocks: [
            {
              kind: "p",
              text: "Uma lesão nas costas no primeiro dia tira um voluntário do centro pelo resto da semana. Estas regras parecem óbvias até a fila de caixas não acabar nunca.",
            },
            {
              kind: "list",
              items: [
                "Levante com as pernas, com as costas retas e a carga junto ao corpo. Não gire o tronco segurando peso.",
                "Peça ajuda com o que é pesado ou volumoso: galões de água e fardos de enlatados se carregam em dupla.",
                "Não suba em paletes nem em pilhas de caixas. Não empilhe mais alto do que for orientado.",
                "Use luvas para mexer com papelão, vidro ou ferramentas.",
                "Não abra, não prove e não leve nada do que foi doado, mesmo que pareça sobrar.",
                "Beba água e faça pausas mesmo sem sede ou cansaço.",
                "Avise a coordenação de qualquer pancada ou corte, mesmo que pareça pequeno.",
              ],
            },
          ],
        },
        {
          h2: "Turnos e como não se esgotar",
          blocks: [
            {
              kind: "p",
              text: "Na primeira semana sobram voluntários; na terceira, faltam. A emergência dura mais que o entusiasmo, e o centro precisa de gente constante mais do que de gente que dá tudo em dois dias e não volta.",
            },
            {
              kind: "list",
              items: [
                "Assuma turnos que você consegue manter: duas vezes por semana durante um mês vale mais que doze horas seguidas uma vez só.",
                "Se não puder ir, avise com antecedência. Um turno vazio sem aviso pesa mais do que um que foi remanejado.",
                "Respeite suas horas de descanso e de sono. O cansaço aumenta os erros de registro e as lesões.",
                "As notícias do desastre e as histórias que você escuta pesam. Converse com alguém de confiança e se permita dar um tempo por alguns dias.",
              ],
            },
          ],
        },
        {
          h2: "Respeite as regras e o cadastro do centro",
          blocks: [
            {
              kind: "p",
              text: "Um centro de coleta funciona porque todos fazem as coisas do mesmo jeito. Mesmo que você tenha uma ideia melhor, siga o procedimento do dia e sugira a mudança à coordenação: se cada um embala ou registra do seu jeito, o estoque deixa de bater e o envio trava.",
            },
            {
              kind: "list",
              items: [
                "Faça o cadastro antes de começar. Ele serve para saber quem está no local e quem registrou cada dado.",
                "A coordenação decide o que é aceito e o que é recusado. Se um doador insistir, chame quem coordena.",
                "Não prometa a ninguém para onde a doação vai nem quando vai chegar.",
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              text: "Não publique fotos de pessoas, documentos, telas ou etiquetas com dados sem autorização da coordenação. O que aparece em uma foto não tem mais volta.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "Como ser voluntário em um centro de coleta de doações?",
          a: "Encontre um centro que esteja pedindo voluntários, faça o cadastro com a coordenação e vá no turno combinado, de calçado fechado e luvas. Não precisa de experiência.",
        },
        {
          q: "O que faz um voluntário em um ponto de arrecadação?",
          a: "Recebe doações, faz a triagem, monta caixas de um só produto, etiqueta, ajuda a carregar os paletes e digita os registros. A coordenação distribui as tarefas conforme a necessidade do dia.",
        },
        {
          q: "O que levar para ser voluntário?",
          a: "Calçado fechado, roupa confortável, luvas de trabalho, água, um lanche e o celular carregado. Se o trabalho for ao ar livre, boné e protetor solar.",
        },
        {
          q: "Posso ser voluntário em desastres naturais sem experiência?",
          a: "Em um centro de coleta, sim: as tarefas se aprendem na hora. O trabalho na área atingida (resgate, atendimento médico) é para equipes treinadas, então não vá por conta própria.",
        },
        {
          q: "Quantas horas preciso dedicar?",
          a: "O que você conseguir manter. Turnos curtos várias vezes por semana ajudam mais que um único dia exaustivo, porque a emergência dura semanas ou meses.",
        },
      ],
    },
  },
}
