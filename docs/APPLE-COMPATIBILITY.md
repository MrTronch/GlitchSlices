# Safari, iPhone, iPad y Mac

Actualización local: 4 de noviembre de 2026. La publicación de GitHub Pages todavía necesita recibir estos archivos.

## Cambios

- Los navegadores de iOS/iPadOS y Safari en Mac ejecutan MediaPipe sobre un canvas del documento, evitando depender de WebGL/OffscreenCanvas dentro de un worker.
- Chrome/Edge conservan el worker. Si no puede iniciarse, transferir la imagen o analizarla, se utiliza la ruta del documento.
- El elemento de cámara sigue renderizado, con reproducción inline y silenciada, sin mostrarse en la composición.
- Al cambiar de cámara en Apple/móvil se libera la cámara anterior primero. La consulta de nombres de dispositivos no bloquea una cámara ya conectada.
- MP4 se prioriza en Apple cuando el navegador lo admite. Al terminar aparece una vista previa con DESCARGAR y, si el dispositivo admite compartir archivos, COMPARTIR / GUARDAR.
- La grabación compone la cámara con los elementos de la interfaz. No contiene el texto informativo del proyecto ni audio; no utiliza permisos de captura de pantalla.
- Pantalla completa utiliza la API disponible, o una vista inmersiva con salida visible cuando no está disponible.
- Se reinicia correctamente el acceso a la cámara al regresar mediante el historial y se pausa la detección al ocultar la página.
- El filtro de color tiene alternativa para navegadores sin CanvasRenderingContext2D.filter.

## Comprobación en dispositivos físicos

Abrir el sitio HTTPS directamente en Safari actualizado, permitir cámara y probar:

1. Los diez modos, incluidos cuerpo y manos de 1/2, mosaico, cristal y slit scan.
2. FILTRO y GESTOS; el filtro debe comenzar activado.
3. Giro vertical/horizontal y pantalla completa con salida.
4. Cámara frontal/trasera (iPhone/iPad), selección de cámara (Mac).
5. Grabar, detener y reproducir la vista previa; descargar o compartir el archivo.
6. Cambiar de pestaña, volver al sitio y navegar atrás/adelante.

Las pruebas automatizadas con WebKit en Windows no equivalen a probar Safari en un iPhone o Mac real. Velocidad, permisos, cámaras y guardado deben validarse también en esos equipos.

## Validación realizada en Windows

- 5 pruebas automatizadas de geometría, selección de ruta Apple y formatos de grabación: aprobadas.
- Chromium/Edge con cámara simulada: ruta worker, ruta Apple en el documento y alternativa tras fallo del worker; diez modos, filtro, tres tamaños de pantalla, entrar/salir de fullscreen y grabación con archivo generado: aprobados.
- WebKit 26.5 de Playwright con entrada de imagen simulada: detección real de MediaPipe, diez modos, filtro, tres tamaños y vista inmersiva: aprobados sin errores de JavaScript.
- WebKit para Windows no expone la cámara ni grabación nativa en este entorno. No se probó la cámara física ni el guardado en iOS/macOS; la validación en dispositivos físicos sigue pendiente.

Filtro actualizado: blanco y negro, contraste 1.16 y grano leve. Activado por defecto en todos los dispositivos. Se aplica al resultado completo y al video grabado; el toggle permite recuperar el color.
