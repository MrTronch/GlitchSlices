# Grabación con interfaz

El video se compone en un canvas aparte: cámara, título, firma, selector de efectos y controles visibles. El texto descriptivo, las notificaciones y las ayudas de gestos no se incluyen. El filtro blanco y negro se aplica solo a la cámara, conservando el amarillo de la interfaz.

Los iconos SVG se preparan al iniciar y se reutilizan. La geometría se actualiza cuatro veces por segundo para adaptarse al diseño y reducir mediciones por fotograma. El video conserva sus dimensiones iniciales y ajusta la composición si cambia la orientación. Se mantiene el guardado MP4/WebM según soporte, con vista previa, descarga y compartir cuando esté disponible.

La interfaz ocupa la primera pantalla y el texto del proyecto comienza debajo.

Validación: videos generados y decodificados con cámara simulada en Chromium, desktop 1440×1000 y móvil 390×844. Se verificaron la cámara en blanco y negro, los elementos amarillos, el título, el selector y los controles, además de la posición del texto fuera de la primera pantalla. Sigue pendiente comprobar captura/guardado con dispositivos Apple físicos.
