# Rutas animadas

Convierte una foto de dron o una vista satelital en una ruta animada. Marca los accesos, sigue una carretera o ilumina los límites de un terreno. Todo se procesa en el navegador.

![Editor de rutas con una ruta costera y una parada](assets/Interfaz.png)

## Para utilizar la herramienta

[**Descargar Rutas.html**](https://github.com/products-rubenolivier/rutas-animadas/releases/latest/download/Rutas.html) · [ZIP con guía](https://github.com/products-rubenolivier/rutas-animadas/releases/latest/download/Rutas-Portable.zip)

Descarga el HTML o el ZIP con la guía. Ábrelo en Chrome de escritorio. Si recibiste un ZIP con el archivo, descomprímelo primero. Funciona sin conexión.

1. Empieza con **Elegir imagen** o abre uno de los tres ejemplos. **Nuevo proyecto** vuelve al inicio. Para retomar un proyecto usa **Abrir proyecto**.
2. Con **Pluma**, haz clic en el inicio y en el destino. Otro clic sobre la línea inserta una parada. Arrástrala para ajustar el recorrido. Para agregar un desvío fuera del trazo, usa **Parada** y marca el lugar. La parada se inserta en el tramo más cercano. Un clic de Pluma fuera del trazo prolonga la ruta.
3. Selecciona cualquier nodo para moverlo, curvarlo o borrarlo. Si prefieres una curva suave desde el inicio, arrastra al colocar el punto. Para delinear un terreno elige **Lote** y marca las esquinas en orden.
4. Escribe un nombre opcional en la barra bajo la foto. Los nombres aparecen una vez y quedan centrados sobre sus puntos. Arrastra una etiqueta hacia arriba o abajo para cambiar su altura. **Auto** restaura su posición. Ajusta la fuente, el tamaño, la altura y el color en **Texto**. Puedes ocultar todos los nombres con un interruptor.
5. Elige un estilo en **Diseño**. En **Animación**, prueba **Seguir línea**, una duración de 8 segundos y **Elevar pin** al 70 %. Después de llegar al destino, **Alejamiento** abre el plano hasta mostrar la foto completa. **Pausa final** mantiene ese encuadre de 2 a 3 segundos. Por defecto, 8 segundos de recorrido, 2,5 de alejamiento y 2,5 de pausa suman 13 segundos. Al terminar la reproducción, el mapa queda visible hasta que vuelvas a reproducir o editar, salvo si activas Repetir. El botón del ojo alterna entre la vista de edición y la composición sin guías.
6. Usa **Guardar** para conservar tu proyecto. Para continuar la edición, carga el archivo JSON con **Abrir proyecto** desde el inicio. El proyecto incluye la foto y puede incluir tu fuente. Revísalo antes de compartirlo.
7. Elige **Exportar** y descarga tu resultado.

## Mis fuentes

En **Texto → Cargar fuente**, elige un archivo TTF, OTF, WOFF o WOFF2 de hasta 18 MB. La biblioteca y tu última selección se guardan en este perfil del navegador. Puedes volver a elegir las fuentes en **Mis fuentes** o quitarlas con **Quitar**. Si borras los datos del navegador o cierras una sesión privada, puedes perder la biblioteca.

Para trabajar en otro equipo, guarda el proyecto JSON. Incluye únicamente la fuente personalizada activa. Las fuentes incluidas en proyectos ajenos se abren temporalmente. Revisa los permisos de la tipografía antes de compartir el archivo.

Mientras dibujas o ajustas un punto, el pin y el destello de llegada permanecen ocultos. Usa **Vista previa** para ver el resultado con el pin elevado. Al reproducir o exportar, el pin aparece al llegar al destino si **Marcadores** está activo.

## Controles del lienzo

| Acción | Control |
| --- | --- |
| Acercar al cursor | Rueda del ratón o pellizco de trackpad |
| Desplazar | Espacio y arrastre, botón central o herramienta Mano |
| Volver al encuadre completo | 0 o botón de ajuste |
| Dibujar, insertar parada o desplazar | P, I o H |
| Afinar la posición de un nodo | Flechas o Mayús y flechas |
| Eliminar el nodo seleccionado | Supr o Retroceso |
| Deshacer y rehacer | Ctrl + Z y Ctrl + Mayús + Z, o Cmd en Mac |
| Reproducir o pausar | Espacio |

**Seguir línea** acompaña la punta de la ruta desde el origen hasta el destino y se aleja suavemente al llegar para mostrar todo el recorrido. El alejamiento se puede ajustar de 1,5 a 4 segundos y solo se añade con seguimiento y acercamiento activos. En **Animación**, elige **Suave** para frenar en las curvas. Empieza con 60 % en una foto vertical o 75 % en una toma cenital. Con fotos detalladas puedes subir el acercamiento hasta 250 % adicional. La cámara usa la punta como centro y ajusta el acercamiento según el espacio disponible. Cerca de los bordes, el encuadre se limita al área real de la foto. Deja margen alrededor de la ruta y encima del destino para el pin. Los nombres lejanos pueden quedar fuera del encuadre mientras la cámara avanza. Usa **Cámara fija** para mantener todo el mapa visible.

El zoom de trabajo permite acercarse hasta 12 veces. Solo los ajustes de cámara afectan al video.

## Salidas y límites

- **Video**. MP4 a 30 fps en la configuración probada de Chrome de escritorio. Puede aparecer WebM según el navegador. Mantén la pestaña activa durante la exportación.
- **PNG**. Fotograma completo sin controles.
- **SVG**. Trazado vectorial para colocar sobre la foto en Figma.
- **JSX experimental**. Trazado animado para After Effects. Falta probarlo en Adobe. Los rótulos, el fondo y los efectos completos se incluyen en el video.
- **JSON**. Proyecto editable. Al abrir un proyecto antiguo, se recuperan la geometría y los nombres asociados a la ruta. Los anuncios y los hitos sueltos de la primera versión quedan fuera. Conserva el archivo anterior.

La edición usa una previsualización de hasta 1920 píxeles en el lado mayor. El MP4 de calidad máxima se calcula desde la foto original hasta 3840 píxeles de lado y 8,29 megapíxeles, sin ampliar fotos pequeñas. La opción ligera reduce dimensiones y tasa de bits. La trayectoria se dibuja a mano. Las tres escenas incluidas son ficticias y se generaron con IA.

## Ejemplos incluidos

- **Bahía Norte** enseña cómo insertar una parada sin cambiar el destino.
- **Alto Verde** delimita un terreno con un perímetro discontinuo.
- **Costa** sigue una carretera desde arriba. Ajusta la altura de los nombres para despejar la carretera.

## Para estudiar el código

Con Node.js instalado, ejecuta `node build.cjs` en la raíz del proyecto para generar **Rutas.html**. No necesitas instalar paquetes.

- `src/edit.js` controla la inserción de nodos y las curvas Bézier.
- `src/viewport.js` separa el zoom de trabajo de la cámara de animación.
- `src/draw.js`, `src/labels.js` y `src/camera.js` dibujan la escena y animan los puntos.
- `src/project.js` conserva el historial y abre proyectos.
- `src/export.js` y `src/mp4.js` generan los archivos de salida.

Si encuentras un problema, describe en Issues qué hiciste, el navegador y el resultado esperado. Usa los ejemplos incluidos para evitar publicar material de clientes.
