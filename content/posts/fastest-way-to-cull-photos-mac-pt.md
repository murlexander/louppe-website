A forma mais rápida de selecionar fotos no Louppe é marcar só as que você quer: pressione **F** em cada foto que vai manter, passe pelas outras, e depois deixe o Limpar mover o resto para a Lixeira. Você decide sobre cada foto que mantém e nunca para para descartar uma

O Louppe é um visualizador e organizador de fotos gratuito e de código aberto para Macs com Apple silicon e macOS 14 ou posterior. Ele revisa fotos e vídeos em pastas locais, offline, sem conta e sem importar nada para um catálogo. Estes passos usam o Louppe 1.16 e seus atalhos padrão

## O que significa “só as escolhidas”?

Só as escolhidas significa marcar Sim nas fotos que você quer e deixar o resto Sem marcação. Passar por uma foto exige uma tecla, assim como marcá-la Não, então por esse lado você não economiza toques. Você economiza uma decisão: nunca precisa se perguntar se uma foto é ruim o bastante para descartar

Sem marcação é um estado normal, não trabalho pendente. A barra de ferramentas conta suas escolhidas, como em **Item 12 de 340 · 18 Sim**, e só mostra uma contagem de Não quando há algo marcado Não. O Não continua disponível quando você precisar, por exemplo para descartar uma foto sobre a qual tem certeza enquanto continua olhando outras parecidas

## Como selecionar fotos marcando só as escolhidas?

Vídeos na mesma pasta recebem as mesmas decisões que as fotos

1. Copie o ensaio para uma pasta no Mac e mantenha um backup. Uma decisão de revisão não é um backup
2. Abra a pasta no Louppe ou solte-a no ícone do Dock. A Galeria mostra um item por vez
3. Pressione **F** para marcar uma foto como Sim. Com **Avançar após decidir** ativado em Ajustes → Geral, que é o padrão, o Louppe passa para o próximo item
4. Pressione **→** ou **Space** para passar por uma foto que você não quer. Ela fica Sem marcação. Em um vídeo, → avança na reprodução e Space reproduz, então pressione **L** para seguir
5. Mudou de ideia? Pressione **F** de novo em uma foto Sim para deixá-la Sem marcação. **⌘Z** também desfaz
6. Continue até o fim da pasta. O Louppe para no último item em vez de voltar ao início

Quando é fácil reconhecer as fotos boas, a Grade também economiza toques. Pressione **G**, selecione as fotos que você quer, e pressione **F** uma vez para marcar todas como Sim. Você não precisa passar pelas outras uma a uma

Em uma pasta com 17.000 fotos, em um Mac com M2 Pro e com uma tecla de seta pressionada, a foto seguinte aparece cerca de 10 ms depois de cada toque

<!-- try-louppe -->

## Como conferir suas escolhidas antes de limpar?

Filtre por Sem marcação e revise o que você deixou passar: junto com tudo que está marcado Não, é isso que o Limpar vai mover para a Lixeira. Pressione **⌘F**, escolha **Sem marcação** em Decisão, e pressione **G** para ver as fotos lado a lado na Grade

Se encontrar uma foto que quer manter, pressione **F**. Depois filtre por Sim e veja se ficou com várias fotos quase idênticas. Pressione **S** na Galeria para conferir o foco em 100% real

## Como o Limpar remove tudo que você não escolheu?

O Limpar move para a Lixeira do macOS todos os itens Não e Sem marcação no escopo e deixa os Sim onde estão, depois de uma confirmação com as duas contagens

1. Abra **Arquivo → Limpar** e confira o escopo: **Pasta atual** (ou **Arquivo inteiro** em Todas as mídias), **Filtrado**, ou **Selecionado**
2. Escolha **Mover Não e sem marcação para a Lixeira…**
3. Leia a confirmação. Ela mostra quantos itens estão marcados Não e quantos estão Sem marcação
4. Confirme. **⌘Z** restaura o lote enquanto a sessão estiver aberta e os arquivos ainda estiverem na Lixeira

Confira isto antes de confirmar:

- Estrelas e etiquetas de cor não protegem uma foto. Uma foto Sem marcação com cinco estrelas também vai para a Lixeira
- Um par RAW + JPEG com decisões Misto fica na pasta até você decidir
- Em uma pasta, nada é apagado permanentemente. Os arquivos vão para a Lixeira do macOS, que você mesmo esvazia. Uma câmera conectada por USB pode não permitir que um computador apague fotos. Se permitir, o Louppe copia cada foto para a Lixeira e depois a apaga da câmera, e **⌘Z** não consegue devolvê-la à câmera
- No Apple Photos, Limpar move os itens para Apagados. Primeiro o Louppe pergunta, depois o macOS também. Você pode recuperá-los no Fotos por cerca de 30 dias, mas não com **⌘Z**

Se preferir não mover nada, pule o Limpar. Pressione **E** para abrir Exportar: sem nada selecionado, ele começa com **Aprovadas (Sim)** do filtro atual. Escolha **Copiar** para colocar suas escolhidas em uma pasta nova e deixar a pasta de origem como estava

## Onde entram as estrelas e as etiquetas de cor?

Sim e Não respondem a uma única pergunta, se a foto fica, enquanto estrelas e etiquetas de cor descrevem as fotos que você manteve. Elas são independentes: cinco estrelas não marcam uma foto como Sim, e Sim não adiciona estrela

Estrelas (**1–5**, com **0** para limpar) e etiquetas de cor nunca avançam, então você pode classificar uma foto escolhida e continuar nela. Você também pode selecionar primeiro e classificar as fotos mantidas depois, quando elas entrarem no seu arquivo

Para selecionar uma pasta de novo desde o início, pressione **R** (**Editar → Limpar todas as decisões…**). Todos os itens no escopo da pasta atual ficam Sem marcação, e estrelas e etiquetas continuam. O Louppe pede confirmação acima de 15 itens, e **⌘Z** desfaz tudo em um passo

## Quais atalhos de teclado você precisa?

Marcar só as escolhidas pede duas teclas: **F** para escolher e **→** para seguir. Estes são os padrões; você pode mudá-los em **Ajustes → Atalhos de teclado**

| Tecla | O que faz |
| --- | --- |
| **F** | Marca Sim; pressione de novo para deixar Sem marcação |
| **D** | Marca Não; pressione de novo para deixar Sem marcação |
| **→ / ←** | Item seguinte / anterior; avança ou retrocede em vídeos na Galeria |
| **L / J** | Item seguinte / anterior, inclusive em vídeo |
| **Space** | Próxima foto; reproduz ou pausa vídeo e áudio |
| **G** | Alterna entre Galeria e Grade |
| **S** | Zoom em 100% real na Galeria |
| **⌘F** | Abre Filtrar |
| **E** | Abre Exportar |
| **Z / ⌘Z** | Desfaz a última ação de revisão ou de arquivo |

## Quando não vale a pena marcar só as escolhidas?

Marcar só as escolhidas funciona quando você confia na primeira olhada, porque o Limpar trata cada foto que você deixou passar como indesejada. Se você mantém a maior parte de um ensaio, faça o contrário: marque os poucos descartes como Não e escolha **Mover Não para a Lixeira…**, que não mexe nas fotos Sem marcação. Assim, uma foto que você deixou passar por engano fica na pasta

O Louppe não edita fotos nem escolhe por você o que manter, e não roda em Macs Intel nem no Windows. A versão para iPhone e iPad está [em beta](https://testflight.apple.com/join/tZEeJQRD)

Se você fotografa em RAW + JPEG, o [guia de RAW + JPEG](/blog/cull-raw-jpeg-pairs-mac/) explica o agrupamento. Se for editar em seguida, [copie suas escolhidas para Lightroom, Capture One, ou darktable](/blog/cull-photos-mac-before-lightroom/)
