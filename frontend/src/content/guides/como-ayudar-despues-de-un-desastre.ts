import type { GuideDefinition } from "./types"

export const comoAyudarDespuesDeUnDesastre: GuideDefinition = {
  key: "guias/como-ayudar-despues-de-un-desastre",
  audience: "donors",
  cta: { primary: "necesidades", secondary: "donar" },
  related: [
    "guias/que-se-puede-donar",
    "guias/voluntario-en-un-centro-de-acopio",
    "guias/que-necesitan-los-damnificados",
  ],
  content: {
    es: {
      title: "Cómo ayudar después de un desastre (sin estorbar)",
      description:
        "Cómo ayudar a los damnificados de un desastre natural: las formas de ayuda de más a menos útil, qué evitar y cómo seguir ayudando pasada la primera semana.",
      shortTitle: "Cómo ayudar después de un desastre",
      cardDesc:
        "Las formas de ayudar ordenadas por utilidad, lo que no hay que hacer aunque nazca de buena intención y la ayuda que sigue haciendo falta cuando se van las cámaras.",
      intro:
        "La forma más útil de ayudar después de un desastre suele ser donar dinero a organizaciones establecidas que ya trabajan en la zona; después, donar en especie solo lo que piden los centros organizados, ser voluntario donde convocan y compartir información verificada. Lo que más estorba es ir por tu cuenta a la zona afectada, mandar cosas que nadie pidió y difundir puntos de acopio sin confirmar.",
      sections: [
        {
          h2: "Las formas de ayudar, de más a menos útil",
          blocks: [
            {
              kind: "p",
              text: "Toda la ayuda nace de buena intención, pero no toda ayuda igual. Lo que decide si algo sirve es si responde a una necesidad confirmada y si llega por un camino que ya está organizado para recibirlo.",
            },
            {
              kind: "table",
              head: ["Forma de ayudar", "Por qué sirve", "Cuándo"],
              rows: [
                ["Dinero a organizaciones establecidas", "Compran lo que falta, cerca de la zona y en el momento", "Desde el primer día y durante meses"],
                ["Donación en especie a centros organizados", "Cubre faltantes concretos si se dona lo que se pide", "Cuando el centro publica qué falta"],
                ["Voluntariado", "Pone manos donde hay trabajo que hacer", "Donde y cuando convocan"],
                ["Donar sangre", "Salva vidas si coincide con la demanda", "Solo cuando los bancos de sangre llaman"],
                ["Compartir información verificada", "Ordena la ayuda de los demás", "Siempre, con la fuente a la vista"],
              ],
            },
          ],
        },
        {
          h2: "Dinero a organizaciones establecidas",
          blocks: [
            {
              kind: "p",
              text: "Suena menos personal que llevar una caja, pero el dinero es la ayuda más flexible: la organización compra exactamente lo que falta, cuando falta, muchas veces cerca de la zona afectada, sin pagar fletes ni ocupar horas de voluntarios en clasificar. Además, comprar en la región ayuda a que la economía local vuelva a moverse.",
            },
            {
              kind: "list",
              items: [
                "Elige organizaciones con trayectoria y presencia previa en la zona o en emergencias similares.",
                "Revisa que publiquen informes de en qué usan lo que reciben.",
                "Dona por los canales oficiales de la organización, nunca a cuentas personales que circulan en mensajes.",
                "Desconfía de campañas nuevas que piden urgencia y no dicen quién las respalda.",
              ],
            },
          ],
        },
        {
          h2: "Donación en especie, solo por centros organizados y según lo que falta",
          blocks: [
            {
              kind: "p",
              text: "Las donaciones en especie sirven cuando cubren un faltante concreto y llegan a un centro que puede registrarlas, empacarlas y enviarlas. Antes de comprar, revisa la lista que publica el centro o las prioridades de las campañas que usan Araguaney, que marcan por categoría qué urge, qué también se recibe y qué no traer por ahora.",
            },
            {
              kind: "list",
              items: [
                "Lleva productos nuevos, cerrados y con caducidad lejana.",
                "Si donas medicamentos, solo los que se piden, sin abrir y con al menos un año de vida útil, como recomienda la OMS.",
                "Separa por tipo: una bolsa de arroz, otra de jabones, no todo revuelto.",
              ],
            },
          ],
        },
        {
          h2: "Voluntariado donde lo piden, y sangre solo cuando la piden",
          blocks: [
            {
              kind: "p",
              text: "Los centros de acopio, bancos de alimentos y albergues lejos de la zona afectada sí necesitan manos, sobre todo después de la primera semana. Regístrate con la coordinación y ve en el turno que te asignen. El trabajo dentro de la zona (rescate, atención médica, remoción de escombros) lo hacen equipos entrenados y convocados.",
            },
            {
              kind: "p",
              text: "Con la sangre pasa algo parecido: los primeros días llegan muchísimos donantes a la vez y la sangre tiene vida útil corta. Dona cuando el banco de sangre de tu ciudad lo pida y, mejor aún, vuélvete donante regular: las reservas se forman antes del desastre, no durante.",
            },
          ],
        },
        {
          h2: "Comparte información verificada, no rumores",
          blocks: [
            {
              kind: "p",
              text: "En una emergencia, un mensaje falso viaja más rápido que la ayuda. Un punto de acopio inventado recibe donaciones que nunca salen; una lista de necesidades vieja llena los centros de lo que ya sobra.",
            },
            {
              kind: "list",
              items: [
                "Comparte solo lo que viene de una fuente identificable: protección civil, el propio centro, la organización que convoca.",
                "Fíjate en la fecha. Una lista de hace tres días puede ya no ser válida.",
                "Si no puedes confirmarlo, no lo reenvíes. Preguntar es mejor que amplificar.",
                "No compartas datos personales de víctimas ni de familias afectadas.",
              ],
            },
          ],
        },
        {
          h2: "Lo que no hay que hacer, aunque nazca de buena intención",
          blocks: [
            {
              kind: "callout",
              tone: "warn",
              title: "Lo que más estorba",
              text: "El sector humanitario llama a las donaciones no solicitadas el segundo desastre: montañas de ropa usada, comida perecedera y cajas revueltas que ocupan bodegas, transporte y voluntarios que hacían falta para otra cosa.",
            },
            {
              kind: "list",
              items: [
                "Ir por tu cuenta a la zona afectada. Ocupas caminos, comida, agua y combustible que se necesitan para la respuesta, y puedes terminar necesitando rescate.",
                "Mandar cosas que nadie pidió: ropa usada, perecederos, medicamentos abiertos o muestras médicas.",
                "Armar cajas con de todo un poco. En destino hay que abrirlas y volver a clasificarlas.",
                "Difundir puntos de acopio o cuentas para donar sin haber confirmado que existen.",
                "Llegar a donar a un centro sin revisar antes qué necesita.",
              ],
            },
          ],
        },
        {
          h2: "Ayuda que dura más allá de la primera semana",
          blocks: [
            {
              kind: "p",
              text: "La atención se va con las noticias, pero la reconstrucción tarda meses o años. Cuando bajan las donaciones es justo cuando las organizaciones tienen que planear vivienda, salud, escuelas y empleo. La ayuda que más se agradece es la que sigue llegando cuando ya nadie habla del tema.",
            },
            {
              kind: "list",
              items: [
                "Programa una donación periódica a una organización que se quede en la zona.",
                "Ofrece turnos de voluntariado en la tercera o cuarta semana, cuando ya casi nadie va.",
                "Si tienes un oficio útil (logística, salud, construcción, contabilidad), ofrécelo a una organización establecida en vez de ir por tu cuenta.",
                "Vuelve a revisar qué falta cada cierto tiempo: las necesidades cambian conforme avanza la recuperación.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "¿Cómo ayudar a los damnificados de un desastre?",
          a: "Lo más útil suele ser donar dinero a organizaciones establecidas que ya trabajan en la zona. También ayuda donar en especie solo lo que piden los centros organizados, ser voluntario donde convocan y compartir información verificada.",
        },
        {
          q: "¿Cómo ayudar en un desastre natural si vivo lejos?",
          a: "Dona a organizaciones con trayectoria, lleva a un centro de acopio lo que esté pidiendo o regístrate como voluntario en uno. No viajes a la zona por tu cuenta.",
        },
        {
          q: "¿Es mejor donar dinero o cosas después de un desastre?",
          a: "El dinero a organizaciones establecidas es más flexible: compran lo que falta, cuando falta y cerca de la zona. Las cosas sirven si son justo lo que un centro organizado está pidiendo.",
        },
        {
          q: "¿Qué no debo hacer para ayudar en un desastre?",
          a: "No vayas a la zona sin que te convoquen, no mandes cosas que nadie pidió (ropa usada, perecederos, medicamentos abiertos) y no difundas puntos de acopio sin confirmar que existen.",
        },
        {
          q: "¿Conviene donar sangre después de un desastre?",
          a: "Solo cuando los bancos de sangre lo piden. La sangre caduca rápido y los primeros días suelen llegar más donantes de los que se pueden atender; ser donante regular ayuda más.",
        },
      ],
      sources: [{ label: "OMS: Guidelines for medicine donations (2010)", url: "https://www.who.int/publications/i/item/9789241501989" }],
    },
    en: {
      title: "How to help after a disaster (without getting in the way)",
      description:
        "How to help disaster victims: ways to help ranked from most to least useful, what to avoid even with good intentions, and how to keep helping after week one.",
      shortTitle: "How to help after a disaster",
      cardDesc:
        "Ways to help ranked by usefulness, what not to do even with good intentions, and the help still needed after the cameras leave.",
      intro:
        "The most useful way to help after a disaster is usually to give money to established organizations already working in the area; next, donate goods only when organized collection centers ask for them, volunteer where you are called and share verified information. What gets in the way most is traveling to the affected area on your own, sending things nobody asked for and spreading unconfirmed drop-off points.",
      sections: [
        {
          h2: "Ways to help, from most to least useful",
          blocks: [
            {
              kind: "p",
              text: "All help comes from good intentions, but not all help is equally useful. What decides whether something helps is whether it meets a confirmed need and travels through a channel already organized to receive it.",
            },
            {
              kind: "table",
              head: ["Way to help", "Why it works", "When"],
              rows: [
                ["Money to established organizations", "They buy what is missing, near the area and when it is needed", "From day one and for months"],
                ["Goods through organized centers", "Covers specific gaps if you give what is requested", "When the center publishes what is missing"],
                ["Volunteering", "Puts hands where there is work to do", "Where and when you are called"],
                ["Giving blood", "Saves lives if it matches demand", "Only when blood banks ask"],
                ["Sharing verified information", "Helps everyone else's help land", "Always, with the source visible"],
              ],
            },
          ],
        },
        {
          h2: "Money to established organizations",
          blocks: [
            {
              kind: "p",
              text: "It feels less personal than dropping off a box, but money is the most flexible help: the organization buys exactly what is missing, when it is missing, often near the affected area, without paying freight or using volunteer hours on sorting. Buying in the region also helps the local economy get moving again.",
            },
            {
              kind: "list",
              items: [
                "Choose organizations with a track record and prior presence in the area or in similar emergencies.",
                "Check that they publish reports on how they use what they receive.",
                "Give through the organization's official channels, never to personal accounts circulating in messages.",
                "Be wary of new campaigns that push urgency and do not say who is behind them.",
              ],
            },
          ],
        },
        {
          h2: "In-kind donations, only through organized centers and based on what is missing",
          blocks: [
            {
              kind: "p",
              text: "Donated goods help when they cover a specific gap and reach a center that can record, pack and ship them. Before you buy, check the list the center publishes or the priorities of the campaigns using Araguaney, which mark by category what is urgent, what is also accepted and what not to bring for now.",
            },
            {
              kind: "list",
              items: [
                "Bring new, sealed products with a distant expiry date.",
                "If you donate medicine, only what is requested, unopened and with at least one year of shelf life, as WHO recommends.",
                "Keep items separated by type: one bag of rice, another of soap, not everything mixed.",
              ],
            },
          ],
        },
        {
          h2: "Volunteer where asked, and give blood only when asked",
          blocks: [
            {
              kind: "p",
              text: "Collection centers, food banks and shelters away from the disaster zone do need hands, especially after the first week. Sign up with the coordinator and come for the shift you are assigned. Work inside the zone (rescue, medical care, debris removal) is done by trained teams that have been called in.",
            },
            {
              kind: "p",
              text: "Blood works the same way: in the first days a huge number of donors show up at once, and blood has a short shelf life. Give when your local blood bank asks for it and, better yet, become a regular donor: reserves are built before a disaster, not during it.",
            },
          ],
        },
        {
          h2: "Share verified information, not rumors",
          blocks: [
            {
              kind: "p",
              text: "In an emergency a false message travels faster than aid. A made-up drop-off point collects donations that never leave; an outdated needs list floods centers with what is already in surplus.",
            },
            {
              kind: "list",
              items: [
                "Share only what comes from an identifiable source: emergency management, the center itself, the organization calling for help.",
                "Check the date. A list from three days ago may no longer apply.",
                "If you cannot confirm it, do not forward it. Asking is better than amplifying.",
                "Do not share personal details of victims or affected families.",
              ],
            },
          ],
        },
        {
          h2: "What not to do, even with good intentions",
          blocks: [
            {
              kind: "callout",
              tone: "warn",
              title: "What gets in the way most",
              text: "The humanitarian sector calls unsolicited donations the second disaster: piles of used clothing, perishable food and mixed boxes that take up warehouses, trucks and volunteers needed for something else.",
            },
            {
              kind: "list",
              items: [
                "Traveling to the affected area on your own. You use roads, food, water and fuel the response needs, and you may end up needing rescue yourself.",
                "Sending things nobody asked for: used clothing, perishables, opened medicine or medical samples.",
                "Packing boxes with a bit of everything. At the destination they have to be opened and sorted again.",
                "Spreading drop-off points or donation accounts without confirming they exist.",
                "Showing up at a center without first checking what it needs.",
              ],
            },
          ],
        },
        {
          h2: "Help that lasts beyond the first week",
          blocks: [
            {
              kind: "p",
              text: "Attention fades with the news, but rebuilding takes months or years. When donations drop is exactly when organizations have to plan housing, health, schools and jobs. The most appreciated help is the help that keeps coming when nobody is talking about it anymore.",
            },
            {
              kind: "list",
              items: [
                "Set up a recurring donation to an organization that stays in the area.",
                "Offer volunteer shifts in the third or fourth week, when almost nobody goes.",
                "If you have a useful trade (logistics, health, construction, accounting), offer it to an established organization instead of going on your own.",
                "Check what is missing again every so often: needs change as recovery moves forward.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "How can I help disaster victims?",
          a: "The most useful thing is usually to give money to established organizations already working in the area. Donating goods only when organized centers ask for them, volunteering where you are called and sharing verified information also help.",
        },
        {
          q: "How can I help in a natural disaster if I live far away?",
          a: "Give to organizations with a track record, take what is being requested to a collection center, or sign up to volunteer at one. Do not travel to the area on your own.",
        },
        {
          q: "Is it better to donate money or goods after a disaster?",
          a: "Money to established organizations is more flexible: they buy what is missing, when it is missing and near the area. Goods help if they are exactly what an organized center is asking for.",
        },
        {
          q: "What should I not do when trying to help in a disaster?",
          a: "Do not go to the area unless you are called, do not send things nobody asked for (used clothing, perishables, opened medicine) and do not share drop-off points without confirming they exist.",
        },
        {
          q: "Should I give blood after a disaster?",
          a: "Only when blood banks ask for it. Blood expires quickly and in the first days more donors usually show up than can be served; being a regular donor helps more.",
        },
      ],
      sources: [{ label: "WHO: Guidelines for medicine donations (2010)", url: "https://www.who.int/publications/i/item/9789241501989" }],
    },
    pt: {
      title: "Como ajudar depois de um desastre (sem atrapalhar)",
      description:
        "Como ajudar os atingidos por um desastre natural: as formas de ajuda da mais à menos útil, o que evitar e como seguir ajudando depois da primeira semana.",
      shortTitle: "Como ajudar depois de um desastre",
      cardDesc:
        "As formas de ajudar em ordem de utilidade, o que não fazer mesmo com boa intenção e a ajuda que continua fazendo falta quando as câmeras vão embora.",
      intro:
        "A forma mais útil de ajudar depois de um desastre costuma ser doar dinheiro para organizações sérias que já atuam na região; em seguida, doar em espécie só o que os centros de coleta organizados pedem, ser voluntário onde há convocação e compartilhar informação verificada. O que mais atrapalha é ir por conta própria até a área atingida, mandar o que ninguém pediu e espalhar pontos de arrecadação sem confirmação.",
      sections: [
        {
          h2: "As formas de ajudar, da mais à menos útil",
          blocks: [
            {
              kind: "p",
              text: "Toda ajuda nasce de boa intenção, mas nem toda ajuda rende igual. O que decide se algo serve é se atende a uma necessidade confirmada e se chega por um caminho que já está organizado para receber.",
            },
            {
              kind: "table",
              head: ["Forma de ajudar", "Por que funciona", "Quando"],
              rows: [
                ["Dinheiro para organizações sérias", "Compram o que falta, perto da região e na hora certa", "Desde o primeiro dia e por meses"],
                ["Doação em espécie a centros organizados", "Cobre faltas concretas se você doa o que é pedido", "Quando o centro divulga o que está faltando"],
                ["Voluntariado", "Leva mãos para onde há trabalho", "Onde e quando há convocação"],
                ["Doar sangue", "Salva vidas se coincide com a demanda", "Só quando os hemocentros chamam"],
                ["Compartilhar informação verificada", "Organiza a ajuda dos outros", "Sempre, com a fonte à vista"],
              ],
            },
          ],
        },
        {
          h2: "Dinheiro para organizações sérias",
          blocks: [
            {
              kind: "p",
              text: "Parece menos pessoal do que levar uma caixa, mas o dinheiro é a ajuda mais flexível: a organização compra exatamente o que falta, quando falta, muitas vezes perto da área atingida, sem pagar frete nem ocupar voluntários com triagem. Comprar na região também ajuda a economia local a voltar a girar.",
            },
            {
              kind: "list",
              items: [
                "Escolha organizações com histórico e presença anterior na região ou em emergências parecidas.",
                "Veja se publicam relatórios sobre como usam o que recebem.",
                "Doe pelos canais oficiais da organização, nunca para chaves Pix ou contas pessoais que circulam em mensagens.",
                "Desconfie de campanhas novas que pressionam pela urgência e não dizem quem está por trás.",
              ],
            },
          ],
        },
        {
          h2: "Doação em espécie, só por centros organizados e conforme o que falta",
          blocks: [
            {
              kind: "p",
              text: "Doações em espécie servem quando cobrem uma falta concreta e chegam a um centro capaz de registrar, embalar e enviar. Antes de comprar, confira a lista que o centro divulga ou as prioridades das campanhas que usam o Araguaney, que indicam por categoria o que é urgente, o que também é recebido e o que não trazer por enquanto.",
            },
            {
              kind: "list",
              items: [
                "Leve produtos novos, lacrados e com validade longa.",
                "Se for doar medicamentos, só os que estão sendo pedidos, fechados e com pelo menos um ano de validade, como recomenda a OMS.",
                "Separe por tipo: uma sacola de arroz, outra de sabonetes, nada misturado.",
              ],
            },
          ],
        },
        {
          h2: "Voluntariado onde pedem, e sangue só quando pedem",
          blocks: [
            {
              kind: "p",
              text: "Centros de coleta, bancos de alimentos e abrigos longe da área atingida precisam, sim, de mãos, principalmente depois da primeira semana. Faça o cadastro com a coordenação e vá no turno combinado. O trabalho dentro da área (resgate, atendimento médico, retirada de entulho) é feito por equipes treinadas e convocadas.",
            },
            {
              kind: "p",
              text: "Com o sangue acontece algo parecido: nos primeiros dias aparecem muitos doadores ao mesmo tempo, e o sangue tem validade curta. Doe quando o hemocentro da sua cidade pedir e, melhor ainda, torne-se doador regular: os estoques se formam antes do desastre, não durante.",
            },
          ],
        },
        {
          h2: "Compartilhe informação verificada, não boatos",
          blocks: [
            {
              kind: "p",
              text: "Numa emergência, uma mensagem falsa corre mais rápido que a ajuda. Um ponto de arrecadação inventado recebe doações que nunca saem; uma lista de necessidades antiga enche os centros do que já sobra.",
            },
            {
              kind: "list",
              items: [
                "Compartilhe só o que vem de uma fonte identificável: a Defesa Civil, o próprio centro, a organização que convoca.",
                "Repare na data. Uma lista de três dias atrás pode não valer mais.",
                "Se não consegue confirmar, não encaminhe. Perguntar é melhor do que espalhar.",
                "Não compartilhe dados pessoais de vítimas nem de famílias atingidas.",
              ],
            },
          ],
        },
        {
          h2: "O que não fazer, mesmo com boa intenção",
          blocks: [
            {
              kind: "callout",
              tone: "warn",
              title: "O que mais atrapalha",
              text: "O setor humanitário chama as doações não solicitadas de segundo desastre: montanhas de roupa usada, comida perecível e caixas misturadas que ocupam depósitos, caminhões e voluntários que faziam falta em outra tarefa.",
            },
            {
              kind: "list",
              items: [
                "Ir por conta própria até a área atingida. Você ocupa estradas, comida, água e combustível de que a resposta precisa, e pode acabar precisando de resgate.",
                "Mandar o que ninguém pediu: roupa usada, perecíveis, medicamentos abertos ou amostras grátis.",
                "Montar caixas com um pouco de tudo. No destino, elas precisam ser abertas e triadas de novo.",
                "Espalhar pontos de arrecadação ou contas para doação sem confirmar que existem.",
                "Chegar a um centro para doar sem antes ver do que ele precisa.",
              ],
            },
          ],
        },
        {
          h2: "Ajuda que dura além da primeira semana",
          blocks: [
            {
              kind: "p",
              text: "A atenção vai embora com o noticiário, mas a reconstrução leva meses ou anos. É justamente quando as doações caem que as organizações precisam planejar moradia, saúde, escolas e trabalho. A ajuda mais bem-vinda é a que continua chegando quando ninguém mais fala do assunto.",
            },
            {
              kind: "list",
              items: [
                "Programe uma doação mensal para uma organização que permaneça na região.",
                "Ofereça turnos de voluntariado na terceira ou quarta semana, quando quase ninguém mais vai.",
                "Se você tem um ofício útil (logística, saúde, construção, contabilidade), ofereça a uma organização séria em vez de ir por conta própria.",
                "Volte a conferir o que está faltando de tempos em tempos: as necessidades mudam conforme a recuperação avança.",
              ],
            },
          ],
        },
      ],
      faq: [
        {
          q: "Como ajudar os atingidos por um desastre?",
          a: "O mais útil costuma ser doar dinheiro para organizações sérias que já atuam na região. Também ajuda doar em espécie só o que os centros organizados pedem, ser voluntário onde há convocação e compartilhar informação verificada.",
        },
        {
          q: "Como ajudar em um desastre natural se eu moro longe?",
          a: "Doe para organizações com histórico, leve a um centro de coleta o que ele está pedindo ou se cadastre como voluntário em um. Não viaje até a região por conta própria.",
        },
        {
          q: "É melhor doar dinheiro ou doações em espécie depois de um desastre?",
          a: "Dinheiro para organizações sérias é mais flexível: elas compram o que falta, quando falta e perto da região. Itens ajudam se forem exatamente o que um centro organizado está pedindo.",
        },
        {
          q: "O que não fazer para ajudar em uma enchente ou desastre?",
          a: "Não vá à área atingida sem convocação, não mande o que ninguém pediu (roupa usada, perecíveis, medicamentos abertos) e não espalhe pontos de arrecadação sem confirmar que existem.",
        },
        {
          q: "Vale a pena doar sangue depois de um desastre?",
          a: "Só quando os hemocentros pedem. O sangue vence rápido e, nos primeiros dias, costumam aparecer mais doadores do que dá para atender; ser doador regular ajuda mais.",
        },
      ],
      sources: [{ label: "OMS: Guidelines for medicine donations (2010)", url: "https://www.who.int/publications/i/item/9789241501989" }],
    },
  },
}
