# MARKETAI — Instrucción maestra de rediseño y ampliación para Google AI Studio
**Fecha:** 22/12/2026  
**Base:** proyecto existente `marketai-web (2).zip`

## 1. Misión

Transformar el proyecto MarketAI existente en una plataforma comercial integral. No crear una aplicación nueva desde cero ni limitarse a cambiar colores. Rediseñar la experiencia completa, ampliar las pantallas y desarrollar los módulos necesarios para que:

1. MarketAI presente y venda aplicaciones, software empresarial, tiendas online, marketing, publicidad, producción de contenido, integraciones y desarrollos personalizados.
2. Cada cliente tenga un portal privado cuyo menú y permisos dependan de los productos y servicios efectivamente contratados.
3. El equipo MarketAI administre toda la actividad desde un superpanel central.
4. Los clientes puedan trabajar con MarketAI desde su portal: consultar métricas, enviar materiales, revisar anuncios, aprobarlos o pedir cambios, seguir proyectos y gestionar tiendas.
5. El sistema quede preparado para integraciones reales posteriores, sin fingir que servicios externos están conectados cuando todavía faltan credenciales, autorizaciones o infraestructura.

**Principio comercial:** «Nosotros te llevamos los clientes, ustedes solo venden». No garantizar ventas ni resultados concretos.

## 2. Instrucciones críticas: proteger el proyecto existente

Antes de modificar código:

- Inspeccionar el proyecto completo y documentar brevemente su estructura real.
- Tomar como punto de partida el código actual, no una plantilla nueva.
- Conservar React 19, Vite 8, TypeScript 7, Tailwind CSS 4, Node.js, Express y MariaDB 10.11+ con InnoDB y `mysql2/promise`.
- Conservar `server.ts`, `db/schema.sql`, `db/seed.sql`, `src/context`, `src/i18n`, `src/views`, `src/components`, autenticación, API y lógica útil existente.
- Revisar `src/App.tsx`, `Navbar.tsx`, `Footer.tsx`, `HomeView.tsx`, `ConductoresProView.tsx`, `LoginView.tsx`, `RegisterView.tsx`, `ClientDashboard.tsx`, `AdminDashboard.tsx`, `SupportView.tsx`, `LegalView.tsx`, `AuthContext.tsx`, `ThemeContext.tsx`, `LanguageContext.tsx` y las rutas/API de `server.ts`.
- No borrar ni reemplazar una función del backend solo porque la interfaz cambie.
- No cambiar el contrato existente de `/api/licenses/validate` ni romper la continuidad de Conductores Pro.
- No cambiar silenciosamente precios, versiones, períodos de prueba, datos legales ni condiciones comerciales. Los valores dudosos deben centralizarse como configuración editable y marcarse para confirmación.
- No copiar credenciales, secretos ni datos personales a la interfaz o a los repositorios.
- No ejecutar migraciones destructivas. Crear migraciones nuevas, versionadas, reversibles cuando sea razonable y compatibles con los datos existentes.
- No introducir SQLite ni PostgreSQL. La base objetivo de producción es MariaDB.
- MarketAI y NEXORA son sistemas separados, con bases independientes. No incorporar NEXORA como módulo del portal comercial.
- No modificar el proyecto Android Conductores Pro. MarketAI solamente gestiona su ficha, contratación, descargas y licencias mediante el contrato autorizado.

El ZIP contiene actualmente una SPA React con navegación por `currentView`, vistas públicas de inicio y Conductores Pro, autenticación, dashboard básico de cliente, dashboard administrativo básico, soporte y legales. La hoja `src/index.css` usa Tailwind y modo oscuro con fondo `#090D16`; el esquema MariaDB contiene diez tablas base: `users`, `products`, `plans`, `subscriptions`, `orders`, `licenses`, `license_devices`, `product_releases`, `support_tickets` y `audit_logs`. No asumir que los informes previos describen todo como funcional: comprobar el código y las APIs reales.

## 3. Nueva dirección visual de marca

Rediseñar toda la interfaz con una estética **SaaS premium, tecnológica, elegante, clara y comercial**, evitando el aspecto de plantilla genérica y evitando saturar con degradados o tarjetas sin jerarquía.

### Paleta propuesta

Usar variables CSS centralizadas y consistentes:

- Fondo principal claro: `#F5F7FB`.
- Superficie/tarjetas claras: `#FFFFFF`.
- Texto principal claro: `#172033`.
- Texto secundario: `#667085`.
- Bordes claros: `#E5EAF2`.
- Fondo principal oscuro: `#0B1220`.
- Superficie oscura: `#111C2E`.
- Superficie elevada oscura: `#17243A`.
- Texto principal oscuro: `#F4F7FC`.
- Texto secundario oscuro: `#A7B3C7`.
- Color primario de marca: `#315CF5` (azul eléctrico).
- Color secundario/tecnológico: `#18B6A4` (turquesa).
- Acento puntual: `#8B5CF6` (violeta).
- Éxito: `#159A70`.
- Advertencia: `#D99020`.
- Error: `#D94B55`.
- Información: `#3285D8`.

No usar todos los acentos simultáneamente. Azul para acciones principales; turquesa para datos/indicadores positivos; violeta solo para IA o automatización. Estados semánticos deben ser consistentes.

### Tipografía y componentes

- Tipografía recomendada: Inter o una alternativa sans-serif legible y de carga confiable.
- Escala tipográfica coherente: títulos fuertes, subtítulos claros, texto de lectura cómodo y metadatos discretos.
- Radios moderados (10–16 px), sombras suaves, bordes sutiles.
- Botones primarios, secundarios, terciarios, destructivos y estados disabled/loading.
- Inputs con label, ayuda, validación y error visible.
- Tablas profesionales con filtros, búsqueda, ordenamiento, paginación y acciones.
- Gráficos sobrios, leyendas y rangos temporales.
- Iconografía consistente (Lucide).
- Espaciado y grilla basados en un sistema común.
- Responsive real: escritorio, tablet y móvil.
- Temas claro, oscuro y automático, respetando `ThemeContext`.
- Idiomas ES/EN/PT, usando `LanguageContext` y diccionarios completos; no dejar textos visibles hardcodeados en un solo idioma.

Crear un mini design system reutilizable: tokens, botones, inputs, selects, badges, cards, modals, drawers, tabs, breadcrumbs, tables, charts, empty states, skeletons, alerts, toasts, uploader y confirm dialogs.

## 4. Arquitectura de navegación y perfiles

Organizar tres entornos claramente diferenciados:

A. Sitio público comercial.  
B. Portal privado del cliente.  
C. Panel administrativo MarketAI.

Utilizar rutas claras y protegidas. Si se incorpora un router, integrarlo sin romper los accesos actuales ni los enlaces existentes. Mantener compatibilidad temporal con `currentView` durante la migración si es necesario.

### Perfiles

- Visitante.
- Cliente individual.
- Cliente empresa/organización.
- Usuario miembro de una organización.
- Administrador.
- Ventas/CRM.
- Marketing.
- Producción de contenido/diseño.
- Soporte.
- Finanzas.

Aplicar RBAC real en backend y frontend. La interfaz puede ocultar módulos, pero el servidor debe validar cada operación y cada recurso.

### Acceso modular por contratación

Crear un modelo extensible de permisos/entitlements que relacione organización/cliente, producto o servicio, contratación, estado, plan y módulos habilitados.

Ejemplos:
- Conductores Pro: aplicación, plan, licencia, dispositivos, versiones/descargas, pagos y soporte.
- Meta Ads: resumen, cuentas conectadas, campañas, métricas e informes.
- Publicidad/contenido: carga de materiales, biblioteca, calendario, creatividades, anuncios, comentarios y aprobaciones.
- Tienda online: datos de tienda, catálogo, pedidos, clientes y métricas disponibles.
- Software empresarial: accesos al sistema contratado, usuarios, documentación y soporte.
- Desarrollo personalizado: presupuesto, contrato, proyecto, hitos, entregables y solicitudes.

Una misma cuenta puede tener varias contrataciones y ver todos sus módulos en un único portal. Nunca mostrar datos de otro cliente. No habilitar módulos solo por un parámetro enviado por el navegador.

## 5. Sitio público: páginas y contenido

Diseñar y construir estas páginas, con navegación, textos comerciales completos, imágenes y CTAs funcionales:

1. **Inicio:** hero potente, propuesta de valor, categorías, soluciones destacadas, cómo trabajamos, beneficios, proceso, casos/testimonios solo si existen, FAQ y CTA.
2. **Empresa / Nosotros:** quiénes somos, enfoque, metodología, compromiso y contacto.
3. **Soluciones / Catálogo:** filtros por categoría y fichas de producto/servicio.
4. **Aplicaciones Android:** listado extensible; Conductores Pro como primer producto confirmado.
5. **Ficha Conductores Pro:** descripción, beneficios, funcionalidades verificadas, requisitos, capturas, compatibilidad, plan y CTA. No inventar funcionalidades ni versión/precio actual.
6. **Software empresarial:** CRM, ERP, gestión, portales, automatizaciones y soluciones sectoriales.
7. **Tiendas online:** creación profesional con WordPress + WooCommerce, diseño, catálogo, carrito, pagos, envíos, pedidos, capacitación y mantenimiento.
8. **Marketing digital:** estrategia, gestión de Meta Ads, Facebook e Instagram, campañas, optimización y reportes.
9. **Publicidad y redes sociales:** gestión de contenidos y campañas.
10. **Producción de contenido:** fotografía, videos, reels, historias, banners, textos y creatividades con IA.
11. **Captación de clientes:** estrategia, tráfico, consultas, leads, seguimiento y medición.
12. **Integraciones:** WooCommerce, Shopify, Tiendanube y conectores futuros.
13. **Desarrollos personalizados:** sistemas, portales, automatizaciones e integraciones a medida; CTA de presupuesto.
14. **Planes y precios:** solo importes confirmados; servicios a medida con “Solicitar presupuesto”.
15. **Preguntas frecuentes.**
16. **Contacto / Solicitar asesoramiento.**
17. **Centro de ayuda.**
18. **Login, registro, verificación y recuperación de contraseña.**
19. **Términos, privacidad, cookies y condiciones de contratación.**

### Textos y tono

Español argentino natural, profesional, claro y directo. Evitar promesas grandilocuentes. Mensaje para comercios: **«Nosotros te llevamos los clientes, ustedes solo venden».** Explicar que MarketAI trabaja para ayudar a conseguir compradores mediante estrategia, contenido, publicidad y herramientas; los resultados dependen de presupuesto, oferta, mercado y ejecución.

Separar siempre inversión publicitaria del cliente y honorarios de MarketAI.

## 6. Portal privado del cliente

Diseñar un layout de aplicación con sidebar adaptable, encabezado, selector de organización cuando corresponda, notificaciones, perfil, buscador contextual y área de contenido.

### Módulos generales

- Inicio / Resumen.
- Mis productos y servicios.
- Suscripciones y planes.
- Pagos, órdenes y comprobantes.
- Documentos y contratos.
- Notificaciones.
- Soporte y tickets.
- Mi perfil, seguridad y preferencias.
- Usuarios y permisos de empresa (si corresponde).
- Solicitar nuevos servicios.

### Inicio del cliente

Mostrar únicamente información pertinente: servicios activos, estados, tareas, aprobaciones pendientes, vencimientos, pagos, actividad reciente y accesos rápidos. No mostrar KPIs inventados como reales. En modo demo, indicar “Datos de demostración”.

### 6.1. Módulo Meta Ads

Pantallas:
- Resumen de marketing.
- Cuentas publicitarias conectadas y estado de permisos.
- Listado de campañas con objetivo, plataforma, estado, fechas y presupuesto.
- Detalle de campaña.
- Métricas por período: inversión, alcance, impresiones, clics, CTR, CPC, consultas/leads y conversiones solo cuando estén disponibles.
- Comparación de períodos y campañas.
- Informes descargables.
- Inversión publicitaria separada de honorarios.
- Alertas e incidencias de conexión.

Mostrar claramente fuente, período y última sincronización. Si no hay conexión real a Meta, utilizar datos de demostración identificados y estados “Pendiente de conectar”; no presentar cifras ficticias como reales.

### 6.2. Módulo Publicidad, redes y contenido

Pantallas:
- Resumen del servicio y tareas.
- Bandeja “Material solicitado”.
- Subir fotos, videos, logos, documentos y listas de productos/precios.
- Formulario de instrucciones, objetivo, público, promoción, vigencia y referencias.
- Biblioteca de materiales con filtros, vista previa, versiones, fechas y comentarios.
- Calendario semanal/mensual de contenido.
- Listado de publicaciones.
- Detalle de publicación/anuncio con imagen/video, copy, título, CTA, plataforma, campaña y fecha.
- Bandeja de aprobaciones.
- Historial de cambios.
- Conversaciones y solicitudes.

Flujo de aprobación:
`Borrador → Revisión interna → Pendiente de aprobación → Aprobado / Cambios solicitados → Programado → Publicado / Archivado`.

El cliente puede aprobar, pedir cambios y comentar. Registrar quién, cuándo, qué versión y qué comentario. Si cambia el material aprobado, generar nueva versión y nueva aprobación cuando el cambio sea sustancial. No publicar automáticamente por el mero hecho de cargar un archivo.

### 6.3. Módulo Tienda online

Pantallas:
- Resumen de tienda.
- Datos y URL de tienda.
- Estado de instalación, dominio y mantenimiento.
- Catálogo y categorías.
- Productos, variantes, precios, imágenes y stock si la plataforma lo provee.
- Pedidos y estados.
- Clientes de la tienda según permisos.
- Estadísticas disponibles.
- Solicitudes de cambios y mantenimiento.
- Documentos y entregables.

La solución de tiendas se construye con WordPress + WooCommerce. Preparar arquitectura de conexión; no fingir sincronización cuando no haya credenciales/API. Shopify y Tiendanube como conectores futuros.

### 6.4. Módulo Aplicaciones Android

- Mis aplicaciones.
- Detalle del producto.
- Suscripción y renovaciones.
- Licencias y estado.
- Dispositivos vinculados y límites.
- Historial de activaciones.
- Descargas y releases.
- Novedades/changelog.
- Requisitos y ayuda.
- Pagos y soporte.

Preservar el contrato existente de licencias para Conductores Pro. No cambiar la app Android ni activar una nueva API móvil sin aprobación posterior.

### 6.5. Módulo Software empresarial

- Mis sistemas.
- Accesos a las aplicaciones contratadas.
- Estado del servicio.
- Usuarios disponibles y permisos, si el plan lo contempla.
- Documentación y manuales.
- Versiones y novedades.
- Incidencias y soporte.
- Solicitudes de mejora.

### 6.6. Módulo Proyectos personalizados

- Solicitud y alcance.
- Presupuesto/propuesta.
- Contrato y documentos.
- Estado general.
- Etapas e hitos.
- Cronograma.
- Entregables y archivos.
- Comentarios y solicitudes de cambio.
- Aprobaciones y cierre.

### 6.7. Soporte

- Crear ticket por producto/servicio.
- Categoría, prioridad y descripción.
- Adjuntar archivos.
- Conversación por ticket.
- Estado y responsable cuando sea visible.
- Historial y cierre/reapertura según reglas.

## 7. Panel administrativo MarketAI

Construir un verdadero backoffice con sidebar, navegación jerárquica, búsqueda global, acciones rápidas, notificaciones, filtros persistentes y permisos por rol.

### Dashboard ejecutivo

- Ingresos por período.
- Ventas y órdenes.
- Clientes nuevos y activos.
- Suscripciones activas, renovaciones, cancelaciones y pagos fallidos.
- Productos/servicios más contratados.
- Pipeline comercial.
- Proyectos activos.
- Campañas activas.
- Aprobaciones pendientes.
- Tickets pendientes.
- Actividad reciente y alertas.

Cada KPI debe indicar período, fuente y si es real o demo. Evitar números de relleno presentados como reales.

### Módulos administrativos y pantallas

1. **CRM:** contactos, empresas, leads, origen, oportunidades, pipeline, tareas, notas, comunicaciones y seguimiento.
2. **Clientes y organizaciones:** alta/edición, datos, miembros, roles, servicios contratados, historial, documentos y estado.
3. **Catálogo:** productos, software, aplicaciones, servicios, categorías, fichas, medios, publicación y visibilidad.
4. **Planes y precios:** planes, frecuencia, trial, descuentos, límites, prestaciones y condiciones. Valores comerciales editables; no inventar importes.
5. **Ventas y presupuestos:** oportunidades, cotizaciones, propuestas, órdenes, contratos, aceptación y seguimiento.
6. **Suscripciones:** altas, renovaciones, pruebas, cambios, cancelaciones, vencimientos, pagos fallidos, suspensión/reactivación.
7. **Pagos y facturación:** órdenes, transacciones, Mercado Pago, estados, conciliación, comprobantes, reembolsos y eventos webhook.
8. **Licencias y dispositivos:** emisión, producto, cliente, estado, vencimiento, dispositivos, límites, activación, revocación e historial.
9. **Marketing / Meta Ads:** clientes, cuentas, campañas, objetivos, presupuestos, creatividades, métricas, informes, inversión y honorarios.
10. **Contenido y producción:** pedidos de contenido, archivos recibidos, biblioteca, calendarios, diseños, textos, imágenes, videos, versiones y entregas.
11. **Aprobaciones:** bandeja por cliente/campaña, versión, estado, comentarios, aprobaciones, rechazos y auditoría.
12. **Publicaciones:** calendario, estado, plataforma, enlaces, resultados y errores de publicación.
13. **Tiendas online:** comercios, instalaciones, plataforma, URL, dominio, conexión, catálogo, pedidos disponibles, mantenimiento e incidencias.
14. **Proyectos personalizados:** solicitudes, presupuestos, contratos, proyectos, hitos, responsables, fechas, entregables, cambios y aceptación.
15. **Soporte:** bandeja de tickets, prioridades, estados, asignación, conversaciones, adjuntos y tiempos de respuesta.
16. **Personal y permisos:** usuarios internos, departamentos, roles, permisos granulares, activación/desactivación y registro de actividad.
17. **Finanzas:** ingresos, gastos, honorarios, inversión publicitaria del cliente (como fondos del cliente, no ingreso propio), costos de terceros y reportes.
18. **Integraciones:** Mercado Pago, Meta, WooCommerce, Shopify, Tiendanube, correo y servicios futuros; estado, permisos, logs y configuración.
19. **Notificaciones y comunicaciones:** plantillas, eventos, preferencias y registros.
20. **Auditoría:** acciones administrativas, accesos, cambios, aprobaciones y eventos de seguridad.
21. **Configuración:** datos de empresa, idioma, tema, parámetros, políticas, catálogos, correo y seguridad.

En cada módulo administrativo incluir vistas de listado, detalle, crear/editar, filtros, acciones masivas cuando correspondan, estados vacíos y confirmaciones. No dejar botones decorativos sin acción.

## 8. Gestión de archivos, medios e imágenes

Crear una biblioteca de medios con:
- Subida múltiple y drag-and-drop.
- Validación de tipo y tamaño.
- Progreso, cancelación y errores.
- Vista previa para imágenes/video/documentos.
- Metadatos, etiquetas, cliente, campaña, producto y fecha.
- Permisos privados por organización.
- Versionado y trazabilidad.

### Dirección de imágenes

Crear recursos originales coherentes con la marca, sin marcas de agua, sin logos de terceros ni texto ilegible generado dentro de imágenes. Priorizar imágenes limpias y composiciones con espacio para titulares.

Lista de recursos a producir:
1. Hero institucional: equipo/negocio moderno usando tecnología y comercio digital, composición horizontal 16:9.
2. Aplicaciones: mockups realistas de smartphone mostrando una interfaz genérica de productividad; para Conductores Pro usar únicamente capturas reales del producto si están disponibles.
3. Software empresarial: mockups de dashboard en laptop/monitor, sin datos sensibles.
4. Tienda online: composición de tienda digital y catálogo de productos.
5. Marketing: panel de campañas y analítica en monitor.
6. Contenido: creador preparando piezas visuales para redes.
7. Captación: recorrido visual de anuncio → consulta → cliente, sin prometer conversiones.
8. Integraciones: ilustraciones abstractas de conexiones entre plataformas, sin usar logos no autorizados.
9. Proyectos personalizados: equipo trabajando sobre flujos y software.
10. Recursos secundarios por categoría y tarjetas.

Usar SVG/CSS para iconos, patrones y elementos decorativos. No usar imágenes aleatorias de stock que contradigan el servicio. Si Gemini no puede generar imágenes, crear placeholders bien diseñados y un inventario `docs/ASSETS.md` con prompts exactos y ubicación prevista. No detener el desarrollo por imágenes pendientes.

## 9. Modelo de datos y backend

Primero mapear el esquema y endpoints actuales. Después diseñar migraciones aditivas para las nuevas capacidades. Mantener MariaDB 10.11+ / InnoDB / utf8mb4 y transacciones.

Entidades nuevas a evaluar e implementar según necesidad:
- `organizations`, `organization_members`, `roles`, `permissions`, `role_permissions`.
- `service_entitlements` o relación equivalente entre contratación y módulos habilitados.
- `service_accounts` y conexiones externas.
- `marketing_accounts`, `campaigns`, `campaign_metrics`, `marketing_reports`.
- `content_requests`, `media_assets`, `content_items`, `content_versions`.
- `content_comments`, `approval_requests`, `approval_events`.
- `publication_calendar`, `publications`.
- `stores`, `store_connections`, `store_products`, `store_orders` (solo datos sincronizados).
- `projects`, `project_milestones`, `project_deliverables`, `change_requests`.
- `support_messages`, si el modelo actual de tickets no cubre conversaciones.
- `notifications`, `notification_preferences`.
- `invoices`/`financial_entries` solo si el alcance contable está definido.
- `integration_connections`, `integration_sync_logs`.

Todas las tablas multi-tenant deben tener organización/cliente propietario y claves foráneas e índices apropiados. Definir `created_at`, `updated_at`, estados controlados y auditoría. Validar permisos y propiedad de cada recurso en backend. Subidas de archivos privadas, con acceso firmado/validado; nunca exponer rutas internas.

Crear endpoints REST consistentes para:
- Auth y perfil.
- Organizaciones y miembros.
- Catálogo, planes y contrataciones.
- Portal del cliente y entitlements.
- Pagos/suscripciones/licencias.
- Tickets y conversaciones.
- Marketing/campañas/métricas/reportes.
- Materiales, contenido, versiones y aprobaciones.
- Tiendas y sincronización.
- Proyectos, hitos y entregables.
- Administración, roles y auditoría.

No crear endpoints duplicados si ya existe uno equivalente. Documentar contratos, validaciones, permisos, códigos de error y ejemplos.

## 10. Integraciones: reglas de honestidad técnica

### Mercado Pago
Conservar la integración existente que esté verificada. En desarrollo, Sandbox cuando corresponda. Webhooks públicos, firma, conciliación y credenciales reales quedan pendientes de VPS/dominio y credenciales autorizadas. No marcar un pago como confirmado solo por retorno del navegador.

### Meta Ads
Diseñar pantallas y adaptadores. La integración real depende de app Meta, permisos, token, revisión/autorización y acceso del cliente. Sin conexión: mostrar “No conectado” o datos demo claramente marcados.

### WooCommerce
Preparar conexión por tienda y credenciales protegidas. Sin conexión: estado “Pendiente de conectar”. No inventar pedidos/productos reales.

### Shopify / Tiendanube
Preparar arquitectura de conectores, no simular conexión real.

### Correo
Diseñar notificaciones y plantillas; envío real depende del proveedor y credenciales.

## 11. Requisitos funcionales transversales

- Todo botón visible debe realizar una acción real o mostrar claramente que la función está pendiente/no disponible. En modo demo, la acción debe funcionar sobre datos demo.
- Todos los formularios deben validar, mostrar errores, éxito y estados de carga.
- Todas las tablas deben tener búsqueda/filtros/orden/paginación si corresponde.
- Todas las vistas deben tener loading, empty, error y success states.
- Formularios de subida deben admitir cancelación y mostrar progreso.
- Confirmar operaciones destructivas.
- Guardar borradores cuando tenga sentido.
- Mostrar notificaciones y feedback.
- Accesibilidad básica: contraste, foco, teclado, labels y tamaños táctiles.
- Responsive comprobado.
- Idiomas ES/EN/PT completos.
- Tema claro/oscuro/automático.
- No utilizar datos demo sin una etiqueta visible.
- No dejar enlaces `#`, botones sin `onClick`, acciones que no hacen nada ni pantallas que solo sean una maqueta vacía.

## 12. Plan de ejecución dentro de AI Studio

Trabajar por fases internas, pero ejecutar de forma continua sin detenerse a pedir autorización en cada pantalla:

**Fase A — Inventario técnico:** inspeccionar y mapear vistas, componentes, APIs, tablas, dependencias y funcionalidades que se conservan. Crear `docs/BASELINE.md`.

**Fase B — Sistema visual:** crear tokens, tipografía, componentes compartidos, layouts público/cliente/admin, navegación y responsive. Crear `docs/DESIGN_SYSTEM.md`.

**Fase C — Sitio público:** completar todas las páginas y contenido comercial. Crear `docs/PUBLIC_SITE.md`.

**Fase D — Portal cliente:** construir módulos generales y especializados con navegación modular por contratación. Crear `docs/CLIENT_PORTAL.md`.

**Fase E — Superpanel:** construir todos los módulos administrativos, CRUD y permisos. Crear `docs/ADMIN_PANEL.md`.

**Fase F — Backend y base:** conservar API existente, ampliar endpoints y crear migraciones aditivas. Crear `docs/DATABASE.md` y `docs/API.md`.

**Fase G — Integraciones preparadas:** adaptadores, estados de conexión, datos demo explícitos y documentación de requisitos externos. Crear `docs/INTEGRATIONS.md`.

**Fase H — Pruebas y cierre:** pruebas de build, TypeScript, API, permisos, aislamiento multi-tenant, recorridos UI, responsive e idiomas. Crear `docs/TEST_REPORT.md` y actualizar `README.md`.

No entregar solamente un plan o capturas: implementar los cambios en el repositorio de AI Studio. No parar después de crear el design system. Continuar hasta completar las fases que el entorno permita.

## 13. Criterios de aceptación

Se considera terminada esta etapa cuando:

- El sitio público contiene todas las páginas comerciales indicadas.
- El portal cliente cambia según sus contrataciones y una cuenta puede tener varios servicios.
- El cliente Meta Ads puede consultar las métricas disponibles y distinguir datos reales de demo.
- El cliente de publicidad puede subir materiales, revisar piezas, comentar, aprobar y solicitar cambios.
- El cliente de tienda puede ver la información disponible y el estado de conexión.
- Los clientes de aplicaciones ven licencias, dispositivos, versiones y descargas.
- Los clientes de proyectos pueden seguir hitos y entregables.
- El panel administrativo permite administrar todos los módulos enumerados.
- Los permisos se validan también en el servidor y los datos están aislados por cliente/organización.
- Los controles visibles funcionan.
- No se rompieron autenticación, APIs, licencias ni datos actuales.
- Build y TypeScript pasan; pruebas disponibles pasan.
- No hay secretos expuestos ni credenciales ficticias presentadas como reales.
- Hay documentación actualizada y lista de pendientes que requieren VPS/credenciales.

## 14. Entrega final solicitada a Gemini

Al terminar:
1. Entregar el proyecto completo actualizado.
2. Entregar ZIP exportable.
3. Informar brevemente qué módulos se implementaron y qué quedó pendiente por depender de infraestructura externa.
4. Adjuntar resultados reales de build, TypeScript y pruebas ejecutadas; no afirmar pruebas que no se corrieron.
5. Incluir migraciones MariaDB, `.env.example` sin secretos, instrucciones de instalación y rollback.
6. Incluir `docs/` con arquitectura, diseño, módulos, API, base de datos, integraciones y pruebas.
7. No desplegar en VPS ni modificar Conductores Pro.
8. No cambiar el nombre ni la identidad comercial del proyecto.

**Prioridad absoluta:** entregar una plataforma MarketAI completa, coherente y navegable, con todos los paneles y flujos implementados, preservando el backend útil y distinguiendo con honestidad lo que ya funciona de lo que requiere infraestructura real.
