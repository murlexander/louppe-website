O Louppe é um visualizador e organizador de fotos gratuito e de código aberto para Mac. Se você usa o Photo Mechanic principalmente para revisar um ensaio e escolher quais fotos manter, o Louppe faz essa parte sem custo de licença. Se você descarrega cartões, escreve legendas, e envia fotos com prazo de fechamento, o Photo Mechanic ainda faz mais desse trabalho

Eu faço o Louppe, então esta comparação vem de um dos lados. Os dados do Photo Mechanic vêm da [loja](https://home.camerabits.com/get-photomechanic/), do [tour de recursos](https://home.camerabits.com/tour-photo-mechanic/), e dos [requisitos de sistema](https://docs.camerabits.com/support/solutions/articles/48001080502-system-recommendations-compatibility) da Camera Bits, consultados em 8 de dezembro de 2026. Os dados do Louppe correspondem à versão 1.16

## Louppe e Photo Mechanic lado a lado

| | Louppe | Photo Mechanic |
| --- | --- | --- |
| Preço | Grátis, com código-fonte sob licença MIT | US$ 299 em pagamento único com um ano de atualizações, ou assinatura de US$ 14,99 por mês ou US$ 149 por ano |
| Requisitos no Mac | Apple silicon e macOS 14 ou posterior | macOS 13.1 ou posterior |
| Windows | Não | Windows 10 ou posterior, 64 bits |
| Licença e conta | Sem conta nem verificação de licença | Precisa de internet de tempos em tempos para validar a licença |
| Marcar as fotos escolhidas | Decisões Sim/Não, estrelas, e etiquetas de cor | Classificações e marcações |
| Cartões de memória | Abra diretamente um cartão ou uma câmera conectada por USB e copie as escolhidas com Exportar | Descarrega vários cartões ao mesmo tempo e adiciona metadados durante a cópia |
| Legendas e palavras-chave | Não disponível | Legendas, palavras-chave, e copyright, uma a uma ou em lote, com substituição de códigos |

A Camera Bits também oferece um teste de 30 dias. Podem incidir impostos, e a licença cobre um usuário em até dois computadores

## Quando o Photo Mechanic é a melhor escolha

Escolha o Photo Mechanic se a sua seleção termina com legendas. Ele descarrega vários cartões ao mesmo tempo e adiciona metadados no caminho. A substituição de códigos transforma poucas teclas em frases inteiras na legenda. O Louppe não escreve legendas nem palavras-chave IPTC

O Photo Mechanic também roda no Windows e em Macs com macOS 13.1. O Louppe precisa de um Mac com Apple silicon e macOS 14 ou posterior

## O que o Louppe faz de outro jeito

O Louppe pode ser baixado grátis na [Mac App Store](https://apps.apple.com/app/louppe/id6820131477) ou no [GitHub](https://github.com/murlexander/louppe-media-culler), onde o código-fonte é público sob licença MIT. Não há assinatura, conta, nem verificação de licença, e pastas locais funcionam offline

Se você fotografa em RAW + JPEG, ative **Filtrar → Tratar RAW + JPEG correspondentes como uma única foto**. Cada disparo passa a ocupar um só lugar na revisão, e uma decisão vale para os dois arquivos. Desative quando o RAW e o JPEG precisarem de respostas diferentes. O [guia de RAW + JPEG](/blog/cull-raw-jpeg-pairs-mac/) mostra como

Fotos, vídeo, áudio, e texto somente leitura podem dividir a mesma revisão. As mesmas decisões Sim/Não, estrelas, e etiquetas de cor funcionam para um clipe como para uma foto

Para uma segunda passada, **Ordenar → Grupos de revisão → Analisar pasta localmente** agrupa duplicatas exatas, fotos provavelmente parecidas, e sequências de disparos no seu Mac. Ele nunca marca uma foto por você

<!-- try-louppe -->

## Selecione um ensaio no Louppe

1. Copie o cartão para uma pasta e mantenha um backup, ou abra o cartão ou uma câmera conectada na tela inicial do Louppe
2. Pressione **F** para Sim e **D** para Não. Deixe uma foto Sem marcação se não tiver certeza; Sem marcação é um estado normal, não trabalho pendente
3. Pressione **G** para ver a Grade e comparar fotos vizinhas, depois **S** na Galeria para ver em 100%
4. Pressione **P** para o realce de foco e ver onde o foco caiu sem ampliar, e **X** para o aviso de recorte tonal
5. Abra Exportar com **E**, mantenha **Copiar** selecionado, confira a contagem, e copie as escolhidas para uma pasta nova

**Marcar Não nunca manda um arquivo para a Lixeira.** Limpar é um comando separado que envia arquivos para a Lixeira do macOS, e **⌘Z** restaura o lote enquanto a pasta estiver aberta e os arquivos ainda estiverem na Lixeira

## Entregue a seleção ao seu editor

Exportar → **Metadados (XMP)** grava decisões, estrelas, e etiquetas de cor em arquivos XMP auxiliares e não altera os originais. Há ajustes para Lightroom Classic, Capture One, Adobe Bridge, e darktable. No Lightroom Classic, escolha **Ler metadados dos arquivos** depois da gravação

Para abrir os originais escolhidos no seu editor, use **Arquivo → Abrir com**. A lista mostra Lightroom Classic, Capture One, Photoshop, e Pré-Visualização quando estão instalados. Você também pode arrastar fotos da Grade para o Finder ou outro app para copiá-las. O [guia para selecionar fotos antes do Lightroom](/blog/cull-photos-mac-before-lightroom/) mostra a entrega passo a passo

## Limites reais

- Só Apple silicon e macOS 14 ou posterior. Sem Macs Intel, Windows, ou iPad
- Sem legendas ou palavras-chave IPTC, e sem descarregar vários cartões de uma vez
- Sem edição. O Louppe não muda a aparência de uma foto
- Sem seleção automática. Você escolhe cada foto
- Em arquivos RAW, o Louppe mostra prévias abaixo de 100% e a renderização RAW da Apple em 100% ou mais. Essa renderização pode ser diferente do JPEG da câmera ou do seu editor

Se esses limites servem para você, teste o Louppe com uma cópia do próximo ensaio ao lado do Photo Mechanic. Antes, você pode [ver a demonstração curta](/#review-demo)
