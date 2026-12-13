# CinePass — Extras de movimiento y notificaciones

Bloque visual posterior al cierre v0.9.0, sin cambio de versión. Base original: `df545a6`; ajuste para el lanzamiento sobre `c642459`.

- `public/css/extras/movimiento.css` y `public/js/extras/movimiento.js` concentran el extra. Los HTML enlazan ambos recursos y los módulos existentes llaman a sus funciones opcionalmente. No se altera Express, los permisos, los importes ni el almacenamiento.
- Inicio → Cartelera: transición del título mediante Web Animations API, utilizando la posición y tamaño del texto del enlace anterior. No depende de View Transitions entre documentos. El indicador espera la geometría verificada hasta 500 ms; si la sesión tarda más, se muestra sin desplazamiento. El título inicia su animación antes de pageshow y limita el desplazamiento y la escala para evitar saltos. La pista de rol en sessionStorage solo reserva la geometría del menú: los enlaces privados no se habilitan hasta verificar la sesión en Express. La navegación sigue siendo normal.
- Cartelera: reubicación de tarjetas (FLIP) y entrada de tarjetas nuevas, sin retrasar el filtro. Menú de perfil: apertura 240 ms y cierre 180 ms; Escape y clic exterior siguen funcionando. El menú queda inerte al cerrar.
- Avisos: éxito (4.5 s), información (4.5 s), error (7 s); barra de tiempo, cierre manual, pausa al pasar el puntero o enfocar. Inicio/cierre de sesión, registro y confirmación de reserva muestran el aviso al llegar a la página siguiente. Se conserva la validación en los campos, los mensajes persistentes y las confirmaciones destructivas. No se emiten avisos por cada pulsación o asiento seleccionado.
- Preferencia de movimiento reducido: se omiten animaciones de desplazamiento y la barra animada, sin eliminar los avisos ni impedir las acciones.

## Comprobación local

1. Desde Inicio, pulsar Explorar cartelera; probar también Inicio / Cartelera / Mis boletos / Administración según el rol. En navegador sin transición multipágina, comprobar que los enlaces funcionan.
2. Buscar Luca, borrar la búsqueda, elegir Aventura, combinar filtros y escribir un título inexistente; comprobar el contador y el estado vacío.
3. Abrir y cerrar el menú por avatar, clic exterior y Escape; probar clics rápidos y la navegación por teclado.
4. Iniciar y cerrar sesión, registrar una cuenta de prueba, confirmar una reservación, descargar un boleto y compartir/copiar. Probar error de formulario y de credenciales.
5. Desde Administración, crear, modificar y eliminar un registro de prueba, actualizar datos y cancelar una reservación vigente. Comprobar que se conservan los mensajes originales y los diálogos de confirmación.
6. Verificar que un aviso se oculta al agotarse la barra; comprobar pausa y cierre manual. Repetir en móvil y con movimiento reducido.
7. Ejecutar `npm test`. El ajuste visual no añadió dependencias. La versión vigente se indica en `public/data/version.json`.
