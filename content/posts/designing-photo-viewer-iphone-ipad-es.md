Estoy haciendo Louppe para iPhone y iPad para poder conectar una tarjeta de memoria al teléfono, elegir las fotos y los vídeos buenos, e importar solo esos. Que eso funcione depende de dos pantallas, la cuadrícula y el visor a pantalla completa. Aquí cuento qué probé en las dos, qué descarté, y qué puse en su lugar

Louppe es una app gratuita para elegir qué fotos y vídeos conservar. Hoy está en el Mac, y la app para iPhone y iPad está en camino. Todavía no ha salido, así que los detalles pueden cambiar. Las imágenes de abajo son de versiones de prueba con mis propias fotos. Donde las tomas parecen casi idénticas, son copias ligeramente desplazadas de una misma foto, hechas para las pruebas

## Muestra primero toda la cuadrícula

La primera versión abría la tarjeta con las tomas similares apiladas, así que 45 fotos y un vídeo se convertían en 16 miniaturas. Después de probarlo en mi teléfono, no me pareció que lo necesitara, al menos no de forma predeterminada. Prefiero ver primero toda la cuadrícula y decidir después cómo filtrarla y agruparla. Las pilas también se equivocaban, porque la agrupación a menudo dividía una escena en varias

![Dos cuadrículas de fotos en iPhone. La de la izquierda muestra 16 miniaturas con números pequeños en las fotos apiladas, la de la derecha muestra todas las fotos y una fila de filtros](/media/2026-12-26-mobile/grid-stacks-and-plain.webp)

*A la izquierda, una versión anterior que se abría con las fotos similares apiladas. Ahora cada foto tiene su propia miniatura*

Lo que echaba en falta era una forma de filtrar. Ahora la fila que hay sobre la cuadrícula filtra por fotos, vídeos, o tipo de archivo, y por lo que está sin marcar, elegido, o descartado. La agrupación sigue ahí para cuando la quieras. Pellizca para cambiar cuántas fotos caben en una fila, hasta dejar una sola, y la cuadrícula se convierte en un feed

## Haz que volver sea tan rápido como avanzar

En el Mac alterno a menudo entre la foto siguiente y la anterior para quitar duplicados y tomas similares. Quería lo mismo en el teléfono, así que volver tenía que ser tan rápido como avanzar

La foto cambia en el mismo lugar, sin animación de deslizamiento, y el zoom se queda en el mismo punto. En pruebas con el simulador, la foto nueva apareció unos 40 milisegundos después del toque, en cualquiera de las dos direcciones

![Dos tomas de la misma hoja de otoño con el mismo zoom, la foto 1 de 46 a la izquierda y la foto 2 de 46 a la derecha](/media/2026-12-26-mobile/same-spot.webp)

*La foto 1 y la foto 2 en una versión anterior. El zoom se queda en la misma hoja*

Cuando las tomas similares están agrupadas, también puedes ver dos de ellas una al lado de la otra. **Only This** (solo esta) conserva la que eliges y descarta las demás que ya has mirado

![Dos fotos similares de una sombra en una pared naranja, una al lado de la otra en un iPad, con los botones Yes, No, y Only This](/media/2026-12-26-mobile/two-shots.webp)

*Dos tomas similares en un iPad mini*

<!-- try-louppe -->

## Prueba más de una forma de conservar o descartar una foto

El primer visor tenía dos botones debajo de la foto. Estaban bien, pero eran un poco directos, y no estaba seguro de que fueran la mejor opción. Buscaba algo creativo que siguiera siendo minimalista, así que la siguiente versión tenía otras tres formas para probar

- **Dial.** Una tira debajo de la foto tiene una rayita por cada foto. Deslízate por ella para moverte, y empuja hacia arriba para «sí» o hacia abajo para «no»
- **Tap.** Toca el lado derecho de la foto para ir a la siguiente y el izquierdo para volver. Empuja la foto hacia arriba o hacia abajo para marcarla
- **Swipe.** Desliza la foto hacia un lado para moverte. Empújala hacia arriba o hacia abajo para marcarla, y aparece la siguiente

![Tres visores anteriores en iPhone. En el primero un dedo empuja hacia abajo desde la tira para No, en el segundo toca el lado derecho, y en el tercero empuja la foto hacia arriba para Yes](/media/2026-12-26-mobile/three-trials.webp)

*Dial, Tap, y Swipe en una misma versión anterior. El círculo gris es el dedo*

Tap y Swipe duraron una sola versión. Mantuve Dial y los botones como dos modos, y después también los uní, porque una sola vista con ambos es más simple y más fácil de entender. Un botón marca la foto y pasa a la siguiente, y si pulsas un botón encendido se quita la marca

![Un visor anterior solo con los botones No y Yes, y el visor actual con una tira de rayitas encima de los botones](/media/2026-12-26-mobile/buttons-then-both.webp)

*Los botones solos en una versión anterior, y la vista unificada a la derecha*

## Mide el gesto desde donde se apoya el dedo

Los gestos fueron lo que más intentos necesitó, porque a veces deslizaba hacia arriba o hacia abajo y la foto cambiaba sin querer. El pulgar suele desviarse hacia un lado al empezar, y el visor lo tomaba por un paso a la foto siguiente. En una simulación, esa versión interpretaba mal entre 13 y 24 de cada 100 gestos

Ahora no cuenta una foto que apareció menos de 0,18 segundos antes del empujón, y el visor vuelve a la que estabas mirando. Después de ese cambio, no falló ninguno de los 2160 gestos simulados. A cambio, un gesto muy diagonal a menudo no hace nada

El segundo problema era dónde podía empezar un empujón. Solo contaba en la tira estrecha, y el sí y el no también se medían desde la tira. Yo quería desplazarme y marcar desde cualquier lugar, así que ahora la distancia se mide desde el punto donde se apoyó el dedo

![Dos visores de iPhone con zonas moradas dibujadas encima. A la izquierda solo la tira es morada, a la derecha lo es toda la zona de la foto](/media/2026-12-26-mobile/where-a-push-counted.webp)

*La zona morada muestra dónde podía empezar un empujón en una versión anterior, y dónde puede empezar ahora*

Deslizar directamente hacia abajo ya cerraba la foto, así que para marcar sobre la foto primero hay que deslizar hacia un lado. Sin levantar el dedo, deslízate hasta una foto y luego empuja hacia arriba más o menos 1 cm para «sí», o hacia abajo un poco menos para «no». La foto muestra lo que va a pasar antes de que levantes el dedo, y si retrocedes se cancela

![Diagrama de tres recorridos del dedo. Hacia un lado y luego arriba da una marca verde, hacia un lado y luego abajo da una cruz roja, y directo hacia abajo lleva a la cuadrícula](/media/2026-12-26-mobile/three-strokes.webp)

*El círculo gris es donde se apoya el dedo. Desliza y empuja hacia arriba para «sí», desliza y empuja hacia abajo para «no», o baja directamente para volver a la cuadrícula*

<!-- try-louppe -->

## Quita cosas de la pantalla

Marqué en rojo, sobre capturas de pantalla, lo que quería quitar. Lo primero en desaparecer fueron las indicaciones, porque nadie necesita verlas todo el tiempo. En el visor taché la línea de detrás de la tira y el botón de cerrar, ya que deslizar hacia abajo cierra la foto de todos modos

![Dos capturas recortadas con anotaciones a mano en rojo. Una indicación está rodeada con un círculo, y las notas dicen en inglés «quitar la línea» y «quitar, deslizar hacia abajo»](/media/2026-12-26-mobile/red-notes.webp)

*Mis notas sobre dos versiones anteriores*

![La misma foto de hojas en dos visores, uno gris con un botón de cerrar y una línea, otro negro sin ellos](/media/2026-12-26-mobile/gray-then-black.webp)

*A la izquierda, una versión anterior. Después el fondo pasó a ser negro, y la línea y el botón de cerrar desaparecieron*

Mantener pulsada una foto en la cuadrícula abría una pantalla aparte para marcarla. También la descarté, así que ahora una pulsación larga simplemente abre la foto en el visor. Tiene un inconveniente, porque ya no puedes descartar una foto directamente desde la cuadrícula

![Una pantalla superpuesta anterior con una marca de verificación arriba y una cruz abajo, junto al visor que se abre ahora](/media/2026-12-26-mobile/hold-overlay-and-viewer.webp)

*Lo que abría una pulsación larga en una versión anterior, y lo que abre ahora*

## Mueve los botones en el iPad

En un iPad en horizontal, los botones Yes y No (sí y no) quedaban antes en la parte inferior, debajo de la foto. Ahora están en el borde derecho, lo que deja más altura para la foto

![Dos visores en iPad en horizontal, el primero con No y Yes debajo de la foto, el segundo con ellos en una columna a la derecha](/media/2026-12-26-mobile/ipad-buttons.webp)

*Una versión anterior en un iPad de 11 pulgadas, y la siguiente en un iPad mini*

En la cuadrícula, una columna vacía para las fotos elegidas ocupaba antes un tercio de un iPad en vertical. Ahora las fotos aprovechan todo el ancho

![Cuadrícula de fotos en un iPad en vertical con ocho fotos en cada fila y filtros encima](/media/2026-12-26-mobile/ipad-grid.webp)

*Una cuadrícula anterior en un iPad mini en vertical*

En un iPhone Duo medio abierto, la foto queda por encima del pliegue y los controles por debajo. La misma foto sigue abierta mientras pliegas el teléfono

![Un visor en iPhone Duo cerrado, y medio abierto con la foto en la mitad superior](/media/2026-12-26-mobile/foldable.webp)

*Una versión anterior en el simulador, cerrado a la izquierda y medio abierto a la derecha*

## Ordena RAW, JPEG, y vídeos de una tarjeta de memoria

Una tarjeta se abre en la misma cuadrícula y el mismo visor que la fototeca. Mi tarjeta de prueba tenía 215 pares RAW y JPEG y 8 vídeos, y la lista apareció casi al instante con un lector de tarjetas. Las vistas previas tardaron unos 15 segundos. Louppe importa las fotos que marcaste con «sí» y nunca modifica la tarjeta

Un par puede contar como una sola foto, o cada archivo puede tener su propia marca, como en [Louppe para Mac](/blog/cull-raw-jpeg-pairs-mac/). Una cámara conectada con un cable USB-C también funciona, pero hasta ahora solo he probado una Fujifilm X-T50

![Un menú de tipos de archivo con cantidades, y una cuadrícula donde el RAW y el JPEG de cada foto tienen su propia miniatura](/media/2026-12-26-mobile/raw-and-jpeg.webp)

*El menú Type (tipo), y una tarjeta con los archivos RAW y JPEG por separado en una versión un poco anterior*

## Qué comprobar en tu propia galería de fotos

Si estás diseñando una galería o un visor, yo empezaría por estas comprobaciones

1. Ábrela con todas las fotos a la vista, y deja que cada persona elija los filtros y los grupos
2. Mantén el zoom y el punto cuando cambia la foto, y haz que volver sea tan rápido como avanzar
3. Pon varios gestos en una misma versión de prueba y úsalos en un teléfono de verdad antes de elegir uno
4. Mide el empujón desde donde se apoya el dedo, y deja que empiece en cualquier punto de la foto
5. Desliza rápido hacia arriba y hacia abajo, y fíjate en si alguna foto cambia sin querer
6. Pon el iPad en horizontal y mira dónde quedan los botones

## ¿Cuándo llega Louppe a iPhone y iPad?

Todavía no hay fecha de lanzamiento, pero ya puedes [probarla con TestFlight](https://testflight.apple.com/join/tZEeJQRD). Es una beta, así que puede tener errores. Si encuentras alguno, cuéntamelo

![El visor actual en un iPad mini en horizontal, con una foto marcada Yes y los botones en el borde derecho](/media/2026-12-26-mobile/ipad-both.webp)

*El visor en un iPad mini, tal como está ahora*

Mientras tanto, Louppe para Mac es gratis en el App Store. Es para Mac con Apple silicon y macOS 14 o posterior, y [esta guía muestra cómo revisar con él una tarjeta llena](/blog/fastest-way-to-cull-photos-mac/). ¿Qué esperarías que hiciera un deslizamiento? [Escríbeme](mailto:a@alex-markin.com)
