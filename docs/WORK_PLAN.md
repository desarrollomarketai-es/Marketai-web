# MarketAI — Plan de trabajo y control de calidad

Rama de trabajo: `marketai/redesign-and-functional-audit`  
Rama protegida de referencia: `main`

## Objetivo

Convertir MarketAI en una plataforma comercial tecnológica de nivel profesional: identidad visual futurista y consistente, experiencia responsive, módulos conectados a operaciones reales, backend seguro y base MariaDB lista para desplegar. Mercado Pago se habilitará recién después del despliegue, con credenciales oficiales y validación real del proveedor.

## Etapa 1 — Inventario y línea base

- [x] Inventario recursivo del repositorio.
- [x] Crear rama de trabajo independiente.
- [x] Identificar stack, pantallas, esquema de datos y rutas API.
- [x] Ejecutar build y verificación TypeScript en GitHub Actions con Node.js 24.
- [x] Incorporar formulario comercial público sin requerir cuenta y su bandeja de consultas en administración.
- [ ] Completar matriz pantalla → acción → endpoint → tabla.
- [x] Revisar estáticamente el circuito base del portal cliente (dashboard, tickets y descargas) y contrastarlo con sus rutas backend; la CI del commit 3e2bad2 completó TypeScript, pruebas automatizadas, verificación de esquema MariaDB y build de producción.
- [x] Conectar todas las secciones principales de Home a textos ES/EN/PT.
- [x] Traducir navegación, títulos y llamadas a la acción de páginas de soluciones.
- [x] Traducir formularios, mensajes de envío y tarjetas principales de contacto/soporte.
- [x] Traducir páginas de inicio de sesión y registro, incluida la validación y estados de envío.
- [x] Traducir la página comercial de Conductores Pro y sus mockups conceptuales.
- [x] Traducir navegación, métricas principales, acciones de licencias/cuentas y estados/prioridades de tickets del panel administrativo.
- [x] Traducir navegación, métricas, secciones principales, descargas y soporte del Portal Cliente.
- [x] Retirar promesas de aprobación de creatividades no implementadas y referencias de tienda que asumían WooCommerce como plataforma única.
- [x] Traducir íntegramente el contenido descriptivo de las soluciones principales al inglés y portugués (commit 3e2bad2); quedan por revisar textos secundarios y tablas/estados de algunas vistas.

## Etapa 2 — Identidad visual y experiencia

- [x] Definir experiencia visual oscura, premium y tecnológica.
- [x] Rediseñar Home con composición visual de IA, profundidad, iluminación, tarjetas y secciones comerciales.
- [x] Rediseñar navegación y footer.
- [x] Establecer tema oscuro como predeterminado.
- [x] Rediseñar página comercial de Conductores Pro.
- [x] Rediseñar panel administrativo con datos operativos reales y estados de tickets.
- [x] Rediseñar acceso, registro y soporte con el sistema visual MarketAI.
- [x] Aplicar el sistema oscuro premium al portal cliente.
- [x] Completar páginas comerciales detalladas por solución con alcance, beneficios, proceso y preguntas frecuentes.
- [x] Mostrar únicamente módulos respaldados por suscripciones vigentes o licencias activas en el portal de clientes.
- [x] Exigir período de suscripción vigente para conceder acceso a módulos del portal.
- [x] No conceder acceso permanente a partir de órdenes: los planes actuales son recurrentes y el pago aprobado por sí solo no constituye un entitlement.
- [x] Establecer cero días de prueba por defecto en planes nuevos y documentar migración para bases existentes.
- [x] Evitar que el registro público emita automáticamente pruebas, suscripciones o licencias; el alta de cuenta no equivale a una contratación.
- [x] Incorporar selector de idioma y tema también en el menú móvil.
- [ ] Completar revisión responsive y de estados vacíos/errores en todas las pantallas.
- [ ] Revisar responsive, accesibilidad, estados de carga, error y vacío.

## Etapa 3 — Funcionalidad y datos

- [x] Normalizar correo y validar longitudes de registro/login.
- [x] Restringir rutas administrativas al rol admin.
- [x] Proteger las vistas del portal cliente y administración en la navegación de la aplicación.
- [x] Resolver el rol actual desde MariaDB en cada petición autenticada para revocar cambios de permisos sin esperar la expiración del JWT.
- [x] Incorporar lectura operativa de clientes, productos, planes, suscripciones, órdenes, licencias y tickets.
- [x] Calcular métricas administrativas de suscripciones y licencias considerando únicamente períodos no vencidos, incluyendo la vigencia de la suscripción vinculada a cada licencia.
- [x] Mostrar estados efectivos vencidos en las tablas administrativas, aunque el estado persistido aún figure como active/trialing.
- [x] Evitar sumar importes de monedas distintas en un único indicador: los ingresos aprobados del resumen se limitan a ARS hasta implementar conversión con tipo de cambio verificable.
- [x] Incorporar actualización del estado de tickets con auditoría.
- [x] Registrar consultas comerciales públicas con consentimiento y seguimiento de estado desde administración.
- [x] Eliminar métricas, estados, campañas, creatividades y enlaces ficticios del portal cliente.
- [x] Mostrar historial real de órdenes y suscripciones en el Portal Cliente.
- [x] Incorporar alta, edición y activación/desactivación de productos y planes desde administración, con auditoría.
- [x] Impedir cambios retroactivos de precio, moneda, período o prueba en planes que ya tengan suscripciones u órdenes; crear un plan nuevo para nuevas condiciones.
- [x] Incorporar revocación/reactivación administrativa de licencias con transacción, validación de vencimiento/suscripción y auditoría.
- [x] Deshabilitar reactivación en la interfaz cuando la licencia o la suscripción vinculada no estén vigentes.
- [x] Incorporar estado de cuenta active/suspended, migración MariaDB 004 y suspensión/reactivación administrativa de clientes con auditoría.
- [x] Bloquear login y toda petición autenticada de cuentas suspendidas; los roles admin/soporte/finanzas no se pueden suspender desde este flujo.
- [ ] Completar acciones administrativas de órdenes y suscripciones después de integrar webhooks verificados de Mercado Pago; los estados de pago no se modificarán manualmente.
- [ ] Verificar aislamiento de datos por cliente y autorización en cada ruta mediante pruebas HTTP multiusuario; las consultas cliente implementadas ya filtran por `client_user_id` en SQL.
- [x] Implementar API inicial de proyectos, campañas y snapshots de métricas para Portal Cliente y administración; importación manual explícita y rechazo de fuente `meta_api` hasta OAuth verificado.
- [x] Implementar API de creatividades: carga privada cliente/equipo, validación binaria JPG/PNG/WebP/MP4/PDF, límite 20 MB, UUID, checksum SHA-256, descarga autenticada y registro transaccional de revisiones.
- [x] Añadir pruebas unitarias de validación de firmas de archivos y fechas; CI 322 aprobó TypeScript, tests, MariaDB y build.
- [x] Crear modelo MariaDB para proyectos de clientes, campañas Meta, snapshots de métricas, archivos creativos y revisiones (migración 005).
- [x] Documentar contrato de API, controles multi-tenant, almacenamiento privado y criterios de aceptación de Agencia/Tiendas en docs/CLIENT_DELIVERY_WORKSPACE.md.
- [ ] Añadir pruebas de integración de aislamiento multiusuario, carga/descarga privada y ciclo de revisión.
- [x] Añadir pruebas unitarias de fechas ISO y rechazo de fechas imposibles para la API de proyectos/campañas/métricas; CI 319 aprobó TypeScript, tests, MariaDB y build.
- [ ] Completar los módulos operativos de Agencia en el Portal Cliente: API inicial de proyectos/campañas/métricas/creatividades/revisiones implementada; faltan pruebas HTTP y de filesystem, controles E2E y pantallas conectadas.
- [ ] Implementar el módulo de tiendas/servicios contratados en el Portal Cliente: asignación del proyecto, estado, hitos y entregables. El modelo de proyectos admite online_store, pero falta API de asignación/seguimiento y su interfaz.
- [x] Añadir pruebas automatizadas de regresión para reglas de expiración y vinculación de suscripciones/licencias (seis casos ejecutados en CI).
- [ ] Añadir pruebas de integración para expiración de sesiones, revocación de roles y acceso a rutas privadas.
- [x] Crear endpoint de descarga privada con autenticación, licencia activa/vigente, suscripción asociada vigente, validación de ruta y protección contra symlinks.
- [x] Mostrar nombre del producto correcto en cada versión descargable y conservar el nombre/extensión segura del archivo publicado.
- [x] Exigir suscripción vigente al validar licencias vinculadas a una suscripción, además de verificar estado y vencimiento de la propia licencia.
- [x] Impedir mediante clave foránea que una suscripción se elimine mientras tenga licencias vinculadas (migración 003), evitando que queden como licencias independientes.
- [x] Incorporar verificación de esquema y migraciones sobre MariaDB 10.11 efímera en CI, incluida repetibilidad de las migraciones.
- [ ] Probar formulario comercial, permisos de administración y estados de consulta con MariaDB real en entorno de integración.
- [ ] Probar descarga con MariaDB y archivo real en entorno de integración.
- [ ] Revisar consistencia transaccional y manejo de errores.

## Etapa 4 — Seguridad y preparación de producción

- [x] Desactivar la preferencia de pago simulada y el webhook que podía aprobar órdenes sin consultar al proveedor.
- [x] Endurecer CORS y exigir configuración de producción.
- [x] Reemplazar credenciales MariaDB fijas en Docker por variables de entorno.
- [x] Agregar cabeceras HTTP básicas y límite de JSON a 1 MB.
- [x] Agregar `.gitignore` para secretos y archivos locales.
- [x] Agregar rate limiting básico a registro, login, validación de licencias y soporte.
- [x] Configurar confianza explícita por cantidad de proxies para que el rate limiting use IPs reales sin aceptar cabeceras reenviadas falsificadas.
- [x] Validar formato de email y longitudes de datos principales.
- [ ] Revisar rate limiting distribuido y cabeceras de seguridad adicionales.
- [x] Retirar afirmaciones legales no respaldadas sobre cifrado integral, renovaciones automáticas, cancelación desde el portal y pruebas de siete días.
- [ ] Completar revisión legal profesional de términos y privacidad antes de habilitar ventas y pagos.
- [ ] Revisar permisos de soporte/finanzas/admin con mínimo privilegio.
- [ ] Revisar logs y datos personales.
- [ ] Preparar variables de entorno y despliegue MariaDB.

## Etapa 5 — Pruebas y cierre de hoy

- [x] TypeScript sin errores: GitHub Actions, Node.js 24, ejecución 27/12/2026.
- [x] Build de producción: GitHub Actions, Node.js 24, ejecución 27/12/2026.
- [x] Incorporar pruebas automatizadas reales de resolución de entitlements con Node.js test runner y ejecutarlas en CI.
- [x] Incorporar prueba de integración de esquema/migraciones MariaDB 10.11 en CI.
- [ ] Sustituir/revisar el script legacy de auditoría, que conserva simulaciones y no debe presentarse como prueba de integración.
- [ ] Pruebas de circuitos de registro, login, portal, soporte, administración y licencias.
- [ ] Auditoría final de enlaces, botones y navegación.
- [ ] Publicar resumen de hallazgos resueltos y pendientes.

## Etapa 6 — Despliegue y Mercado Pago (mañana)

- [ ] Contratar y preparar VPS.
- [ ] Instalar runtime, reverse proxy, HTTPS y MariaDB.
- [ ] Desplegar MarketAI con secretos de producción.
- [ ] Verificar health checks, logs, backups y restauración.
- [ ] Configurar Mercado Pago Sandbox con credenciales oficiales.
- [ ] Crear preferencias reales, verificar firma del webhook y consultar estado del pago a la API oficial.
- [ ] Probar idempotencia, pagos rechazados, reembolsos y renovación/cancelación antes de habilitar producción.

## Hallazgos iniciales confirmados

1. El endpoint anterior de creación de pagos fabricaba un identificador de preferencia y una URL, no una preferencia emitida por Mercado Pago.
2. El webhook anterior podía marcar una orden arbitraria como aprobada sin validar firma ni consultar el pago al proveedor.
3. La página de Conductores Pro llamaba a ese flujo de pago simulado. Se retiró esa llamada y se informa que la contratación se habilitará tras el despliegue.
4. El panel cliente contenía métricas y creatividades de demostración; se retiraron y ahora muestra estados honestos sin conexión o sin datos. La auditoría del 28/12/2026 confirma que las pestañas Meta Ads, Creatividades y Tienda siguen siendo placeholders: no existen endpoints/tablas de campañas, métricas, carga de materiales, aprobaciones ni asignación de proyectos de tienda. No deben presentarse como módulos operativos hasta implementar y probar ese circuito.
5. El panel administrativo consulta datos reales, permite gestionar altas y activación/desactivación de productos y planes, actualizar tickets y consultas comerciales, suspender/reactivar cuentas de clientes y revocar/reactivar licencias, con auditoría. Las órdenes y suscripciones permanecen en modo lectura hasta integrar Mercado Pago y sus notificaciones verificadas.
6. El seed apuntaba a un APK no presente en el repositorio y a una versión no verificada; se eliminó la publicación automática. Se añadió descarga privada condicionada a licencia activa, pero no se puede probar hasta publicar un APK verificado.
7. El proyecto dispone de un script de auditoría que simula comprobaciones; no constituye por sí solo pruebas de integración ni valida las rutas reales.
8. La configuración anterior incluía credenciales MariaDB fijas en Docker, metadatos genéricos y un README de plantilla; se corrigieron.

## Reglas de trabajo

- No modificar `main` durante la implementación.
- No considerar una pantalla terminada por su apariencia: sus acciones deben estar conectadas y probadas.
- No presentar datos de ejemplo como datos reales.
- No aprobar ni simular pagos.
- No afirmar que una prueba pasó si no se ejecutó y verificó.
- Mantener una única rama de trabajo y preparar una entrega consolidada.
