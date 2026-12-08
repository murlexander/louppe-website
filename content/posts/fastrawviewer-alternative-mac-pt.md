O Louppe é um visualizador e organizador de fotos gratuito e de código aberto para Mac. Ele pode substituir o FastRawViewer quando você quer escolher quais fotos manter de pastas RAW, JPEG, ou RAW + JPEG, e avalia cada foto pelo que vê na tela. Se você avalia a exposição pelos próprios dados RAW, o FastRawViewer foi feito para isso e o Louppe não

Eu faço o Louppe, então esta comparação vem de um dos lados. Os dados do FastRawViewer vêm da [página inicial](https://www.fastrawviewer.com/), da [página de compra](https://www.fastrawviewer.com/purchase), e da [página de download](https://www.fastrawviewer.com/download) da LibRaw, consultadas em 8 de dezembro de 2026. Os dados do Louppe correspondem à versão 1.15

## Louppe e FastRawViewer lado a lado

| | Louppe | FastRawViewer |
| --- | --- | --- |
| Preço | Grátis, com código-fonte sob licença MIT | US$ 23,99 em 8 de dezembro de 2026, anunciado como preço especial até esse dia. Uma licença cobre até dois computadores, com a mesma chave no Mac e no Windows, e teste completo de 30 dias |
| Requisitos no Mac | Apple silicon e macOS 14 ou posterior | macOS 10.13 ou posterior, uma versão para Intel e Apple silicon |
| Windows | Não | Windows 7 a 11, 64 bits |
| O que a foto mostra | Prévias abaixo de 100%, renderização RAW da Apple em 100% ou mais | Renderiza os dados RAW; alterna entre o RAW, o JPEG embutido, e um JPEG pareado |
| Exposição | Um histograma medido a partir do RAW e um aviso de recorte tonal sobre a imagem exibida | Histograma RAW e indicação de superexposição e subexposição a partir dos dados RAW |
| Foco | 100% real e realce de foco | Realce de foco para bordas e detalhes finos |
| Marcar as fotos escolhidas | Decisões Sim/Não, estrelas, e etiquetas de cor | Classificações e etiquetas, gravadas em XMP |
| Descartes | Limpar envia os arquivos que você escolher para a Lixeira do macOS | Move os descartes para uma subpasta _Rejected |
| Tipos de arquivo | RAW, JPEG, TIFF, PNG, HEIC, JPEG XL, WebP, AVIF, vídeo, áudio, e texto | RAW, JPEG, TIFF, e PNG |

O FastRawViewer informa suporte a 1.316 câmeras e celulares. Ele não exibe os dados RAW de câmeras Sigma Foveon

## Quando o FastRawViewer é a melhor escolha

O FastRawViewer lê a exposição do arquivo RAW, não de uma prévia processada. Se você expõe à direita e quer saber quanta margem o RAW tem antes de editar, o histograma RAW e as estatísticas de recorte dele respondem a isso. O aviso de recorte tonal do Louppe mede a imagem como ela é exibida, então mostra o que a renderização recorta

Ele também roda em Macs Intel, em versões antigas do macOS, e no Windows. O Louppe precisa de um Mac com Apple silicon e macOS 14 ou posterior

## O que o Louppe faz de outro jeito

O Louppe pode ser baixado grátis na [Mac App Store](https://apps.apple.com/app/louppe/id6820131477) ou no [GitHub](https://github.com/murlexander/louppe-media-culler), onde o código-fonte é público sob licença MIT. Não há conta nem chave de licença, e pastas locais funcionam offline

Você escolhe com Sim e Não, e adiciona estrelas ou etiquetas de cor só se quiser um segundo nível. Nada se move quando você marca Não. Quando estiver pronto, Limpar envia para a Lixeira os arquivos que você escolher, e Exportar copia as escolhidas para uma pasta nova

Se você fotografa em RAW + JPEG, **Filtrar → Tratar RAW + JPEG correspondentes como uma única foto** dá a cada disparo um só lugar na revisão. Uma decisão vale para os dois arquivos, e Exportar copia ambos. Um RAW sem JPEG é pareado com um arquivo HEIC/HEIF ou JPEG XL de mesmo nome. O [guia de RAW + JPEG](/blog/cull-raw-jpeg-pairs-mac/) explica quando separá-los

Vídeo, áudio, e texto somente leitura podem dividir a revisão com suas fotos. O Louppe também abre sua biblioteca do Apple Fotos sem exportá-la antes

<!-- try-louppe -->

## Confira foco e exposição no Louppe

1. Abra uma pasta e revise na Galeria. Pressione **F** para Sim e **D** para Não
2. Pressione **P** para o realce de foco. Ele contorna as bordas nítidas em Ajustar e em 100%, então uma foto desfocada mostra poucos contornos
3. Pressione **S** para ver o 100% real quando o foco estiver no limite. Ajustar mede uma prévia reduzida, que parece mais nítida que em 100%
4. Pressione **X** para o aviso de recorte tonal. Em Informações, o histograma muda de Prévia para RAW quando o Louppe termina de medir o arquivo RAW
5. Ative **Filtrar → Indicadores de qualidade** para encontrar ISO alto, velocidades lentas, e áreas quase brancas ou quase pretas. Os indicadores nunca marcam uma foto por você

Em **Ajustes → Geral → Visualização RAW**, você pode usar a renderização RAW da Apple em todos os níveis de zoom em vez das prévias. O [guia sobre por que as fotos RAW mudam ao dar zoom](/blog/why-raw-photos-change-when-you-zoom/) explica a diferença

## Entregue a seleção ao seu editor

Exportar → **Metadados (XMP)** grava decisões, estrelas, e etiquetas de cor em arquivos XMP auxiliares, com ajustes para Lightroom Classic, Capture One, Adobe Bridge, e darktable. Os originais não mudam. **Arquivo → Abrir com** abre os originais escolhidos no Lightroom Classic, Capture One, Photoshop, ou Pré-Visualização

## Limites reais

- Só Apple silicon e macOS 14 ou posterior. Sem Macs Intel, Windows, ou iPad
- Sem estatísticas de exposição a partir dos dados RAW, e sem ver o JPEG embutido quando quiser
- Sem edição e sem seleção automática
- A renderização RAW da Apple pode ser diferente do JPEG da câmera ou do seu editor

Teste os dois apps com uma cópia do mesmo ensaio. Se você avalia principalmente foco, momento, e expressão, o Louppe talvez já cubra a sua seleção. Antes, você pode [ver a demonstração curta](/#review-demo)
