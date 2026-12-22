---
title: "Conexão e erros"
description: "O que acontece quando a rede cai ou o servidor reinicia, e o que significa cada status na barra superior."
published: 2026-12-07
order: 14
feature: errors
questions:
  - question: "Não deu certo. E agora?"
    answer: "Tente a ação de novo. Se continuar acontecendo, recarregue a página."
---

Recarregar a página ou ficar sem rede por pouco tempo não faz você perder o lugar. A sala se reconecta sozinha e mantém por dois minutos o lugar de quem está sem conexão, com a carta dele.

<figure><img src="/docs/img/reconnecting.webp" alt="Uma sala que perdeu a conexão: um aviso diz Conexão perdida, seu lugar e seu voto são mantidos, e a barra superior mostra Reconectando" width="1280" height="660" loading="lazy" /></figure>

| Status | O que fazer |
|-|-|
| **Ao vivo** | Nada |
| **Conectando** | Aguarde um instante; se não mudar, veja abaixo |
| **Reconectando** | Aguarde; seu lugar e seu voto são mantidos, e uma carta marcada **Ainda não enviado** é enviada quando a conexão voltar |
| **Reiniciando** | Aguarde; o servidor está sendo atualizado |
| **Desatualizada** | Selecione **Recarregar página** |
| **Bloqueada** | Digite a senha ou abra o link de convite |
| **Removido** | Alguém retirou você; **Sentar de novo** |
| **Sem lugar** | Você ficou fora por mais tempo do que a sala guarda um lugar; **Sentar de novo** |

## Se ficar em Conectando

Se a barra superior ficar em **Conectando**, tente estes passos em ordem.

1. Recarregue a página.
2. Tente outra rede, por exemplo o ponto de acesso do seu celular.
3. Se a sala abrir ali, sua primeira rede bloqueia WebSockets, a conexão ao vivo de que uma sala precisa. Peça à equipe de TI para permitir conexões WebSocket com free-planning-poker.com.

## Relatórios de erro

Quando a página encontra um erro, ela o relata ao servidor. O relatório não contém nome, voto, sala, tópico nem senha. Saiba mais na [política de privacidade](/privacy).
