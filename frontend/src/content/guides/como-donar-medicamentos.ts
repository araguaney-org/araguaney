import type { GuideDefinition } from "./types"

export const comoDonarMedicamentos: GuideDefinition = {
  key: "guias/como-donar-medicamentos",
  audience: "donors",
  cta: { primary: "necesidades", secondary: "donar" },
  related: [
    "guias/que-se-puede-donar",
    "guias/que-necesitan-los-damnificados",
    "guias/que-llevar-a-un-centro-de-acopio",
  ],
  content: {
    es: {
      title: "Cómo donar medicamentos y qué medicamentos se pueden donar",
      description:
        "Qué medicamentos se pueden donar a damnificados, por qué se rechazan los abiertos o por caducar y qué datos deben verse en la caja antes de entregarlos.",
      shortTitle: "Cómo donar medicamentos",
      cardDesc:
        "Los principios de la OMS explicados sin tecnicismos: qué medicamentos se aceptan, cuáles se rechazan y qué revisar en la caja antes de donar.",
      intro:
        "Se pueden donar medicamentos sin abrir, en su empaque original, con al menos un año de vigencia y con el nombre, el lote y la caducidad legibles. Se rechazan los abiertos, las muestras médicas, los devueltos por pacientes, los que están por caducar y los medicamentos controlados. Lo ideal es entregarlos en un centro que registre cada medicamento y conozca lo que pide la zona afectada.",
      sections: [
        {
          h2: "Por qué donar medicamentos tiene reglas más estrictas",
          blocks: [
            {
              kind: "p",
              text: "Un medicamento mal donado no solo se desperdicia: puede hacer daño. Si llega caducado, mal conservado o sin que nadie pueda identificarlo, el equipo de salud en destino tiene que revisarlo uno por uno, almacenarlo y al final destruirlo, y destruir medicamentos de forma segura cuesta dinero y tiempo. Por eso la Organización Mundial de la Salud publicó unas directrices para donaciones de medicamentos que siguen la mayoría de las organizaciones humanitarias.",
            },
          ],
        },
        {
          h2: "Los principios de la OMS, en palabras sencillas",
          blocks: [
            {
              kind: "cards",
              items: [
                { icon: "🎯", title: "Que se necesite", desc: "Se dona lo que la zona afectada pidió, no lo que sobró en casa. Un medicamento que nadie solicitó probablemente no se use." },
                { icon: "📋", title: "Que sea un medicamento esencial", desc: "Lo prioritario es lo que aparece en la lista de medicamentos esenciales del lugar que lo recibe, porque es lo que su personal conoce y receta." },
                { icon: "📅", title: "Que dure", desc: "Debe llegar con al menos un año de vida útil por delante. El envío y la distribución consumen semanas o meses." },
                { icon: "🏷️", title: "Que se entienda", desc: "El empaque debe estar en un idioma que se entienda en destino y mostrar el nombre genérico del principio activo." },
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "Las directrices completas de la OMS están en las fuentes al final de esta guía. Están pensadas para organizaciones, pero su lógica sirve también a quien dona una caja de paracetamol.",
            },
          ],
        },
        {
          h2: "Qué medicamentos se rechazan y por qué",
          blocks: [
            {
              kind: "table",
              head: ["Medicamento", "Por qué se rechaza"],
              rows: [
                ["Abierto o incompleto (blíster cortado, frasco empezado)", "No se puede garantizar cómo se guardó ni que no esté contaminado"],
                ["Devuelto por un paciente o sobrante de un tratamiento", "Se desconoce si estuvo expuesto a calor o humedad"],
                ["Muestra médica", "Viene en cantidades mínimas que no alcanzan para un tratamiento y complican el inventario"],
                ["Con menos de un año de vigencia", "Caducaría durante el traslado o antes de que alguien lo use"],
                ["Sin nombre, lote o caducidad legibles", "Nadie en destino puede identificarlo ni rastrearlo"],
                ["Medicamento controlado (psicotrópicos, opioides y similares)", "Requiere permisos y custodia especiales; un centro de acopio no puede manejarlo"],
                ["Que requiere refrigeración", "La cadena de frío casi nunca se puede garantizar en un envío humanitario"],
              ],
            },
          ],
        },
        {
          h2: "Qué revisar en la caja antes de donar",
          blocks: [
            {
              kind: "checklist",
              items: [
                "La caja está cerrada y sin daños, con el sello de fábrica intacto.",
                "Se lee el nombre genérico del principio activo, no solo la marca.",
                "Se ven la concentración (por ejemplo, 500 mg) y la forma (tabletas, jarabe, cápsulas).",
                "El número de lote está impreso y es legible.",
                "La fecha de caducidad está a más de un año de hoy.",
                "No es un medicamento controlado ni requiere refrigeración.",
              ],
            },
            {
              kind: "p",
              text: "Los centros que usan Araguaney piden exactamente esos datos al registrar un medicamento: nombre genérico, lote, forma, concentración y caducidad, con al menos 365 días de vida útil restante el día que se recibe. Si falta alguno, la caja no se puede sellar. Los medicamentos controlados quedan bloqueados desde la recepción.",
            },
          ],
        },
        {
          h2: "Dónde y cómo entregarlos",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Busca un centro que reciba medicamentos de forma expresa; no todos lo hacen.",
                "Prefiere centros que registren cada medicamento por separado, con su lote y su caducidad, y que coordinen con un hospital u organización de salud en destino.",
                "Revisa qué medicamentos urgen antes de comprar: la lista del centro o las prioridades de la campaña.",
                "Entrégalos separados de alimentos y productos de limpieza, en una bolsa o caja propia.",
                "Si compras para donar, pide piezas del mismo medicamento y del mismo lote: facilitan el empaque y el control.",
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              title: "Esta guía no es consejo médico",
              text: "No indica qué medicamento ni qué dosis necesita nadie. Esa decisión la toma el personal de salud en destino, con la persona enfrente.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Qué medicamentos se pueden donar?",
          a: "Medicamentos sin abrir, en su empaque original, con al menos un año de vigencia, con nombre genérico, lote y caducidad legibles, que no sean controlados ni requieran refrigeración. De preferencia, los que pide la zona afectada.",
        },
        {
          q: "¿Puedo donar medicamentos que me sobraron?",
          a: "Solo si la caja nunca se abrió, conserva su sello y tiene más de un año de vigencia. Un tratamiento empezado, un blíster cortado o un frasco abierto se rechazan aunque no hayan caducado.",
        },
        {
          q: "¿Se pueden donar medicamentos por caducar?",
          a: "No. Las directrices de la OMS piden al menos un año de vida útil al llegar a destino, porque el envío y el reparto tardan semanas o meses. Muchos centros rechazan lo que tiene menos.",
        },
        {
          q: "¿Se pueden donar muestras médicas?",
          a: "Generalmente no. Vienen en cantidades muy pequeñas, no completan un tratamiento y complican el inventario de quien las recibe.",
        },
        {
          q: "¿Qué medicamentos necesitan los damnificados?",
          a: "Depende del desastre y de lo que pida el personal de salud en destino. Suelen faltar analgésicos, material de curación y medicamentos para enfermedades crónicas, pero conviene revisar la lista del centro antes de comprar.",
        },
      ],
      sources: [
        {
          label: "OMS: Directrices para donaciones de medicamentos (2010)",
          url: "https://www.who.int/publications/i/item/9789241501989",
        },
      ],
    },
    en: {
      title: "How to donate medicine and which medicines can be donated",
      description:
        "Which medicines can be donated for disaster relief, why opened or nearly expired ones get rejected, and what must be legible on the box before you hand it in.",
      shortTitle: "How to donate medicine",
      cardDesc:
        "WHO principles explained without jargon: which medicines are accepted, which are rejected and what to check on the box before donating.",
      intro:
        "You can donate unopened medicine in its original packaging, with at least one year of shelf life left and with its name, batch and expiry date legible. Opened medicine, physician samples, medicine returned by patients, nearly expired medicine and controlled substances are rejected. Ideally, hand it to a center that records each medicine and knows what the affected area is asking for.",
      sections: [
        {
          h2: "Why donating medicine has stricter rules",
          blocks: [
            {
              kind: "p",
              text: "A badly donated medicine is not just wasted: it can cause harm. If it arrives expired, poorly stored or impossible to identify, the health team at the destination has to check it item by item, store it and eventually destroy it, and destroying medicine safely costs money and time. That is why the World Health Organization published guidelines for medicine donations that most humanitarian organizations follow.",
            },
          ],
        },
        {
          h2: "The WHO principles in plain words",
          blocks: [
            {
              kind: "cards",
              items: [
                { icon: "🎯", title: "It must be needed", desc: "Donate what the affected area asked for, not what was left over at home. A medicine nobody requested will probably go unused." },
                { icon: "📋", title: "It should be essential", desc: "The priority is what appears on the recipient's essential medicines list, because that is what local staff know and prescribe." },
                { icon: "📅", title: "It must last", desc: "It should arrive with at least one year of shelf life ahead. Shipping and distribution take weeks or months." },
                { icon: "🏷️", title: "It must be understood", desc: "The packaging should be in a language understood at the destination and show the generic name of the active ingredient." },
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "The full WHO guidelines are listed in the sources at the end of this guide. They are written for organizations, but their logic also applies to someone donating a box of acetaminophen.",
            },
          ],
        },
        {
          h2: "Which medicines get rejected and why",
          blocks: [
            {
              kind: "table",
              head: ["Medicine", "Why it is rejected"],
              rows: [
                ["Opened or incomplete (cut blister pack, started bottle)", "There is no way to guarantee how it was stored or that it is not contaminated"],
                ["Returned by a patient or left over from a treatment", "Nobody knows whether it was exposed to heat or humidity"],
                ["Physician sample", "Comes in tiny quantities that do not cover a treatment and complicate inventory"],
                ["Less than one year of shelf life left", "It would expire in transit or before anyone uses it"],
                ["Name, batch or expiry date not legible", "Nobody at the destination can identify or trace it"],
                ["Controlled substance (psychotropics, opioids and similar)", "Requires special permits and custody; a collection center cannot handle it"],
                ["Needs refrigeration", "The cold chain can almost never be guaranteed in a humanitarian shipment"],
              ],
            },
          ],
        },
        {
          h2: "What to check on the box before donating",
          blocks: [
            {
              kind: "checklist",
              items: [
                "The box is closed and undamaged, with the factory seal intact.",
                "The generic name of the active ingredient is legible, not just the brand.",
                "The strength (for example, 500 mg) and the form (tablets, syrup, capsules) are visible.",
                "The batch number is printed and legible.",
                "The expiry date is more than one year from today.",
                "It is not a controlled substance and does not need refrigeration.",
              ],
            },
            {
              kind: "p",
              text: "Centers using Araguaney ask for exactly that information when they record a medicine: generic name, batch, form, strength and expiry date, with at least 365 days of shelf life left on the day it is received. If any of it is missing, the box cannot be sealed. Controlled substances are blocked at intake.",
            },
          ],
        },
        {
          h2: "Where and how to hand them in",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Look for a center that explicitly accepts medicine; not all of them do.",
                "Prefer centers that record each medicine separately, with its batch and expiry date, and coordinate with a hospital or health organization at the destination.",
                "Check which medicines are urgent before buying: the center's list or the campaign's priorities.",
                "Hand them in separately from food and cleaning products, in their own bag or box.",
                "If you buy to donate, get units of the same medicine and the same batch: they are easier to pack and track.",
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              title: "This guide is not medical advice",
              text: "It does not say which medicine or dose anyone needs. That decision belongs to health workers at the destination, with the patient in front of them.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "What medicines can be donated?",
          a: "Unopened medicine in original packaging, with at least one year of shelf life left, with generic name, batch and expiry date legible, that is not a controlled substance and needs no refrigeration. Ideally, what the affected area is asking for.",
        },
        {
          q: "Can I donate unused medicine I have at home?",
          a: "Only if the box was never opened, keeps its seal and has more than a year of shelf life left. A started treatment, a cut blister pack or an opened bottle is rejected even if it has not expired.",
        },
        {
          q: "Can I donate medicine that is about to expire?",
          a: "No. WHO guidelines ask for at least one year of shelf life on arrival, because shipping and distribution take weeks or months. Many centers reject anything with less.",
        },
        {
          q: "Can I donate physician samples?",
          a: "Generally not. They come in very small quantities, do not complete a treatment and complicate the recipient's inventory.",
        },
        {
          q: "What medicines do disaster victims need?",
          a: "It depends on the disaster and on what health workers at the destination ask for. Pain relievers, first-aid supplies and medicine for chronic conditions are often short, but check the center's list before buying.",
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
      title: "Como doar medicamentos e quais remédios podem ser doados",
      description:
        "Quais medicamentos podem ser doados para desabrigados, por que os abertos ou perto do vencimento são recusados e o que precisa estar legível na caixa.",
      shortTitle: "Como doar medicamentos",
      cardDesc:
        "Os princípios da OMS explicados sem jargão: quais remédios são aceitos, quais são recusados e o que conferir na caixa antes de doar.",
      intro:
        "Podem ser doados medicamentos lacrados, na embalagem original, com pelo menos um ano de validade e com nome, lote e data de validade legíveis. São recusados os abertos, as amostras grátis, os devolvidos por pacientes, os perto do vencimento e os medicamentos controlados. O ideal é entregá-los a um centro que registre cada remédio e saiba o que a região atingida está pedindo.",
      sections: [
        {
          h2: "Por que doar remédios tem regras mais rígidas",
          blocks: [
            {
              kind: "p",
              text: "Um medicamento mal doado não é só desperdício: pode fazer mal. Se chega vencido, mal armazenado ou sem que ninguém consiga identificá-lo, a equipe de saúde no destino precisa conferir um por um, guardar e no fim descartar, e descartar remédios com segurança custa dinheiro e tempo. Por isso a Organização Mundial da Saúde publicou diretrizes para doação de medicamentos que a maioria das organizações humanitárias segue.",
            },
          ],
        },
        {
          h2: "Os princípios da OMS em palavras simples",
          blocks: [
            {
              kind: "cards",
              items: [
                { icon: "🎯", title: "Que seja necessário", desc: "Doa-se o que a região atingida pediu, não o que sobrou em casa. Um remédio que ninguém pediu provavelmente não será usado." },
                { icon: "📋", title: "Que seja essencial", desc: "A prioridade é o que consta na lista de medicamentos essenciais de quem recebe, porque é o que a equipe local conhece e prescreve." },
                { icon: "📅", title: "Que dure", desc: "Deve chegar com pelo menos um ano de validade pela frente. Transporte e distribuição levam semanas ou meses." },
                { icon: "🏷️", title: "Que seja compreendido", desc: "A embalagem deve estar em um idioma entendido no destino e mostrar o nome genérico do princípio ativo." },
              ],
            },
            {
              kind: "callout",
              tone: "info",
              text: "As diretrizes completas da OMS estão nas fontes ao final deste guia. Foram pensadas para organizações, mas a lógica vale também para quem doa uma caixa de dipirona.",
            },
          ],
        },
        {
          h2: "Quais remédios são recusados e por quê",
          blocks: [
            {
              kind: "table",
              head: ["Medicamento", "Por que é recusado"],
              rows: [
                ["Aberto ou incompleto (cartela cortada, frasco começado)", "Não há como garantir como foi guardado nem que não esteja contaminado"],
                ["Devolvido por paciente ou sobra de tratamento", "Não se sabe se ficou exposto a calor ou umidade"],
                ["Amostra grátis", "Vem em quantidade mínima, não completa um tratamento e complica o controle de estoque"],
                ["Com menos de um ano de validade", "Venceria durante o transporte ou antes de alguém usar"],
                ["Sem nome, lote ou validade legíveis", "Ninguém no destino consegue identificar nem rastrear"],
                ["Medicamento controlado (psicotrópicos, opioides e similares)", "Exige autorizações e guarda especiais; um centro de coleta não pode manuseá-lo"],
                ["Que precisa de refrigeração", "A cadeia de frio quase nunca pode ser garantida num envio humanitário"],
              ],
            },
          ],
        },
        {
          h2: "O que conferir na caixa antes de doar",
          blocks: [
            {
              kind: "checklist",
              items: [
                "A caixa está fechada e sem danos, com o lacre de fábrica intacto.",
                "Dá para ler o nome genérico do princípio ativo, não só a marca.",
                "Aparecem a concentração (por exemplo, 500 mg) e a forma (comprimidos, xarope, cápsulas).",
                "O número do lote está impresso e legível.",
                "A data de validade está a mais de um ano de hoje.",
                "Não é medicamento controlado nem precisa de refrigeração.",
              ],
            },
            {
              kind: "p",
              text: "Os centros que usam o Araguaney pedem exatamente esses dados ao registrar um medicamento: nome genérico, lote, forma, concentração e validade, com pelo menos 365 dias de validade restante no dia do recebimento. Se faltar algum, a caixa não pode ser lacrada. Medicamentos controlados ficam bloqueados já na entrada.",
            },
          ],
        },
        {
          h2: "Onde e como entregar",
          blocks: [
            {
              kind: "list",
              ordered: true,
              items: [
                "Procure um centro que receba medicamentos expressamente; nem todos recebem.",
                "Prefira centros que registrem cada remédio separadamente, com lote e validade, e que se coordenem com um hospital ou organização de saúde no destino.",
                "Veja quais remédios são urgentes antes de comprar: a lista do centro ou as prioridades da campanha.",
                "Entregue separados de alimentos e produtos de limpeza, em sacola ou caixa própria.",
                "Se for comprar para doar, leve unidades do mesmo remédio e do mesmo lote: facilitam a embalagem e o controle.",
              ],
            },
            {
              kind: "callout",
              tone: "warn",
              title: "Este guia não é orientação médica",
              text: "Ele não indica qual remédio nem qual dose alguém precisa. Essa decisão cabe à equipe de saúde no destino, com o paciente na frente.",
            },
          ],
        },
      ],
      faq: [
        {
          q: "Quais medicamentos podem ser doados?",
          a: "Remédios lacrados, na embalagem original, com pelo menos um ano de validade, com nome genérico, lote e validade legíveis, que não sejam controlados nem precisem de geladeira. De preferência, os que a região atingida pede.",
        },
        {
          q: "Posso doar remédios que sobraram em casa?",
          a: "Só se a caixa nunca foi aberta, mantém o lacre e tem mais de um ano de validade. Tratamento começado, cartela cortada ou frasco aberto são recusados mesmo dentro da validade.",
        },
        {
          q: "Dá para doar remédio perto do vencimento?",
          a: "Não. As diretrizes da OMS pedem pelo menos um ano de validade na chegada, porque transporte e distribuição levam semanas ou meses. Muitos centros recusam o que tem menos.",
        },
        {
          q: "Posso doar amostras grátis?",
          a: "Em geral, não. Vêm em quantidades muito pequenas, não completam um tratamento e complicam o estoque de quem recebe.",
        },
        {
          q: "Quais remédios os desabrigados precisam?",
          a: "Depende do desastre e do que a equipe de saúde no destino pede. Costumam faltar analgésicos, material de curativo e remédios de uso contínuo, mas confira a lista do centro antes de comprar.",
        },
      ],
      sources: [
        {
          label: "OMS: Diretrizes para doação de medicamentos (2010)",
          url: "https://www.who.int/publications/i/item/9789241501989",
        },
      ],
    },
  },
}
