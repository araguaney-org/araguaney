import type { LegalDoc } from "./types"
import { contactEmail } from "@/lib/seo"

// Aviso de Privacidade — tradução de cortesia (pt-BR) de privacy.es.ts, que é
// a versão de referência (marco da LFPDPPP, México). Manter a mesma
// estrutura, versão e data do original.

export const privacyPt: LegalDoc = {
  title: "Aviso de Privacidade",
  version: "1.3",
  updatedISO: "2026-12-26",
  updatedLabel: "26 de dezembro de 2026",
  versionLabel: "Versão",
  updatedPrefix: "Última atualização:",
  intro:
    "Este Aviso de Privacidade descreve quais dados pessoais tratamos, para quais finalidades e como você pode exercer seus direitos. Tratamos dados de dois grupos: as pessoas que operam a plataforma (coordenadores, voluntários e administradores) e, quando assim decidem, as pessoas doadoras que pedem para ficar registradas. O Araguaney continua sem coletar dados de beneficiários finais, e a doação anônima continua sendo a regra: registrar o doador é sempre opcional.",
  sections: [
    {
      heading: "Responsável pelo tratamento",
      blocks: [
        "O responsável pelo tratamento dos seus dados pessoais é o projeto Araguaney (\"Araguaney\", \"a plataforma\", \"nós\"), uma iniciativa sem fins lucrativos para a coordenação de centros de coleta de ajuda humanitária.",
        "Na data deste aviso, não existe uma pessoa jurídica associada ao projeto: o responsável pelo tratamento é Antony Delgado Casanova, titular do projeto, que atende pessoalmente as solicitações de privacidade por meio do e-mail indicado abaixo e na seção de Direitos ARCO. Se no futuro for constituída uma pessoa jurídica, este aviso será atualizado com sua razão social e domicílio fiscal.",
        `Para qualquer assunto relacionado aos seus dados pessoais ou a este aviso, entre em contato conosco em: ${contactEmail("privacidad")}`,
      ],
    },
    {
      heading: "Dados pessoais que coletamos",
      blocks: [
        "Coletamos apenas os dados necessários para cadastrar e operar a sua conta dentro de um centro de coleta. São eles:",
        {
          table: {
            head: ["Dado", "Para quê"],
            rows: [
              ["Nome e nome de usuário", "Identificar você dentro da plataforma e nos registros de atividade."],
              ["E-mail", "Autenticação, convites e comunicações operacionais (p. ex., redefinição de senha)."],
              ["Senha", "É armazenada apenas cifrada (hash); nunca em texto claro e nunca a conhecemos."],
              ["Foto de perfil (opcional)", "Somente se você decidir enviá-la; é exibida no seu perfil e no menu do aplicativo."],
              ["Endereço IP", "Segurança, prevenção de abuso, limites de taxa (rate limiting) e registros de auditoria."],
              ["Registros de atividade", "Ações que você realiza na plataforma (criar/lacrar caixas, fechar paletes, remessas etc.), com data, hora e usuário, para fins de rastreabilidade e auditoria."],
              ["Função, centro e campanhas", "Determinar o que você pode ver e fazer dentro da plataforma (controle de acesso)."],
            ],
          },
        },
        {
          emphasis:
            "Não coletamos dados pessoais de beneficiários finais. A plataforma gerencia inventário de doações em espécie.",
        },
        "Dados de pessoas doadoras. A doação é anônima por padrão e assim permanece, a menos que a pessoa peça para ser registrada. Quando ela pede, o centro registra unicamente:",
        {
          table: {
            head: ["Tipo de doador", "Dados", "Obrigatórios"],
            rows: [
              ["Pessoa física", "Nome e sobrenome; e-mail e telefone, se desejar fornecê-los", "Apenas nome e sobrenome"],
              ["Pessoa jurídica (persona moral)", "Razão social, nome e sobrenome de quem entrega a doação, e-mail e telefone", "Todos"],
            ],
          },
        },
        "Esses dados são de controle interno do centro que os registra: não aparecem em nenhuma página pública, nem nas fichas de caixa ou palete acessíveis por código QR, nem são compartilhados com outros centros de coleta.",
        "Pessoas que registram sua doação on-line. Se você usar o formulário público para registrar o que vai doar antes de levá-lo a um centro, coletamos:",
        {
          table: {
            head: ["Dado", "Para quê", "Obrigatório"],
            rows: [
              ["Nome e sobrenome", "Que o centro saiba quem chega com a doação.", "Sim"],
              ["E-mail", "Confirmar que o registro é seu, enviar seu código QR e o link para modificar ou cancelar sua doação.", "Sim"],
              ["Telefone", "Apenas caso o centro precise entrar em contato com você.", "Não"],
              ["Descrição do que você vai doar", "Que o centro possa se preparar e verificar o que você traz sem registrá-lo novamente.", "Sim"],
              ["Centro e campanha que você escolhe", "Orientar sua doação. Não compromete você: você pode levá-la a qualquer outro centro.", "Não"],
              ["Fotos do que você vai doar", "Que o centro saiba o que esperar. Somente o centro que recebe sua doação as vê; nunca são publicadas nem aparecem na ficha do código QR.", "Não"],
            ],
          },
        },
        "Seu registro não existe para ninguém até que você confirme seu e-mail. Se você não o confirmar, ele é eliminado (ver \"Prazos de conservação\"). A ficha pública aberta pelo seu código QR mostra o status e o conteúdo da sua doação, nunca seu nome, seu e-mail nem seu telefone. Quando você entrega a doação, seus dados ficam visíveis para o centro que a recebe.",
      ],
    },
    {
      heading: "Finalidades do tratamento",
      blocks: [
        "Tratamos seus dados pessoais para as seguintes finalidades primárias, necessárias para prestar o serviço a você:",
        {
          list: [
            "Criar e administrar sua conta de usuário.",
            "Autenticar você e controlar seu acesso de acordo com sua função e seu centro.",
            "Permitir a operação da plataforma: registro de doações, lacre de caixas, paletes, remessas e manifestos.",
            "Permitir que você registre sua doação on-line antes de levá-la: confirmar seu e-mail, emitir seu código QR e fornecer o link para modificá-la ou cancelá-la.",
            "Garantir a segurança da plataforma: prevenção de fraude e abuso, limites de taxa e detecção de acessos indevidos.",
            "Manter registros de auditoria e rastreabilidade das operações.",
            "Enviar a você comunicações operacionais e de serviço (convite, redefinição de senha, notificações do sistema).",
          ],
        },
        "Não utilizamos seus dados para fins de marketing nem os vendemos a terceiros.",
      ],
    },
    {
      heading: "Tratamento de IP e registros de auditoria",
      blocks: [
        "Por se tratar de uma plataforma que coordena ajuda humanitária em um contexto sensível, aplicamos medidas de segurança reforçadas. Em particular, registramos seu endereço IP e as ações que você realiza, associadas ao seu usuário, data e hora.",
        "Esses registros são utilizados exclusivamente para fins de segurança, prevenção de abuso e auditoria. Não são empregados para elaborar perfis comerciais.",
        "Os registros de auditoria e de eventos são conservados enquanto forem necessários para garantir a rastreabilidade e a segurança das operações da plataforma. Quando você solicitar o cancelamento da sua conta, eliminaremos ou anonimizaremos seus dados pessoais, exceto aqueles que devamos conservar por razões legais ou de segurança, pelo tempo estritamente necessário.",
      ],
    },
    {
      heading: "Transferências e encarregados",
      blocks: [
        "Para operar a plataforma, contamos com fornecedores de tecnologia que atuam como encarregados do tratamento em nome do Araguaney. Esses fornecedores processam dados unicamente para nos prestar seu serviço e sob obrigações de confidencialidade. Alguns estão localizados fora do México (principalmente nos Estados Unidos):",
        {
          table: {
            head: ["Fornecedor", "Serviço", "Dados que processa"],
            rows: [
              ["Vercel", "Hospedagem do site (frontend)", "Endereço IP, registros de acesso"],
              ["Railway", "Hospedagem do backend e do banco de dados", "Todos os dados de conta e de operação"],
              ["Cloudflare", "Rede de distribuição, segurança (WAF/DNS), verificação antiabuso (Turnstile) e armazenamento de arquivos (R2)", "Endereço IP, tráfego, exportações e anexos de mensagens"],
              ["Resend", "Envio de e-mails transacionais", "E-mail e nome"],
              ["Cloudinary", "Armazenamento de fotos de perfil (somente se você enviar uma)", "Imagem de perfil"],
              ["Google (opcional)", "Login (OAuth) e análise apenas em páginas públicas de divulgação — nunca dentro do painel", "Dados de autenticação / métricas anônimas de navegação pública"],
              ["Sentry (opcional)", "Registro de erros para diagnóstico técnico", "Contexto técnico do erro, possível endereço IP"],
              ["Fornecedor de IA — OpenAI (Estados Unidos)", "Assistência no registro e na coordenação: interpretar o texto de uma doação, ler os dados impressos em um rótulo de medicamento e associar uma solicitação ao estoque disponível", "O texto da linha de doação, a foto do rótulo ou o texto de uma solicitação"],
            ],
          },
        },
        "A assistência por inteligência artificial vem desativada por padrão e é ativada por decisão de quem opera a plataforma. Quando está ativa, o texto de uma linha de doação, a foto de um rótulo ou o texto de uma solicitação são enviados a um fornecedor externo para serem interpretados. Esse envio ocorre unicamente a partir do painel, com sessão iniciada, e nunca a partir de uma página pública: o que você escreve ao pré-registrar uma doação é guardado tal como está e não é enviado a nenhum fornecedor de IA.",
        "Uma foto de rótulo pode conter dados pessoais de forma incidental (por exemplo, se aparecer uma receita ou um nome no enquadramento). Pedimos que você enquadre apenas a caixa do produto. O fornecedor processa a imagem para responder e não a utiliza para treinar seus modelos; o resultado é conservado em cache por um prazo breve e é eliminado junto com a doação, de acordo com os prazos desta seção.",
        "Nesta implantação, o fornecedor é a OpenAI (OpenAI, L.L.C., Estados Unidos), que processa os dados para responder e, conforme suas condições para a API, não os utiliza para treinar seus modelos. Outras implantações do software podem configurar um fornecedor diferente ou um modelo local sem transferência; se tiver dúvidas sobre o fornecedor vigente, você pode escrever para o e-mail de contato deste aviso.",
        "O resumo nacional assistido por IA é gerado unicamente a partir de números agregados (totais por categoria, centro ou campanha) e não inclui dados pessoais.",
        "As consultas a catálogos de referência (OMS, UNSPSC, IFRC/ICRC, IOM, GS1, COFEPRIS, RxNorm, Open Food Facts) são realizadas unicamente com dados de produto (p. ex., um código de barras) e não incluem dados pessoais.",
        "Não realizamos transferências dos seus dados pessoais a terceiros distintos desses encarregados, salvo por requisição de autoridade competente, de acordo com a lei.",
      ],
    },
    {
      heading: "Cookies e tecnologias de sessão",
      blocks: [
        "Dentro do painel do aplicativo, usamos apenas cookies estritamente necessários para o seu funcionamento:",
        {
          list: [
            "Cookie de sessão (autenticação) — mantém sua sessão iniciada.",
            "Cookie de proteção CSRF — previne ataques de falsificação de solicitação.",
            "Cookie de idioma — lembra sua preferência de idioma (espanhol, inglês ou português).",
          ],
        },
        "Não utilizamos cookies de rastreamento nem de publicidade no painel autenticado. Nas páginas públicas de divulgação, podemos usar análise web para medir visitas de forma agregada; essa análise não é carregada dentro do painel nem do studio.",
      ],
    },
    {
      heading: "Prazos de conservação",
      blocks: [
        "Conservamos cada tipo de dado apenas enquanto for necessário para a finalidade que o originou. Estes são os prazos vigentes:",
        {
          table: {
            head: ["Dado", "Prazo", "O que acontece ao vencer"],
            rows: [
              ["Dados da sua conta (nome, e-mail, foto)", "Enquanto a conta existir", "São eliminados quando você exclui sua conta ou quando seu centro a desativa"],
              ["Registros de auditoria (IP, ação, data)", "90 dias", "São apagados automaticamente todas as noites"],
              ["Anexos de mensagens", "90 dias", "O arquivo é eliminado do armazenamento automaticamente"],
              ["Arquivos de exportação (manifestos, relatórios)", "1 hora", "São eliminados após o download; 24 horas se a geração falhou"],
              ["Registros de falhas no envio de e-mail", "90 dias", "São apagados automaticamente"],
              ["Dados de pessoas doadoras registradas (nome, razão social, e-mail, telefone)", "Enquanto o centro os conservar", "São eliminados a pedido da pessoa doadora ou quando o centro os desativa"],
              ["Doação pré-registrada on-line que você nunca confirmou por e-mail", "7 dias a partir do último e-mail de confirmação que enviamos a você", "A doação vence e seus dados de contato são eliminados, a menos que você tenha outra doação pendente ou já entregue"],
              ["Fotos que você envia para a sua doação", "Enquanto durar a doação", "São eliminadas do armazenamento quando você as remove, quando cancela sua doação ou quando seu registro vence sem confirmação"],
              ["Link para gerenciar sua doação pré-registrada", "30 dias", "O link deixa de funcionar e é eliminado da nossa base; também é eliminado assim que você entrega a doação"],
              ["Solicitação para participar de um centro por meio do seu link de convite (nome e e-mail)", "7 dias se você nunca confirmar seu e-mail; 30 dias depois que a coordenação a aprovar ou recusar", "A solicitação é excluída automaticamente. Se foi aprovada, seus dados continuam na sua conta, com o prazo dos dados de conta"],
              ["Solicitação para abrir um centro de coleta (nome, e-mail e telefone de contato)", "7 dias se você nunca confirmar seu e-mail; 90 dias depois que a administração a recusar", "A solicitação é excluída automaticamente. Se foi aprovada, é mantida como registro de como o centro nasceu, e seus dados de contato passam para a sua conta, com o prazo dos dados de conta"],
              ["Eventos de inventário (quem lacrou uma caixa, fechou um palete ou despachou uma remessa)", "Indefinido", "Não são eliminados: sustentam a rastreabilidade da ajuda enviada"],
            ],
          },
        },
        "Os eventos de inventário merecem um esclarecimento. Eles são a razão de ser da plataforma: permitem saber o que continha cada caixa e quem a preparou, que é o que uma remessa humanitária deve poder demonstrar perante a autoridade aduaneira. Por isso, não são apagados. Quando você exclui sua conta, esses eventos são conservados, mas deixam de identificar você: seu nome e seu e-mail desaparecem, e resta apenas um identificador que já não permite reconhecer você.",
        "O pré-registro de doações também merece um esclarecimento. Se você preencher o formulário público e nunca confirmar seu e-mail, não temos como saber que esses dados são seus: deixamos que vençam e os eliminamos. Se você confirmar e entregar a doação, seus dados ficam vinculados ao que você entregou, porque o centro precisa poder dizer de onde veio cada caixa.",
        "Não eliminamos contas automaticamente por inatividade. O voluntariado humanitário é intermitente e uma pessoa pode voltar meses depois, diante de uma nova emergência, e precisar do seu acesso. Cabe à coordenação de cada centro desativar quem já não faz parte dele, e a cada pessoa excluir sua conta quando desejar.",
      ],
    },
    {
      heading: "Direitos ARCO e revogação do consentimento",
      blocks: [
        "Como titular dos seus dados pessoais, você tem o direito de Acessá-los, Retificá-los quando forem inexatos, Cancelá-los quando considerar que não são necessários para as finalidades indicadas e de se Opor ao seu tratamento (direitos ARCO). Você também pode revogar o consentimento que nos tenha concedido.",
        "Você pode exercer o cancelamento por conta própria, a qualquer momento, em Configurações no seu painel: a opção \"Excluir minha conta\" apaga de forma permanente seu nome, e-mail, foto e dados de acesso. O registro de quais caixas você lacrou ou quais remessas despachou é conservado sem o seu nome, porque a rastreabilidade do inventário não pode ser rompida; ele permanece como um identificador que já não permite reconhecer você.",
        "Para exercer qualquer um desses direitos, ou se preferir que o façamos por você, envie sua solicitação para o e-mail:",
        {
          emphasis:
            `${contactEmail("privacidad")} — Inclua seu nome, o e-mail associado à sua conta e uma descrição clara da sua solicitação. Responderemos em um prazo máximo de 20 dias úteis.`,
        },
        "Alguns dados — como certos registros de auditoria — podem ser conservados por razões legais ou de segurança mesmo após uma solicitação de cancelamento, pelo tempo estritamente necessário. Informaremos você se for o caso.",
      ],
    },
    {
      heading: "Segurança da informação",
      blocks: [
        "Aplicamos medidas de segurança administrativas, técnicas e físicas razoáveis para proteger seus dados: criptografia em trânsito, armazenamento cifrado de senhas, controle de acesso por função, limites de taxa, verificação antiabuso e registros de auditoria. Nenhum sistema é infalível; em caso de uma violação que afete de forma significativa seus dados, notificaremos você de acordo com a lei.",
      ],
    },
    {
      heading: "Alterações neste aviso",
      blocks: [
        "Podemos atualizar este Aviso de Privacidade para refletir mudanças na plataforma, em nossos fornecedores ou na regulamentação aplicável. Cada versão traz um número e uma data de última atualização visíveis no início deste documento.",
        "Quando a alteração for substancial, notificaremos você pelos meios disponíveis (p. ex., ao iniciar sessão ou por e-mail) e, quando cabível, solicitaremos que aceite novamente os termos. A versão vigente estará sempre publicada nesta página.",
      ],
    },
  ],
}
