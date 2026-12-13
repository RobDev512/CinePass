# CinePass — Cierre v0.9.0 | Reservación conectada

Equipo 5, Los HTTPepes · 12 de diciembre de 2026

> Documento histórico. Para el estado de entrega consulta [CIERRE_V1.0.0.md](CIERRE_V1.0.0.md).

La guía PDF de noviembre se conserva como evidencia de planeación y fuente de la rúbrica (p. 9). Este documento actualiza el estado de los módulos, no sustituye la rúbrica ni acredita una nota.

| Módulos originales | Responsable de interfaz | Estado implementado |
| --- | --- | --- |
| Inicio y Cartelera | Robert | Catálogo real y filtros |
| Detalle y Asientos | Lance | Funciones, tráileres y disponibilidad por API |
| Confirmación y Mis boletos | Iván Vladimir | Reserva, consulta propia, folio y QR de prueba |
| Administración | Jorge | CRUD de catálogo/programación; consulta y cancelación de reservas |

Robert integró los módulos, backend, cuentas y permisos. Cuenta es una pantalla adicional; no sustituye ningún módulo original.

## Verificación antes de integrar a main

- [ ] `npm ci` y `npm test` (11 pruebas esperadas, 0 fallos; también `node --test`).
- [ ] Inicio, Cartelera y Detalle: ocho películas en semilla limpia; filtros y tráileres (reproducción ya confirmada por Robert).
- [ ] Crear cliente ficticio, elegir función, seleccionar dos asientos, confirmar y consultar Mis boletos; cerrar sesión y volver a entrar sin reiniciar Express.
- [ ] Con otro cliente, verificar que los asientos están ocupados y no se aceptan duplicados; comprobar aislamiento de boletos (404 para folio ajeno).
- [ ] Sin sesión y como cliente, comprobar escritura administrativa rechazada (401/403); como administrador, crear, editar y eliminar una película temporal sin relaciones; verificar cambios en Cartelera.
- [ ] Cancelar reserva como administrador para una función vigente; comprobar historial, liberación de butacas y ausencia de doble cancelación.
- [ ] Revisar indicadores v0.9.0, roadmap, palomitas y modo DEMO de Pages cuando se publique. No guardar datos privados ni credenciales.

## Rúbrica (guía original, página 9)

| Criterio | Puntos | Evidencia y pendiente |
| --- | ---: | --- |
| Cinco o más pantallas | 10 | Siete módulos y Cuenta implementados; probar recorrido |
| HTML semántico | 15 | Estructura existente; auditoría semántica y accesibilidad pendiente |
| Diseño CSS | 15 | Identidad y extras conservados; revisar responsive y contraste |
| Navegación | 5 | Enlaces y flujo implementados; probar acceso y retorno |
| JavaScript cliente | 10 | DOM, eventos, filtros y fetch; pruebas de cliente |
| Formularios y validaciones | 10 | Cliente y servidor; probar errores en navegador |
| API REST | 10 | GET/POST/PUT/DELETE, JSON y estados; suite y Postman |
| CRUD completo | 10 | Películas, salas y funciones en memoria; demostrar desde UI; persistencia duradera pendiente si se exige |
| Video demostrativo | 10 | Pendiente: 12–15 min, todo el equipo; el conceptual no cuenta |
| Colaboración GitHub | 5 | Aportaciones documentadas; verificar commits, PR y participación en remoto |
| Total | 100 | No es una calificación asignada |

## Alcance y siguientes pasos

Express guarda cuentas, sesiones, programación y reservas en memoria. No hay base de datos duradera ni coordinación entre instancias; la cancelación no es DELETE de reservas. La rúbrica original de la guía exige CRUD desde la interfaz; la propia planeación añade guardado persistente. No darlo por cumplido entre reinicios. Para v1.0.0, resolver persistencia o acordar explícitamente alcance con el profesor, comprobar Vercel, revisar uso público de carteles externos y completar responsive, evidencias y video. No usar datos personales reales ni presentar el proyecto como servicio comercial.

Referencias internas: [README](../README.md), [API](RESERVACIONES_API.md), [catálogo](CATALOGO_REAL.md), [roadmap](../public/docs/ROADMAP.md), [guía histórica](Guia_Equipo_CinePass.pdf).
