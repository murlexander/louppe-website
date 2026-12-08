Louppe es un visor y organizador de fotos gratuito y de código abierto para Mac. Puede sustituir a FastRawViewer cuando quieres elegir qué fotos conservar de carpetas RAW, JPEG, o RAW + JPEG, y juzgas cada foto por lo que ves en pantalla. Si juzgas la exposición a partir de los datos RAW, FastRawViewer está hecho para eso y Louppe no

Creo Louppe, así que esta comparación viene de una de las partes. Los datos de FastRawViewer proceden de la [página principal](https://www.fastrawviewer.com/), la [página de compra](https://www.fastrawviewer.com/purchase), y la [página de descarga](https://www.fastrawviewer.com/download) de LibRaw, consultadas el 8 de diciembre de 2026. Los datos de Louppe corresponden a la versión 1.15

## Louppe frente a FastRawViewer de un vistazo

| | Louppe | FastRawViewer |
| --- | --- | --- |
| Precio | Gratis, con código fuente bajo licencia MIT | 23,99 USD el 8 de diciembre de 2026, anunciado como precio especial hasta ese día. Una licencia cubre hasta dos ordenadores, con la misma clave en Mac y Windows, y prueba completa de 30 días |
| Requisitos en Mac | Apple silicon y macOS 14 o posterior | macOS 10.13 o posterior, una versión para Intel y Apple silicon |
| Windows | No | Windows 7 a 11, 64 bits |
| Qué muestra la foto | Vistas previas por debajo del 100%, revelado RAW de Apple al 100% o más | Revela los datos RAW; alterna entre el RAW, su JPEG incrustado, y un JPEG emparejado |
| Exposición | Un histograma medido a partir del RAW y un aviso de recorte tonal sobre la imagen mostrada | Histograma RAW e indicación de sobreexposición y subexposición a partir de los datos RAW |
| Enfoque | 100% real y realce de enfoque | Realce de enfoque para bordes y detalle fino |
| Marcar las fotos elegidas | Decisiones Sí/No, estrellas, y etiquetas de color | Valoraciones y etiquetas, guardadas en XMP |
| Descartes | Limpiar envía los archivos que elijas a la Papelera de macOS | Mueve los descartes a una subcarpeta _Rejected |
| Tipos de archivo | RAW, JPEG, TIFF, PNG, HEIC, JPEG XL, WebP, AVIF, vídeo, audio, y texto | RAW, JPEG, TIFF, y PNG |

FastRawViewer indica compatibilidad con 1316 cámaras y móviles. No muestra los datos RAW de las cámaras Sigma Foveon

## Cuándo es mejor FastRawViewer

FastRawViewer lee la exposición del archivo RAW, no de una vista previa procesada. Si expones a la derecha y quieres saber cuánto margen tiene el RAW antes de editar, su histograma RAW y sus estadísticas de recorte responden a eso. El aviso de recorte tonal de Louppe mide la imagen tal como se muestra, así que indica qué recorta el revelado

También funciona en Mac con Intel, en versiones antiguas de macOS, y en Windows. Louppe necesita un Mac con Apple silicon y macOS 14 o posterior

## Qué hace Louppe de otra manera

Louppe se descarga gratis desde la [Mac App Store](https://apps.apple.com/app/louppe/id6820131477) o [GitHub](https://github.com/murlexander/louppe-media-culler), donde su código fuente es público bajo licencia MIT. No hay cuenta ni clave de licencia, y las carpetas locales funcionan sin conexión

Eliges con Sí y No, y añades estrellas o etiquetas de color solo si quieres un segundo nivel. Nada se mueve al marcar No. Cuando estés listo, Limpiar envía a la Papelera los archivos que elijas, y Exportar copia las fotos elegidas a una carpeta nueva

Si disparas en RAW + JPEG, **Filtrar → Tratar los RAW + JPEG coincidentes como una sola foto** da a cada disparo un solo lugar en la revisión. Una decisión cubre los dos archivos, y Exportar copia ambos. Un RAW sin JPEG se empareja con un archivo HEIC/HEIF o JPEG XL del mismo nombre. La [guía de RAW + JPEG](/blog/cull-raw-jpeg-pairs-mac/) explica cuándo separarlos

Vídeo, audio, y texto de solo lectura pueden compartir la revisión con tus fotos. Louppe también puede abrir tu biblioteca de Apple Fotos sin exportarla antes

<!-- try-louppe -->

## Comprueba enfoque y exposición en Louppe

1. Abre una carpeta y revisa en la Galería. Pulsa **F** para Sí y **D** para No
2. Pulsa **P** para el realce de enfoque. Resalta los bordes nítidos en Ajustar y al 100%, así que una foto desenfocada muestra pocos contornos
3. Pulsa **S** para ver el 100% real cuando dudes del enfoque. Ajustar mide una vista previa reducida, que parece más nítida que al 100%
4. Pulsa **X** para el aviso de recorte tonal. En Información, el histograma pasa de Vista previa a RAW cuando Louppe ha medido el archivo RAW
5. Activa **Filtrar → Indicadores de calidad** para encontrar ISO alto, velocidades lentas, y zonas casi blancas o casi negras. Los indicadores nunca marcan una foto por ti

En **Ajustes → General → Visualización RAW**, puedes usar el revelado RAW de Apple en todos los niveles de zoom en lugar de las vistas previas. La [guía sobre por qué las fotos RAW cambian al ampliar](/blog/why-raw-photos-change-when-you-zoom/) explica la diferencia

## Pasa la selección a tu editor

Exportar → **Metadatos (XMP)** escribe decisiones, estrellas, y etiquetas de color en archivos XMP complementarios, con ajustes para Lightroom Classic, Capture One, Adobe Bridge, y darktable. Los originales no cambian. **Archivo → Abrir con** abre los originales elegidos en Lightroom Classic, Capture One, Photoshop, o Vista Previa

## Límites reales

- Solo Apple silicon y macOS 14 o posterior. Ni Mac con Intel, ni Windows, ni iPad
- Sin estadísticas de exposición a partir de los datos RAW, y sin ver el JPEG incrustado cuando quieras
- Sin edición ni selección automática
- El revelado RAW de Apple puede diferir del JPEG de la cámara o de tu editor

Prueba las dos apps con una copia de la misma sesión. Si sobre todo juzgas enfoque, momento, y expresión, puede que Louppe ya cubra tu selección. Antes puedes [ver la demostración breve](/#review-demo)
