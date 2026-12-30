# MODO LIGERO · 12 FPS

Desactivado por defecto en desktop y móvil.

- Efectos y composición del video a 12 FPS. La interfaz y la selección de gestos no se limitan a esa tasa.
- Resolución de cámara procesada: hasta 640 px por lado en desktop y 480 px en móvil.
- Reflejos del cubo: hasta 32 px por plano en desktop / 24 px en móvil; actualización cada 200 ms.
- Detección facial y de manos con la cadencia habitual: 100 ms desktop / 135 ms móvil. Pose y segmentación se espacian a 500 ms.
- Grabación con interfaz: captureStream a 12 FPS, hasta 960 px de lado mayor en desktop / 720 px en móvil, bitrate reducido.
- El toggle queda bloqueado durante la grabación y vuelve a habilitarse al detenerla. No recrea el stream de cámara para cambiar de calidad.

Pruebas: temporizador de 12 FPS con pantalla de 60 Hz y recuperación tras pausa; perfiles de calidad y cadencia de gestos. En Chromium con cámara/manos simuladas se midieron 25–26 dibujos en 2,1 s, se comprobó selección por diez dedos, cristal simplificado, grabación con tasa solicitada de 12 FPS y video decodificado, y retorno al modo normal. La mejora de rendimiento depende del dispositivo y requiere valoración en cámara real.
