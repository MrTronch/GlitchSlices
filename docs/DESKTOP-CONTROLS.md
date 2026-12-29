# Controles de desktop

- GESTOS activado por defecto solo en desktop, con DEDOS (1–10) seleccionado.
- APUNTAR: índice sobre el efecto durante 900 ms.
- DEDOS: total de dedos extendidos de ambas manos, de 1 a 10, estable durante 850 ms. Un puño no selecciona ningún efecto.
- Cambiar entre APUNTAR y DEDOS desde OPCIONES → CONTROL DE MANO.
- Selector de efectos en una única columna vertical a la derecha. Móvil conserva el tap y su disposición anterior.
- INICIAR_WEB.bat inicia Python 3 y abre automáticamente la dirección local; no inicia la cámara sin el permiso del navegador.

Validación: ocho pruebas de geometría/plataforma/dedos aprobadas. Se comprobaron las 32 combinaciones de dedos de una mano, espejo, rotación y suma de dos manos. En navegador, con cámara y landmarks simulados, se comprobó selección por dos y diez dedos, apuntar, columna derecha en desktop/fullscreen y tap en móvil. Iniciador verificado con servidor y apertura simulados. El reconocimiento con manos reales depende de iluminación, encuadre y visibilidad de los dedos.
