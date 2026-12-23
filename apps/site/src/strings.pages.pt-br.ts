// About, contact and self-hosting in Brazilian Portuguese, in the terms of docs/v9/glossary-i18n.md (você). A draft until
// a speaker has read it (data/landing-languages.ts). The facts and the links are the English words' (strings.pages.ts);
// change them together. Commands, file names and settings stay as they are.
import type { PageWords } from './strings.pages.ts'

export const page: PageWords = {
  about: {
    title: 'Sobre o projeto',
    description:
      'Johannes Krumm mantém o Free Planning Poker. Por que o projeto existe, como as páginas do site são escritas e verificadas e como contribuir.',
    headline: 'O mantenedor do Free Planning Poker',
    lead: 'Quem constrói o Free Planning Poker, como as páginas deste site são escritas e verificadas e como você pode ajudar.',
    intro:
      'Eu sou Johannes Krumm e desenvolvo e mantenho o Free Planning Poker. Ele é grátis, de código aberto e sem fins comerciais, e eu o mantenho como pessoa física. Meu código está em [github.com/jkrumm](https://github.com/jkrumm).',
    why: {
      heading: 'A ideia por trás do projeto',
      text: 'Um time que quer estimar junto deveria precisar só de um link, não de um cadastro. Você abre uma sala, compartilha o link e estima: sem conta, sem anúncios, sem limite de rodadas nem de salas. O projeto começou em fevereiro de 2023. Eu mesmo pago os servidores, e ele será sempre grátis.',
    },
    writing: {
      heading: 'Escrita e verificação',
      text: 'Agentes de programação com IA escrevem boa parte do código e redigem boa parte dos textos deste site. Eu defino a direção e respondo pelo que é publicado aqui.',
      items: [
        'Os verbetes do glossário e as comparações listam suas fontes com a data em que cada uma foi lida.',
        'Testes automatizados rodam a cada mudança, entre eles um que falha quando há um link quebrado entre as páginas do próprio site.',
        'Se algo estiver errado, [escreva para mim pelo formulário de contato](/contact) e eu corrijo.',
      ],
    },
    code: {
      heading: 'O repositório',
      text: 'A sala, a API e este site estão em um único repositório, [jkrumm/free-planning-poker](https://github.com/jkrumm/free-planning-poker), sob a licença [AGPLv3](/imprint#license). Você pode [rodar tudo por conta própria](/self-hosting). [Como é feito](/how-it-is-built) mostra as regras e o simulador em ação, em inglês.',
    },
    contribute: {
      heading: 'Como contribuir',
      text: 'Relate um erro ou dê uma sugestão em uma [issue no GitHub](https://github.com/jkrumm/free-planning-poker/issues). Abra uma antes de uma mudança maior. O [guia de desenvolvimento](https://github.com/jkrumm/free-planning-poker/blob/master/docs/development.md#contributing) lista as etapas pelas quais uma mudança passa.',
    },
  },
  contact: {
    title: 'Contato',
    description:
      'Dúvidas, sugestões ou feedback sobre o Free Planning Poker: escreva ao mantenedor por este formulário ou abra uma issue no GitHub.',
    heading: 'Contato',
    intro: 'Tem alguma dúvida, sugestão ou feedback? Vou adorar saber o que você pensa!',
    contribute:
      'O Free Planning Poker é um projeto de código aberto, e contribuições da comunidade são muito bem-vindas. Se quiser ajudar, fale comigo ou crie uma issue no GitHub.',
    issue: 'Criar issue no GitHub',
    name: { label: 'Nome', placeholder: 'Seu nome' },
    email: { label: 'E-mail', placeholder: 'Seu e-mail' },
    subject: { label: 'Assunto', placeholder: 'Assunto' },
    message: { label: 'Mensagem', placeholder: 'Sua mensagem' },
    send: 'Enviar mensagem',
    status: {
      sending: 'Enviando sua mensagem…',
      sent: 'E-mail enviado. Obrigado pela mensagem, respondo assim que possível.',
      invalid: 'E-mail não enviado: confira os campos e tente de novo.',
      busy: 'E-mail não enviado: muitas mensagens em pouco tempo. Tente de novo em alguns minutos.',
      unavailable:
        'E-mail não enviado: algo deu errado, tente de novo mais tarde. Você também pode criar uma issue no GitHub (link acima).',
    },
    privacy:
      'O que o formulário envia, e para quem, está descrito na [página de privacidade](/privacy#contact-form).',
  },
  selfHosting: {
    title: 'Hospedagem própria',
    description:
      'Rode o Free Planning Poker na sua própria máquina com um arquivo compose: a imagem publicada e o PostgreSQL, iniciados com poucos comandos.',
    heading: 'Hospedagem própria',
    intro:
      'O Free Planning Poker é de código aberto (AGPLv3). A sala, a API e o banco de dados rodam a partir de um único arquivo compose: a imagem publicada do app e um contêiner do PostgreSQL 18 com um volume para os dados. Um workflow executa os passos desta página em uma máquina limpa todas as noites, então os comandos abaixo são os que funcionam.',
    needs: {
      heading: 'Do que você precisa',
      items: [
        'Docker com Compose v2, o comando `docker compose`, em Linux com um processador amd64.',
        '`curl` e `openssl` para os comandos abaixo; cerca de 1 GB de memória para os dois contêineres.',
      ],
    },
    start: {
      heading: 'Como iniciar',
      intro:
        'Os comandos baixam o arquivo compose e as configurações de exemplo, gravam dois segredos gerados em `.env` e iniciam os dois contêineres. Eles esperam até que ambos estejam saudáveis.',
      open: 'Depois, abra [http://localhost:7740/room](http://localhost:7740/room), crie uma sala e compartilhe o link. As salas ficam no volume Docker `free-planning-poker_postgres-data`, então sobrevivem a uma reinicialização da máquina.',
      secrets:
        'Sem os dois segredos, o `docker compose up` para e informa qual está faltando. Todas as outras configurações têm um valor padrão; o `.env.example` lista cada uma com o que acontece quando ela não é definida. Os arquivos estão na [pasta deploy](https://github.com/jkrumm/free-planning-poker/tree/master/deploy) do repositório.',
    },
    domain: {
      heading: 'Seu próprio domínio',
      text: 'A porta é publicada somente nesta máquina. Para acessá-la de outras máquinas, coloque um proxy reverso na frente dela ou defina `FPP_BIND=0.0.0.0` em `.env`. Depois, defina `ALLOWED_ORIGINS` com o endereço que as pessoas digitam, por exemplo `https://poker.example.com`: a sala recusa um navegador cuja origem não esteja na lista. Atrás de um proxy que informa o endereço do cliente em um cabeçalho, indique o nome do cabeçalho em `CLIENT_IP_HEADER`.',
    },
    update: {
      heading: 'Como atualizar',
      text: 'A imagem é `ghcr.io/jkrumm/free-planning-poker`. `latest` é o build mais recente da branch principal, `9.0.0` e semelhantes são versões lançadas, e `sha-` seguido dos sete primeiros caracteres de um commit corresponde a esse commit. Defina `FPP_IMAGE` em `.env` para ficar em uma delas. O banco de dados é migrado quando o novo contêiner inicia.',
    },
    backup: {
      heading: 'Backup e restauração',
      text: 'Faça o backup com um dump do banco de dados, não com uma cópia do volume: uma cópia feita enquanto o PostgreSQL está rodando pode não ser legível. O dump é um único arquivo compactado.',
      restore: 'Para restaurar, pare o app, carregue o dump e inicie o app de novo.',
    },
    more: 'Cada recurso da sala está descrito na [documentação](/docs). O código está no [repositório no GitHub](https://github.com/jkrumm/free-planning-poker).',
    notIncluded: {
      heading: 'O que não está incluído',
      items: [
        '**Um proxy TLS.** O app fala HTTP sem criptografia. Coloque o Caddy, o nginx, o Traefik ou o balanceador de carga da sua nuvem na frente dele e mantenha o upgrade para WebSocket ativado.',
        '**Analytics.** A imagem não envia nada ao Umami nem a qualquer outro servidor de analytics, e nenhum roda junto com ela.',
        '**Telemetria.** Fica desligada até você apontar `OTEL_EXPORTER_OTLP_ENDPOINT` para o seu próprio coletor OpenTelemetry, que você mesmo mantém.',
        '**E-mail para o formulário de contato.** O formulário responde que está indisponível até você definir um gateway de e-mail em `.env`.',
        '**Uma imagem para arm64.** A imagem publicada é somente para amd64.',
      ],
    },
  },
}
