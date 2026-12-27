Estou fazendo o Louppe para iPhone e iPad para poder conectar um cartão de memória ao celular, escolher as fotos e os vídeos bons, e importar só esses. Duas telas decidem se isso funciona, a grade e o visualizador em tela cheia. Aqui conto o que testei nas duas, o que descartei, e o que coloquei no lugar

O Louppe é um app gratuito para escolher quais fotos e vídeos manter. Hoje ele está no Mac, e o app para iPhone e iPad está a caminho. Ele ainda não foi lançado, então os detalhes podem mudar. As imagens abaixo são de versões de teste com as minhas próprias fotos. Onde os quadros parecem quase idênticos, são cópias levemente deslocadas de uma mesma foto, feitas para os testes

## Mostre primeiro a grade inteira

A primeira versão abria o cartão com as fotos semelhantes empilhadas, então 45 fotos e um vídeo viravam 16 miniaturas. Depois de testar no meu celular, não achei que precisasse disso, pelo menos não por padrão. Prefiro ver primeiro a grade inteira e depois decidir como filtrar e agrupar. As pilhas também erravam, porque o agrupamento muitas vezes dividia uma cena em várias

![Duas grades de fotos no iPhone. A da esquerda mostra 16 miniaturas com números pequenos nas fotos empilhadas, a da direita mostra todas as fotos e uma fileira de filtros](/media/2026-12-26-mobile/grid-stacks-and-plain.webp)

*À esquerda, uma versão anterior que abria com as fotos semelhantes empilhadas. Agora cada foto tem a sua própria miniatura*

O que me fazia falta era um jeito de filtrar. Agora a fileira acima da grade filtra por fotos, vídeos, ou tipo de arquivo, e pelo que está sem marcação, escolhido, ou descartado. O agrupamento continua ali para quando você quiser. Faça o gesto de pinça para mudar quantas fotos cabem em cada fileira, até chegar a uma só, e a grade vira um feed

## Faça voltar ser tão rápido quanto avançar

No Mac, muitas vezes alterno entre a próxima foto e a anterior para tirar duplicatas e fotos semelhantes. Eu queria o mesmo no celular, então voltar precisava ser tão rápido quanto avançar

A foto muda no mesmo lugar, sem animação de deslizamento, e o zoom fica no mesmo ponto. Em testes no simulador, a nova foto apareceu cerca de 40 milissegundos depois do toque, nas duas direções

![Dois quadros da mesma folha de outono com o mesmo zoom, a foto 1 de 46 à esquerda e a foto 2 de 46 à direita](/media/2026-12-26-mobile/same-spot.webp)

*A foto 1 e a foto 2 em uma versão anterior. O zoom fica na mesma folha*

Quando as fotos semelhantes estão agrupadas, duas delas também podem ficar lado a lado. **Only This** (só esta) mantém a que você escolhe e descarta as outras que você já olhou

![Duas fotos semelhantes de uma sombra em uma parede laranja, lado a lado no iPad, com os botões Yes, No, e Only This](/media/2026-12-26-mobile/two-shots.webp)

*Duas fotos semelhantes em um iPad mini*

<!-- try-louppe -->

## Teste mais de um jeito de manter ou descartar uma foto

O primeiro visualizador tinha dois botões embaixo da foto. Eles funcionavam bem, mas eram um pouco diretos, e eu não tinha certeza de que fossem a melhor escolha. Eu procurava algo criativo que continuasse minimalista, então a versão seguinte trouxe mais três jeitos para testar

- **Dial.** Uma faixa embaixo da foto tem um tracinho para cada foto. Deslize por ela para navegar, e empurre para cima para “sim” ou para baixo para “não”
- **Tap.** Toque no lado direito da foto para ir à próxima e no lado esquerdo para voltar. Empurre a foto para cima ou para baixo para marcá-la
- **Swipe.** Deslize a foto para o lado para navegar. Empurre-a para cima ou para baixo para marcá-la, e a próxima aparece

![Três visualizadores anteriores no iPhone. No primeiro um dedo empurra para baixo a partir da faixa para No, no segundo ele toca no lado direito, e no terceiro ele empurra a foto para cima para Yes](/media/2026-12-26-mobile/three-trials.webp)

*Dial, Tap, e Swipe em uma mesma versão anterior. O círculo cinza é o dedo*

Tap e Swipe duraram uma versão só. Mantive o Dial e os botões como dois modos, e depois juntei esses também, porque uma única tela com os dois é mais simples e mais fácil de entender. Um botão marca a foto e passa para a próxima, e pressionar um botão aceso tira a marca

![Um visualizador anterior só com os botões No e Yes, e o visualizador atual com uma faixa de tracinhos acima dos botões](/media/2026-12-26-mobile/buttons-then-both.webp)

*Os botões sozinhos em uma versão anterior, e a tela unificada à direita*

## Meça o gesto a partir de onde o dedo encosta

Os gestos foram o que mais precisou de tentativas, porque às vezes eu deslizava para cima ou para baixo e a foto mudava sem querer. O polegar costuma desviar para o lado quando começa o movimento, e o visualizador entendia isso como um passo para a próxima foto. Em uma simulação, aquela versão errava de 13 a 24 em cada 100 gestos

Agora uma foto que apareceu menos de 0,18 segundo antes do empurrão não conta, e o visualizador volta para a que você estava olhando. Depois dessa mudança, nenhum dos 2.160 gestos simulados deu errado. O custo é que um gesto muito diagonal muitas vezes não faz nada

O segundo problema era onde um empurrão podia começar. Ele só contava na faixa estreita, e o sim e o não também eram medidos a partir da faixa. Eu queria navegar e marcar de qualquer lugar, então agora a distância é medida a partir do ponto onde o dedo encostou

![Dois visualizadores no iPhone com áreas roxas desenhadas por cima. À esquerda só a faixa está roxa, à direita a área inteira da foto está](/media/2026-12-26-mobile/where-a-push-counted.webp)

*A área roxa mostra onde um empurrão podia começar em uma versão anterior, e onde pode começar agora*

Deslizar direto para baixo já fechava a foto, então para marcar em cima da foto é preciso primeiro deslizar para o lado. Sem tirar o dedo da tela, deslize até uma foto e depois empurre para cima cerca de 1 cm para “sim”, ou para baixo um pouco menos para “não”. A foto mostra o que vai acontecer antes de você levantar o dedo, e voltar o movimento cancela

![Diagrama de três trajetos do dedo. Para o lado e depois para cima dá um sinal verde de confirmação, para o lado e depois para baixo dá um X vermelho, e direto para baixo leva à grade](/media/2026-12-26-mobile/three-strokes.webp)

*O círculo cinza é onde o dedo encosta. Deslize e empurre para cima para “sim”, deslize e empurre para baixo para “não”, ou desça direto para voltar à grade*

<!-- try-louppe -->

## Tire coisas da tela

Marquei em vermelho, nas capturas de tela, o que eu queria tirar. As dicas saíram primeiro, porque ninguém precisa vê-las o tempo todo. No visualizador, risquei a linha atrás da faixa e o botão de fechar, já que deslizar para baixo fecha a foto de qualquer forma

![Duas capturas de tela recortadas com anotações à mão em vermelho. Uma dica está circulada, e as notas dizem em inglês “tirar a linha” e “tirar, deslizar para baixo”](/media/2026-12-26-mobile/red-notes.webp)

*Minhas anotações em duas versões anteriores*

![A mesma foto de folhas em dois visualizadores, um cinza com um botão de fechar e uma linha, outro preto sem eles](/media/2026-12-26-mobile/gray-then-black.webp)

*À esquerda, uma versão anterior. Depois o fundo ficou preto, e a linha e o botão de fechar sumiram*

Manter o dedo sobre uma foto na grade abria uma tela separada para marcá-la. Descartei isso também, então agora um toque longo simplesmente abre a foto no visualizador. Isso tem um custo, porque não dá mais para descartar uma foto direto da grade

![Uma tela sobreposta anterior com um sinal de confirmação em cima e um X embaixo, ao lado do visualizador que abre agora](/media/2026-12-26-mobile/hold-overlay-and-viewer.webp)

*O que um toque longo abria em uma versão anterior, e o que ele abre agora*

## Mude os botões de lugar no iPad

Em um iPad na horizontal, os botões Yes (sim) e No (não) ficavam na parte de baixo, sob a foto. Agora eles ficam na borda direita, o que deixa mais altura para a foto

![Dois visualizadores no iPad na horizontal, o primeiro com No e Yes embaixo da foto, o segundo com eles em uma coluna à direita](/media/2026-12-26-mobile/ipad-buttons.webp)

*Uma versão anterior em um iPad de 11 polegadas, e a seguinte em um iPad mini*

Na grade, uma coluna vazia para as fotos escolhidas ocupava um terço de um iPad na vertical. Agora as fotos usam a largura toda

![Grade de fotos em um iPad na vertical com oito fotos em cada fileira e filtros acima delas](/media/2026-12-26-mobile/ipad-grid.webp)

*Uma grade anterior em um iPad mini na vertical*

Em um iPhone Duo meio aberto, a foto fica acima da dobra e os controles ficam abaixo dela. A mesma foto continua aberta enquanto você dobra o celular

![Um visualizador no iPhone Duo fechado, e meio aberto com a foto na metade de cima](/media/2026-12-26-mobile/foldable.webp)

*Uma versão anterior no simulador, fechado à esquerda e meio aberto à direita*

## Organize RAW, JPEG, e vídeos de um cartão de memória

Um cartão abre na mesma grade e no mesmo visualizador que a fototeca. Meu cartão de teste tinha 215 pares RAW e JPEG e 8 vídeos, e a lista apareceu quase na hora com um leitor de cartão. As prévias levaram cerca de 15 segundos. O Louppe importa as fotos que você marcou com “sim” e nunca altera o cartão

Um par pode contar como uma só foto, ou cada arquivo pode ter a sua própria marca, como no [Louppe para Mac](/blog/cull-raw-jpeg-pairs-mac/). Uma câmera ligada por um cabo USB-C também funciona, mas até agora só testei uma Fujifilm X-T50

![Um menu de tipos de arquivo com quantidades, e uma grade em que o RAW e o JPEG de cada foto têm miniaturas próprias](/media/2026-12-26-mobile/raw-and-jpeg.webp)

*O menu Type (tipo), e um cartão com os arquivos RAW e JPEG separados em uma versão um pouco anterior*

## O que conferir na sua própria galeria de fotos

Se você está projetando uma galeria ou um visualizador, eu começaria por estes pontos

1. Abra com todas as fotos visíveis, e deixe as pessoas escolherem os filtros e os grupos
2. Mantenha o zoom e o ponto quando a foto muda, e faça voltar ser tão rápido quanto avançar
3. Coloque vários gestos em uma mesma versão de teste e use todos em um celular de verdade antes de escolher um
4. Meça o empurrão a partir de onde o dedo encosta, e deixe que ele comece em qualquer lugar da foto
5. Deslize rápido para cima e para baixo, e repare se alguma foto muda sem querer
6. Vire o iPad na horizontal e veja onde ficam os botões

## Quando o Louppe chega ao iPhone e ao iPad?

Ainda não há data de lançamento, mas você já pode [testar pelo TestFlight](https://testflight.apple.com/join/tZEeJQRD). É uma versão beta, então pode ter alguns erros. Se encontrar algum, me conte

![O visualizador atual em um iPad mini na horizontal, com uma foto marcada como Yes e os botões na borda direita](/media/2026-12-26-mobile/ipad-both.webp)

*O visualizador em um iPad mini, como está agora*

Enquanto isso, o Louppe para Mac é gratuito na App Store. Ele é para Macs com Apple silicon e macOS 14 ou posterior, e [este guia mostra como revisar um cartão cheio com ele](/blog/fastest-way-to-cull-photos-mac/). O que você esperaria que um deslize fizesse? [Escreva para mim](mailto:a@alex-markin.com)
