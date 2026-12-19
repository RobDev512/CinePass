# Roadmap de CinePass

**Versión vigente: v1.0.0 — Estreno oficial**
**Estado:** Desarrollo académico finalizado; transición al desarrollo personal.
**Actualizado:** 19 de diciembre de 2026

CinePass nació como proyecto final de Programación Web del Equipo 5, Los HTTPepes, del Instituto Tecnológico de Tepic.

La etapa académica concluyó con la publicación de v1.0.0 y la entrega del proyecto. A partir de esta base, CinePass continúa como proyecto personal mantenido por Robert, conservando el historial y el reconocimiento de las contribuciones originales.

## Organización del desarrollo

| Etapa | Bloque | Versiones |
| --- | --- | --- |
| Académica | Construcción de interfaces | v0.1.0 a v0.7.0 |
| Académica | Integración funcional | v0.8.0 a v1.0.0 |
| Personal | Evolución y consolidación | v1.1.0 a v1.5.0 |
| Personal | Expansión del ecosistema | v1.6.0 a v2.0.0 |

Estados de los hitos: Publicada, En desarrollo, Planeada y Objetivo.

Las versiones futuras representan una planificación flexible, no compromisos de publicación ni funcionalidades disponibles.

Las correcciones menores podrán publicarse como versiones de parche y registrarse en CHANGELOG.md.

# Etapa I — Desarrollo académico

Estado: Finalizada.

Los hitos siguientes conservan el registro histórico del desarrollo académico, incluyendo sus responsables, objetivos, alcances y limitaciones originales.

---

## v0.1.0 — Encendido de cabina
**Estado:** Publicada  
**Responsables:** Robert  
**Objetivo:** Establecer la base del proyecto e integrar Inicio.

### Implementado
- [x] Estructura del proyecto, Node.js y Express con /api/salud.
- [x] Primera interfaz de Inicio y navegación base.
- [x] Repositorio GitHub preparado para colaborar.

---

## v0.2.0 — Primera proyección
**Estado:** Publicada  
**Responsables:** Robert  
**Objetivo:** Integrar Cartelera y unificar la identidad visual de las primeras pantallas.

### Implementado
- [x] Inicio y Cartelera V2 con seis películas ficticias.
- [x] Búsqueda por título, filtro por género y contador.
- [x] Diseño adaptable, logo SVG y favicon.
- [x] GitHub Pages y publicación automática.
- [x] README, guía del equipo, video conceptual e indicador de versión.

---

## v0.3.0 — Reserva confirmada
**Estado:** Publicada  
**Responsables:** Iván Vladimir (interfaz), Robert (integración)  
**Objetivo:** Integrar Confirmación de reservación como interfaz de demostración.

### Implementado en DEMO
- [x] Resumen de película, función, asientos e importe simulado.
- [x] Formulario de datos del cliente con validaciones en JavaScript.
- [x] Método de pago simulado; sin procesar pagos reales.
- [x] Guardado temporal de la reservación en el navegador y navegación a Mis boletos.

### Dependencias
- La validación del servidor, persistencia y prevención real de reservas duplicadas se implementarán en las versiones funcionales.

---

## v0.4.0 — Boleto en mano
**Estado:** Publicada  
**Responsables:** Iván Vladimir (interfaz), Robert (integración)  
**Objetivo:** Integrar Mis boletos y conectar las cuatro pantallas disponibles en modo DEMO.

### Implementado en DEMO
- [x] Mis boletos con consulta de reservaciones temporales de la sesión.
- [x] Visualización de boleto digital, folio y código QR de demostración.
- [x] Filtros de boletos e historial de ejemplo.
- [x] Catálogo compartido y seis carteles temporales para Inicio y Cartelera.
- [x] Encabezado, pie de página e identidad visual comunes.
- [x] Flujo provisional Cartelera → Confirmación → Mis boletos.

### Dependencias
- No hay persistencia de reservaciones en base de datos, autenticación ni verificación de boletos en el servidor. El flujo provisional fue reemplazado en v0.6.0 al integrar Detalle y Asientos.

---

## v0.5.0 — Elige tu función
**Estado:** Publicada  
**Responsables:** Lance (interfaz), Robert (integración)  
**Objetivo:** Incorporar Detalle de película y conectarlo con el catálogo compartido.

### Implementado en DEMO
- [x] Ficha dinámica de las seis películas con cartel, sinopsis, clasificación y duración.
- [x] Selección de fecha, horario y sala con datos temporales.
- [x] Visualización del precio por boleto.
- [x] Navegación desde Inicio y Cartelera hacia Detalle.
- [x] Películas recomendadas con enlaces funcionales.
- [x] HTML semántico, CSS adaptable, encabezado y pie de página homologados.
- [x] Conservación de las aportaciones originales de Lance.

### Pendiente
- [x] Navegación hacia Selección de asientos habilitada en v0.6.0.
- [x] Tráileres de ocho películas incorporados en v0.9.0.
- [x] Funciones y películas conectadas a la API en v0.8.0.

---

## v0.6.0 — Tu asiento
**Estado:** Publicada
**Responsables:** Lance (interfaz), Robert (integración)
**Objetivo:** Integrar Selección de asientos y completar el recorrido del cliente en modo DEMO.

### Implementado en DEMO
- [x] Mapa de 80 asientos identificados desde A1 hasta H10.
- [x] Estados disponible, ocupado y seleccionado.
- [x] Selección múltiple con límite de seis boletos.
- [x] Cálculo dinámico del importe total.
- [x] Conexión de Detalle, Asientos, Confirmación y Mis boletos.
- [x] Compatibilidad con las seis películas del catálogo.
- [x] Validaciones de película, función y asientos.
- [x] Diseño responsivo e identidad visual homologada.

### Mejoras adicionales
- [x] Iluminación cinematográfica lateral mediante CSS.
- [x] Separación de estilos opcionales en public/css/extras/.

### Dependencias
- [x] Disponibilidad por función mediante API y datos en memoria (v0.9.0).
- [x] Validación y prevención de duplicados dentro de un proceso Express (v0.9.0).

En este hito eran simuladas en el navegador; desde v0.9.0 Express gestiona las reservas y v1.0.0 añade persistencia en Vercel. Pages conserva el DEMO.

---

## v0.7.0 — Tras bambalinas
**Estado:** Publicada
**Responsables:** Jorge (interfaz), Robert (integración)
**Objetivo:** Incorporar Administración y completar las siete interfaces.

### Implementado en DEMO
- [x] Panel administrativo con cuatro módulos.
- [x] Consulta del catálogo compartido de seis películas.
- [x] Consulta de funciones, salas y reservaciones de la sesión.
- [x] Estadísticas calculadas dinámicamente.
- [x] Búsqueda, ordenamiento de películas y paginación.
- [x] Formularios de preparación y validaciones para el futuro CRUD.
- [x] Tabla de reservaciones recientes.
- [x] Navegación entre las siete pantallas.
- [x] Identidad visual y diseño responsivo.

### Mejoras adicionales
- [x] Ilustraciones cinematográficas en las tarjetas.
- [x] Iconos decorativos de reservaciones.
- [x] Recursos opcionales organizados en css/extras/ e img/extras/.

### Dependencias
- [x] Conectar los formularios a la API REST (v0.8.0).
- [x] CRUD en memoria (v0.8.0). La persistencia duradera queda pendiente.
- [x] Permisos administrativos en Express (v0.9.0).
- [x] Validar operaciones y relaciones en el servidor (v0.8.0 y v0.9.0).

La primera fase de interfaces queda completada.
Desde v0.8.0, los formularios de películas, salas y funciones guardan modificaciones en memoria mediante la API.

---

## v0.8.0 — Sistema conectado
**Estado:** Publicada
**Responsables:** Robert (backend, API e integración)
**Objetivo:** Implementar la API REST y el CRUD administrativo siguiendo la metodología de Filmoteca de la Unidad 5.

### Implementado
- [x] Servidor Node.js y Express.
- [x] Almacenamiento mediante arreglos y objetos JavaScript.
- [x] API REST GET, POST, PUT y DELETE para películas, salas y funciones.
- [x] Respuestas JSON y códigos HTTP.
- [x] CRUD desde Administración mediante fetch, async y await.
- [x] Catálogo y programación conectados con las pantallas.
- [x] Validación de formularios y relaciones entre registros.
- [x] Prevención de cruces de horarios en una misma sala.
- [x] Cuatro pruebas automatizadas de Node.js aprobadas.
- [x] Colección Postman de 16 peticiones organizadas en carpetas.
- [x] Consultas y pruebas manuales mediante Postman.

### Dependencias y limitaciones
- [x] Conectar las reservaciones al servidor (v0.9.0).
- [x] Prevenir duplicación de asientos en un proceso (v0.9.0).
- [x] Acceso administrativo mediante cuentas (v0.9.0); persistencia duradera pendiente.
- [x] Desplegar la aplicación funcional mediante Vercel (v1.0.0, Preview verificado).

El alcance original se ajustó para utilizar las tecnologías estudiadas
en clase. No se incorporaron gestores externos de bases de datos.
En ese hito los cambios del servidor permanecían en memoria hasta reiniciarlo; v1.0.0 conserva ese modo en local y añade Blob en Vercel.

---


## v0.9.0 — Reservación conectada
**Estado:** Publicada  
**Responsables:** Robert (backend e integración), equipo (pruebas de sus módulos)  
**Objetivo:** Completar la integración funcional de reservaciones, asientos, boletos y Administración en un proceso Express.

### Implementado
- [x] Disponibilidad por función, creación de reservas y precio calculado en el servidor; prevención de duplicados en un proceso.
- [x] Consulta de boletos propios y cancelación administrativa con liberación de asientos e historial.
- [x] Registro, inicio y cierre de sesión, cookies y roles; escrituras administrativas protegidas.
- [x] Confirmación, Mis boletos y Administración conectados por fetch; pago y QR de demostración.
- [x] Catálogo de ocho películas reales y tráileres integrados; reproducción confirmada por Robert.
- [x] Suite de 11 pruebas en el relevo y colección Postman de 26 peticiones.

### Límites y verificación final
- [ ] Repetir suite y recorrido cliente-administrador antes de integrar a main.
- [x] Integrar persistencia duradera y comprobar continuidad después de redesplegar Preview (v1.0.0).
- [ ] Revisar derechos de carteles, disponibilidad externa, responsive y evidencias de entrega en v1.0.0.

Las reservas no se editan libremente ni se borran físicamente; la cancelación conserva el historial. GitHub Pages continúa en modo DEMO. Los estados Publicada describen el alcance de cada versión tras su integración; no certifican una publicación remota ni una calificación.

---

## v1.0.0 — Estreno oficial
**Estado:** Publicada  
**Responsables:** Todo el equipo  
**Objetivo:** Entregar CinePass como demostración académica funcional; publicar después de validar la versión final.

### Implementado y comprobado
- [x] Siete interfaces originales y pantalla adicional de Cuenta.
- [x] API REST, CRUD administrativo, validaciones y roles en Express.
- [x] Sesiones firmadas y persistencia con Vercel Blob privado; ambientes Preview y Production separados por ruta.
- [x] Reintentos ante conflictos de escritura y protección mediante ETag.
- [x] Consulta inmediata de boletos y conservación de registros tras Redeploy en Preview, reportadas por Robert.
- [x] 16 pruebas automatizadas aprobadas y auditoría de dependencias sin vulnerabilidades detectadas sobre el commit 0c3b3a3.
- [x] Revisión visual representativa en móviles y tablet, con corrección de textos obsoletos y ajustes menores.
- [x] Documentación de entrega, manual y colección de Postman.

### Verificación de entrega
- [ ] Repetir pruebas y revisión de los cambios de cierre; validar el flujo, CRUD y cancelaciones en Preview.
- [x] Integrar a main, verificar Production y publicar la Release v1.0.0.
- [x] Entregar el video funcional y las evidencias de colaboración.

La versión académica fue publicada como v1.0.0. La presentación y la entrega final se realizaron. El commit de cierre es beed51c. Las verificaciones históricas que no cuentan con confirmación específica conservan su estado original.

---

# Etapa II — Desarrollo personal

Estado: Planificación.

Responsable del mantenimiento: Robert.

Esta etapa conserva la versión académica como referencia histórica y amplía CinePass mediante actualizaciones progresivas.

---

## v1.1.0 — Nueva identidad
**Estado:** Planeada
**Responsables:** Robert
**Objetivo:** Renovar la identidad de CinePass y establecer una experiencia visual coherente para su desarrollo personal.

### Mejoras previstas
- [ ] Diseñar un nuevo logotipo y favicon, sustituyendo el monograma CP.
- [ ] Conservar el nombre CinePass y su identidad cinematográfica.
- [ ] Homologar encabezados, pies de página, componentes y recursos visuales.
- [ ] Retirar etiquetas DEMO innecesarias sin ocultar funciones simuladas.
- [ ] Mejorar diseño adaptable, accesibilidad y navegación.
- [ ] Revisar textos, errores visuales y detalles funcionales.
- [ ] Actualizar documentación y recursos de identidad.

---

## v1.2.0 — A tu manera
**Estado:** Planeada
**Responsables:** Robert
**Objetivo:** Personalizar la experiencia del usuario.

### Mejoras previstas
- [ ] Incorporar películas favoritas.
- [ ] Permitir la edición del perfil.
- [ ] Incorporar una sección de próximos estrenos.
- [ ] Implementar reseñas y valoraciones de usuarios.
- [ ] Sustituir valoraciones ficticias por información verificable.
- [ ] Permitir cancelaciones de clientes bajo condiciones configuradas.

---

## v1.3.0 — Nuevos cimientos
**Estado:** Planeada
**Responsables:** Robert
**Objetivo:** Fortalecer la arquitectura, persistencia y seguridad del sistema.

### Mejoras previstas
- [ ] Evaluar PostgreSQL y proveedores compatibles.
- [ ] Diseñar un modelo relacional y una estrategia de migración.
- [ ] Migrar progresivamente desde Vercel Blob.
- [ ] Fortalecer autenticación, sesiones y permisos.
- [ ] Incorporar recuperación de contraseña y verificación de correo.
- [ ] Mejorar el control de concurrencia de reservaciones.
- [ ] Establecer respaldos y procedimientos de recuperación.

---

## v1.4.0 — Tu entrada inteligente
**Estado:** Planeada
**Responsables:** Robert
**Objetivo:** Convertir los boletos digitales en instrumentos verificables de acceso.

### Mejoras previstas
- [ ] Generar códigos QR verificables.
- [ ] Implementar validación de boletos desde el servidor.
- [ ] Incorporar un escáner para personal autorizado.
- [ ] Prevenir la reutilización de entradas.
- [ ] Registrar accesos y validaciones.
- [ ] Incorporar notificaciones de reservación.

---

## v1.5.0 — Control de cabina
**Estado:** Planeada
**Responsables:** Robert
**Objetivo:** Ampliar las herramientas de administración y supervisión.

### Mejoras previstas
- [ ] Incorporar un panel administrativo avanzado.
- [ ] Mostrar indicadores de ocupación y reservaciones.
- [ ] Generar reportes y estadísticas.
- [ ] Incorporar filtros por periodos.
- [ ] Ampliar roles y permisos administrativos.
- [ ] Registrar operaciones administrativas relevantes.

---

## v1.6.0 — Juntos al cine
**Estado:** Planeada
**Responsables:** Robert
**Objetivo:** Facilitar reservaciones grupales y experiencias compartidas.

### Mejoras previstas
- [ ] Sustituir el límite fijo de seis boletos por una configuración administrativa.
- [ ] Permitir límites personalizados según las políticas del cine.
- [ ] Validar los límites y la disponibilidad desde el servidor.
- [ ] Adaptar la selección de asientos y sus mensajes.
- [ ] Incorporar reservaciones grupales.
- [ ] Explorar herramientas para organizar salidas al cine.

---

## v1.7.0 — Más que una película
**Estado:** Planeada
**Responsables:** Robert
**Objetivo:** Ampliar la experiencia cinematográfica con servicios complementarios.

### Mejoras previstas
- [ ] Incorporar un catálogo de alimentos y bebidas.
- [ ] Gestionar productos y precios desde Administración.
- [ ] Incorporar promociones y paquetes.
- [ ] Integrar pedidos complementarios a las reservaciones.
- [ ] Evaluar inventario y disponibilidad.
- [ ] Evaluar servicios adicionales sin comprometer el flujo principal.

---

## v1.8.0 — Cine en tu bolsillo
**Estado:** Planeada
**Responsables:** Robert
**Objetivo:** Mejorar la experiencia móvil e incorporar asistencia inteligente.

### Mejoras previstas
- [ ] Evaluar e implementar capacidades PWA.
- [ ] Mejorar la experiencia de instalación móvil.
- [ ] Incorporar notificaciones compatibles con los dispositivos.
- [ ] Desarrollar CinePass Assistant.
- [ ] Explorar recomendaciones según preferencias y presupuesto.
- [ ] Permitir asistencia para organizar funciones y salidas grupales.
- [ ] Utilizar únicamente información disponible y verificable.

---

## v1.9.0 — Nuevos horizontes
**Estado:** Planeada
**Responsables:** Robert
**Objetivo:** Expandir CinePass hacia un ecosistema de múltiples establecimientos cinematográficos.

### Mejoras previstas
- [ ] Incorporar múltiples cines y sucursales.
- [ ] Permitir mapas de asientos personalizados.
- [ ] Adaptar la administración a diferentes establecimientos.
- [ ] Desarrollar CinePass Connect.
- [ ] Incorporar enlaces a plataformas oficiales de cadenas externas.
- [ ] Evaluar fuentes autorizadas para comparar funciones y precios.
- [ ] Evaluar integraciones directas únicamente mediante acuerdos o APIs autorizadas.

---

## v2.0.0 — La gran función
**Estado:** Objetivo
**Responsables:** Robert
**Objetivo:** Consolidar CinePass como un ecosistema cinematográfico integrado.

### Mejoras previstas
- [ ] Consolidar las funcionalidades desarrolladas durante la serie 1.x.
- [ ] Revisar arquitectura, rendimiento y escalabilidad.
- [ ] Realizar una auditoría integral de seguridad y accesibilidad.
- [ ] Ampliar pruebas automatizadas y documentación.
- [ ] Revisar la viabilidad de servicios e integraciones externas.
- [ ] Evaluar pagos reales únicamente si existen condiciones técnicas y operativas adecuadas.
- [ ] Preparar una publicación estable de la nueva generación de CinePass.

---

## Control histórico de la rúbrica del profesor (100 puntos)

| Criterio | Puntos | Evidencia final a verificar |
| --- | ---: | --- |
| Cinco o más pantallas funcionales | 10 | Siete interfaces conectadas con el sistema real. |
| HTML semántico | 15 | Estructura y elementos semánticos correctos. |
| CSS y diseño visual | 15 | Diseño consistente, legible y adaptable. |
| Navegación entre pantallas | 5 | Recorridos completos sin enlaces rotos. |
| JavaScript, DOM y asincronía | 10 | Eventos, funciones, arreglos, DOM y fetch. |
| Formularios y validaciones | 10 | Rechazo de entradas inválidas con mensajes claros. |
| API REST | 10 | GET, POST, PUT, DELETE, JSON, códigos HTTP. |
| CRUD completo | 10 | Crear, leer, actualizar y eliminar desde la interfaz con persistencia. |
| Video demostrativo | 10 | Video real de 12 a 15 minutos, con participación de todos. |
| Colaboración en GitHub | 5 | Ramas, commits e integración del trabajo de todos. |
| **Total** | **100** | Verificar al finalizar; no es una calificación obtenida. |

## Mantenimiento del roadmap

- Conservar los hitos académicos y sus responsables originales.
- Actualizar el estado de cada versión según su avance comprobado.
- Registrar correcciones menores y versiones de parche en CHANGELOG.md.
- Utilizar ramas independientes, commits descriptivos y Pull Requests.
- Ejecutar pruebas antes de marcar una funcionalidad como implementada.
- No confundir funcionalidades planeadas, simuladas y operativas.
- Actualizar version.json, package.json, package-lock.json, README e indicadores HTML al publicar una nueva versión.
- Mantener intacta la etiqueta académica v1.0.0.
- Revisar la viabilidad técnica de cada integración antes de implementarla.
- Mantener la planificación flexible, sin establecer fechas de publicación no confirmadas.