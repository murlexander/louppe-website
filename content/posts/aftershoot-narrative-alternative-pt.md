O Aftershoot e o Narrative (antes Narrative Select) selecionam fotos com IA. Eles apontam piscadas e fotos sem nitidez, agrupam fotos parecidas, e escolhem ou classificam as fotos por você, em um plano mensal ou anual. O Louppe é um app gratuito e de código aberto para Mac que segue o outro caminho. Você olha cada foto e decide por conta própria, com realce de foco, grupos de duplicatas e sequências de disparos, e avanço automático para a próxima foto depois de cada decisão

Eu faço o Louppe, então esta comparação vem de um dos lados. Os dados do Aftershoot vêm da [página inicial](https://aftershoot.com/), da [página de seleção](https://aftershoot.com/selects/), da [página de edição](https://aftershoot.com/edit/), e da [página de downloads](https://aftershoot.com/downloads/). Os dados do Narrative vêm da [página de seleção](https://narrative.so/select), da [página de preços](https://narrative.so/pricing), e dos [requisitos de sistema](https://help.narrative.so/en/articles/7337411-what-are-the-minimum-system-requirements-for-narrative). Todos foram consultados em 8 de dezembro de 2026. Os dados do Louppe correspondem à versão 1.16

## Louppe, Aftershoot, e Narrative lado a lado

| | Louppe | Aftershoot | Narrative |
| --- | --- | --- | --- |
| Preço da seleção | Grátis, com código-fonte sob licença MIT | US$ 10 por mês no plano anual, ou US$ 15 no mensal | A partir de US$ 10 por mês no plano anual, ou US$ 15 no mensal. Scenes e o ranking das fotos começam no plano Standard, a US$ 20 por mês no plano anual ou US$ 29 no mensal |
| Opção gratuita | O app inteiro | Teste de 30 dias com acesso completo | Teste gratuito do plano mais alto; sem plano gratuito permanente |
| Plataformas | Macs com Apple silicon e macOS 14 ou posterior | Mac (Intel e Apple silicon, macOS Catalina ou posterior) e Windows | macOS 12 ou posterior e Windows 11 |
| Quem escolhe | Você marca cada foto | A IA escolhe fotos até uma quantidade definida e aponta desfoque, olhos fechados, e duplicatas | A IA verifica olhos e foco; a partir do Standard, agrupa as fotos em Scenes e classifica cada uma dentro da sua Scene |
| Duplicatas e sequências de disparos | Agrupa duplicatas exatas, fotos provavelmente parecidas, e sequências de disparos no seu Mac; nunca as marca | A IA agrupa duplicatas | A partir do Standard, Scenes agrupa fotos parecidas do mesmo momento |
| Entrega ao Lightroom Classic | Arquivos XMP auxiliares com decisões, estrelas, e etiquetas de cor, ou Abrir com | Exporta as escolhidas com estrelas e etiquetas de cor | Envia as fotos selecionadas ao Lightroom Classic com um clique |
| Edição | Nenhuma | Edição com IA em um plano separado, a partir de US$ 30 por mês no plano anual | Edição com IA incluída nos planos a partir do Standard |
| Vídeo | Revisado junto com as fotos | Não mencionado nas páginas que consultei | Nenhum formato de vídeo na lista de arquivos compatíveis |

Os dois serviços dizem que processam as fotos no seu computador. O Narrative também envia fotos para Lightroom, Photoshop, e Capture One no Mac. Alguns recursos do Narrative precisam de Apple silicon e macOS 14

## Quando vale a pena pagar pela seleção com IA

Se você fotografa casamentos ou eventos, um único dia pode render milhares de fotos de pessoas. É aí que a seleção com IA vale o preço. Ela encontra olhos fechados, rostos fora de foco, e fotos quase idênticas mais rápido do que você. O Louppe não detecta rostos nem olhos e não ordena as fotos da melhor para a pior

Os dois serviços também editam. Se você quer uma única assinatura para selecionar e aplicar o seu estilo antes do Lightroom, o Louppe não oferece isso

## Quando escolher por conta própria funciona melhor

Alguns ensaios não têm um rosto para conferir: paisagem, rua, arquitetura, produto, ou um passeio com o celular. Em outros, as fotos diferem de um jeito que um algoritmo não consegue avaliar, como o momento, o gesto, ou a versão de que você gosta. Nesse caso, você já toma todas as decisões, e a tarefa é tomá-las rápido

O Louppe pode ser baixado grátis na [Mac App Store](https://apps.apple.com/app/louppe/id6820131477) ou no [GitHub](https://github.com/murlexander/louppe-media-culler), com código-fonte público sob licença MIT. Não há assinatura nem conta, e pastas locais funcionam offline

<!-- try-louppe -->

## Uma passada manual rápida no Louppe

1. Abra uma pasta, um cartão de memória, ou uma câmera conectada por USB. Pastas grandes abrem enquanto os detalhes carregam
2. Pressione **F** para Sim e **D** para Não. Por padrão, o Louppe passa para a próxima foto depois de cada decisão. Deixe as fotos duvidosas Sem marcação
3. Pressione **P** para o realce de foco e ver onde o foco caiu sem ampliar, e **S** para ver o 100% real
4. Em ensaios com muitas sequências de disparos, escolha **Ordenar → Grupos de revisão → Analisar pasta localmente** para revisar juntas as duplicatas exatas, as fotos provavelmente parecidas, e as sequências
5. Filtre por Sim, confira a pré-seleção na Grade, e abra Exportar para copiar as escolhidas ou gravar arquivos XMP auxiliares

Se você fotografa em RAW + JPEG, **Filtrar → Tratar RAW + JPEG correspondentes como uma única foto** faz uma decisão valer para os dois arquivos. Vídeo, áudio, e texto somente leitura podem dividir a mesma revisão, então os clipes de um ensaio não precisam de um segundo app

**Marcar Não nunca manda um arquivo para a Lixeira.** Limpar é um comando separado que envia os arquivos que você escolher para a Lixeira do macOS

## Entregue a seleção ao seu editor

Exportar → **Metadados (XMP)** grava decisões, estrelas, e etiquetas de cor em arquivos auxiliares para Lightroom Classic, Capture One, Adobe Bridge, ou darktable, e não altera os originais. No Lightroom Classic, escolha **Ler metadados dos arquivos** depois da gravação. **Arquivo → Abrir com** abre os originais escolhidos no Lightroom Classic, Capture One, Photoshop, ou Pré-Visualização. O [guia para selecionar fotos antes do Lightroom](/blog/cull-photos-mac-before-lightroom/) mostra o passo a passo

## Limites reais

- Só Apple silicon e macOS 14 ou posterior. Sem Macs Intel, Windows, ou iPad
- Sem pontuação por IA, e sem detecção de rostos ou de olhos. Você escolhe cada foto que fica
- Sem edição

Se você já paga pela seleção com IA, teste o Louppe em um ensaio sem pessoas e veja se uma passada manual demora mais do que conferir as escolhas da IA. Antes, você pode [ver a demonstração curta](/#review-demo)
