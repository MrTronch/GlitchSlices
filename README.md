# GLITCH SLICES
### BY MR TRONCH

## [↗ ABRIR LA EXPERIENCIA EN LA WEB](https://mrtronch.github.io/GlitchSlices/)

**Una cámara, un rostro y diez formas de alterar la imagen.**

GLITCH SLICES transforma el movimiento en recortes, repeticiones y desplazamientos: los ojos se multiplican, las facciones cambian de lugar y cada gesto modifica el retrato. La pantalla funciona como un espejo inestable, donde la cara deja de ocupar su sitio habitual y se convierte en material para experimentar.

**[¡Prende la cámara y prueba los efectos! →](https://mrtronch.github.io/GlitchSlices/)**

No necesitas instalar una aplicación. Abre la web, activa la cámara y permite su acceso.

---

## Cómo jugar

- **Elige un efecto** con los botones numerados: clic en computadora o tap en celular.
- **Muévete frente a la cámara** para transformar el retrato.
- **En desktop, GESTOS comienza activado en DEDOS (1–10).** En opciones puedes elegir APUNTAR (índice sobre un botón durante 900 ms) o DEDOS (suma de ambas manos, de 1 a 10, mantenida 850 ms). En móvil se usa tap.
- **Graba tu composición** y vuelve a pulsar el botón para detener y guardar el video.

La grabación incluye la cámara con efectos, el título, la firma, los botones de efectos y los controles visibles. El filtro se aplica a la cámara; la interfaz conserva sus colores. No incluye el texto informativo del proyecto ni audio.

## Diez efectos

| Modo | Efecto | Qué hace |
| --- | --- | --- |
| 1 | **Pirámide** | Franjas de rostro y cuerpo con cambios progresivos de escala y manos ampliadas. |
| 2 | **Invertido** | Recortes escalonados que alteran las proporciones del retrato y el cuerpo. |
| 3 | **Mosaico** | Cuadros que repiten y desplazan fragmentos del rostro y el torso. |
| 4 | **Bandas de ojos** | Repeticiones horizontales de los ojos que expanden la cabeza. |
| 5 | **Multiojos** | Una composición de ojos multiplicados sobre el rostro. |
| 6 | **Collage** | Cabello, ojos, nariz y boca reorganizados en un collage de recortes. |
| 7 | **Retrato infinito** | Retratos anidados que convergen en un ojo. |
| 8 | **Cubo de cristal** | Planos fotográficos con refracción y reflejos. |
| 9 | **Aros temporales** | Seis aros que giran lentamente alrededor de un centro ocular fijo. |
| 10 | **Time Warp Scan** | Franjas temporales que dibujan el movimiento en la mitad derecha de la imagen. |

## Controles y opciones

| Control | Acción |
| --- | --- |
| **1–9 / 0** | Seleccionar los efectos 1–9 / 10 en computadora. |
| **AUTO** | Cambiar de efecto automáticamente, con intervalo de 4 a 12 segundos. |
| **ESPEJO / tecla F** | Invertir horizontalmente la cámara. |
| **MODO LIGERO · 12 FPS** | Menor resolución, efectos y grabación a 12 FPS y cristal simplificado. Desactivado por defecto; se cambia antes de grabar. |
| **FILTRO** | Blanco y negro, contraste ligeramente aumentado y grano suave. Comienza activado en móvil y escritorio. |
| **GESTOS** | Activo por defecto en desktop en DEDOS (1–10). Puedes cambiar a APUNTAR desde CONTROL DE MANO. En móvil se mantiene el tap. |
| **Tecla T** | Activar o desactivar AUTO. |
| **CÁMARA** | Elegir una cámara en computadora o alternar frontal/trasera en dispositivos táctiles, cuando estén disponibles. |
| **GRABAR** | Iniciar la grabación; pulsar de nuevo para finalizarla. |
| **PANTALLA COMPLETA** | Mostrar la cámara y el selector de efectos en una vista inmersiva. |

La interfaz se adapta a computadora, celular y tablet, en vertical u horizontal. Al grabar, se conserva la resolución inicial del video aunque cambie la orientación de la pantalla.

## Navegadores y dispositivos

El proyecto incorpora una ruta de detección para **Safari en iPhone, iPad y Mac**, además del procesamiento en segundo plano utilizado por otros navegadores compatibles. En móvil se reduce la resolución de procesamiento para aligerar los efectos.

- Usa un navegador actualizado y permite el acceso a la cámara.
- La experiencia necesita **HTTPS** o **localhost**.
- El formato de grabación depende del navegador; se prioriza **MP4 en Apple** cuando está disponible.
- Al finalizar aparece una vista previa para descargar el video y, si el dispositivo lo admite, compartirlo o guardarlo mediante sus opciones nativas.
- La fluidez depende de la cámara y la capacidad del dispositivo.

Las pruebas automatizadas incluyen Chromium y WebKit en Windows. La cámara física y el guardado en iOS/macOS todavía requieren validación en dispositivos Apple reales. Consulta los detalles en [Compatibilidad Apple](docs/APPLE-COMPATIBILITY.md).

## Cámara y procesamiento

Los fotogramas de la cámara se procesan en el navegador; el código del proyecto no los sube a un servidor. La detección utiliza **MediaPipe Tasks Vision**, cuyos modelos y archivos se descargan desde jsDelivr y Google, por lo que se necesita conexión a Internet para cargarlos.

## Ejecutar en tu computadora

Para probar la experiencia basta con abrir la [web publicada](https://mrtronch.github.io/GlitchSlices/). Si quieres trabajar con el código:

1. Descarga o clona este repositorio.
2. Con Node.js instalado, abre una terminal dentro de la carpeta del proyecto.
3. Ejecuta:

```sh
npm start
```

Abre **http://127.0.0.1:4173/** y activa la cámara. No es necesario instalar dependencias para iniciar este servidor.

En Windows, haz doble clic en `INICIAR_WEB.bat`: con Python 3 instalado, inicia el servidor y abre el navegador automáticamente. Reutiliza la instancia del mismo sitio o busca otro puerto si está ocupado. Deja la ventana del servidor abierta mientras usas la web. Evita abrir `index.html` directamente: la cámara y los módulos necesitan un servidor.

### Pruebas

```sh
npm test
```

Ver [validación del proyecto](docs/VALIDACION.md) y [compatibilidad Apple](docs/APPLE-COMPATIBILITY.md).

## Estructura del proyecto

- `index.html` y `styles.css`: interfaz adaptable, controles y animaciones.
- `src/app.js`: cámara, interacción y grabación.
- `src/interface-recording.js`: composición del video con interfaz, sin captura de pantalla.
- `src/effects.js` y `src/body-slices.js`: composiciones y recortes.
- `src/vision-client.js`, `src/vision-runtime.js` y `src/vision-worker.js`: detección y alternativas de compatibilidad.
- `assets/`: recursos gráficos y tipografía.
- `tests/`: pruebas automatizadas.
- `docs/`: documentación y referencias del proyecto.

## Créditos

**Concepto y dirección artística: MR TRONCH.**

Desarrollado con asistencia de IA a partir del proyecto original de efectos en Python.

Tecnologías: JavaScript, Canvas 2D, MediaPipe Tasks Vision y APIs de cámara y grabación del navegador. Tipografía de títulos: **Archivo Black**, distribuida con su licencia OFL en `assets/fonts/`.

MediaPipe, sus modelos y los recursos de terceros conservan sus respectivas licencias. Este repositorio no establece una licencia abierta para el código artístico.

---

### [↗ ENTRAR A GLITCH SLICES](https://mrtronch.github.io/GlitchSlices/)


### Selector desktop

Los diez efectos aparecen en una sola columna vertical en el lateral derecho, también en pantalla completa. En ventanas de poca altura el selector permite desplazamiento vertical. Los controles por teclado y clic continúan disponibles. El reconocimiento de dedos necesita que las manos estén visibles y con buena iluminación.

La primera pantalla muestra la experiencia completa. El texto descriptivo queda más abajo, al desplazarse.

### Modo ligero

MODO LIGERO · 12 FPS reduce la resolución y limita el dibujo de los efectos a 12 imágenes por segundo. La detección de manos conserva su frecuencia habitual y la selección se comprueba independientemente del dibujo. El cristal usa reflejos de menor resolución y actualizaciones más espaciadas. La grabación mantiene la interfaz y se captura a 12 FPS, con menor resolución y bitrate. El toggle se bloquea durante la grabación para mantener constante la tasa del archivo. Al detenerla puede desactivarse para volver al modo normal.
