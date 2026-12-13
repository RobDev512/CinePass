# CinePass — Estreno oficial v1.0.0

Equipo 5, Los HTTPepes · Programación Web · Diciembre de 2026

## Estado de entrega

Base del cierre: `0c3b3a3`, rama `feat/estreno-oficial`. Se conservan los módulos originales: Inicio y Cartelera (Robert); Detalle y Asientos (Lance); Confirmación y Mis boletos (Iván Vladimir); Administración (Jorge). Robert integró backend y módulos. Cuenta es una pantalla adicional. La guía inicial PDF y los documentos de integración se conservan como historial del equipo.

Comprobaciones reportadas por Robert sobre la base: 16/16 pruebas de Node, `npm audit --omit=dev` sin vulnerabilidades detectadas, sesiones estables, boleto visible al confirmar, archivo privado visible en Manage Blobs y datos conservados tras Redeploy de Preview. Se revisaron capturas de iPhone SE, iPhone 16 e iPad Mini. Las capturas son del modo oscuro y no sustituyen una auditoría completa de accesibilidad.

## Rúbrica de entrega (100 puntos)

Fuente: [Guía de trabajo del equipo](Guia_Equipo_CinePass.pdf), p. 9, sección «Rúbrica del profesor». Esta matriz identifica evidencias, no asigna calificaciones.

| Criterio | Puntos | Evidencia y verificación |
|---|---:|---|
| 5 o más pantallas funcionales | 10 | Siete interfaces originales más Cuenta; recorrido de reserva. |
| HTML semántico | 15 | Etiquetas, encabezados, formularios y navegación; comprobar teclado y accesibilidad. |
| Diseño CSS | 15 | Identidad visual, adaptación móvil/tablet; revisión de capturas. |
| Navegación | 5 | Recorrido Inicio → Cartelera → Detalle → Asientos → Confirmación → Mis boletos. |
| JavaScript del cliente | 10 | DOM, eventos, arreglos, funciones y fetch. |
| Formularios y validaciones | 10 | Errores de cuenta, datos de sala/función y validación de reservas. |
| API REST | 10 | Colección Postman, GET/POST/PUT/DELETE, JSON y códigos HTTP. |
| CRUD completo | 10 | Alta, consulta, modificación y eliminación de películas, salas y funciones; restricciones de integridad. |
| Video de demostración | 10 | Video funcional de 12 a 15 minutos, explicación y participación de todos; verificar entrega. |
| Colaboración GitHub | 5 | Historial de commits, ramas, aportaciones y PR; recopilar evidencias. |
| Total | **100** | Puntaje máximo, no nota obtenida. |

## Antes de fusionar

- [ ] `npm ci`, `npm test` (16 pruebas), `npm audit --omit=dev`, `git diff --check` y estado limpio después del commit.
- [ ] Preview del commit final: Inicio, Cartelera, Cuenta, Mis boletos y Administración; comprobar el indicador v1.0.0.
- [ ] Cliente ficticio: crear reserva, consultar boleto, intentar asiento ocupado desde otro cliente y comprobar aislamiento. Administrador: cancelar y verificar liberación; crear/editar/eliminar registros ficticios sin relaciones.
- [ ] Postman: importar colección, configurar `baseUrl`, iniciar sesión con el rol necesario, consultar recursos y probar escrituras solo con registros de prueba. Ajustar variables de fecha, sala, película y función a valores reales del entorno. No ejecutar todo como lote.
- [ ] Revisar funcionamiento por teclado, movimiento reducido, medios externos y derechos de uso de carteles y tráileres. No confundir el prototipo con un servicio comercial.

## Publicación

1. Revisar el Pull Request de `feat/estreno-oficial` a `main`; tras comprobar Preview, actualizar el estado de v1.0.0 en `public/docs/ROADMAP.md` a Publicada para la integración. No marcar como completada la entrega del video si no existe.
2. Fusionar el PR y comprobar el despliegue Production en https://cinepass-zeta.vercel.app/. Debe mostrar v1.0.0 y responder a `/api/salud`, `/api/peliculas`, `/api/salas` y `/api/funciones`.
3. Verificar registro ficticio, inicio de sesión, una reserva, Mis boletos y cancelación en Production. En Manage Blobs debe existir `cinepass/production/datos.json`, separado del Preview. No copiar registros de prueba de Preview ni borrar archivos existentes.
4. Publicar una GitHub Release `v1.0.0` desde `main` con título «CinePass v1.0.0 — Estreno oficial». Verificar el sitio y el enlace de la Release. La publicación real requiere la acción del equipo.
5. Entregar el video funcional, repositorio, URL pública y evidencias requeridas por el profesor. No exportar secretos, cookies, correos reales ni el JSON privado.

## Guion sugerido de demostración (13 minutos)

| Tiempo | Contenido | Responsable sugerido |
|---|---|---|
| 0:00–2:00 | Presentación, problema, Inicio y Cartelera | Robert |
| 2:00–5:00 | Detalle, función, selección de asientos y disponibilidad | Lance |
| 5:00–8:00 | Cuenta, confirmación, pago simulado, Mis boletos | Iván Vladimir |
| 8:00–11:00 | CRUD administrativo, restricciones y cancelación | Jorge |
| 11:00–13:00 | API y Postman, arquitectura, persistencia y colaboración | Robert / equipo |

El video conceptual de tres minutos es histórico; no sustituye el video funcional exigido. El reparto es una propuesta ajustable por el equipo.

## Notas de mantenimiento

No guardar secretos en Git. No se requieren más funcionalidades para este cierre. Mantener la suite de pruebas, las aportaciones de los integrantes y los documentos históricos. Las próximas mejoras se gestionan como nuevas versiones. Las limitaciones se describen en [Arquitectura](ARQUITECTURA.md) y [Almacenamiento](ALMACENAMIENTO.md).
