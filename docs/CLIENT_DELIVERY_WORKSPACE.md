# Portal de Agencia y proyectos de tiendas — diseño de implementación

## Alcance y estado

La migración 005 crea el modelo persistente para los servicios que MarketAI entrega a clientes. Incluye proyectos por cliente, campañas Meta, snapshots de métricas, archivos creativos y revisiones. La API inicial de proyectos, campañas y métricas está registrada en `server/client-delivery-routes.ts`. La API de creatividades está en `server/creative-asset-routes.ts`: carga privada para cliente y equipo, listado por proyecto, descarga autenticada, historial de revisiones y decisión de cliente/equipo. Los archivos se validan por firma binaria (JPG, PNG, WebP, MP4, PDF), con límite de 20 MB, clave UUID y almacenamiento fuera de `public/`; no se confía en la extensión ni en el nombre original como ruta. Las pruebas unitarias cubren fechas y firmas de archivo, y CI 322 pasó TypeScript, tests, MariaDB y build. **Todavía no está completo el módulo ni deben habilitarse las pantallas como operativas**: faltan pruebas HTTP de aislamiento multiusuario, pruebas reales de filesystem/carga/descarga/revisión, UI conectada y pruebas E2E.

No se generan campañas, resultados, gastos, métricas, aprobaciones ni proyectos ficticios. Los registros de prueba de CI se insertan dentro de una transacción y se revierten.

## Modelo de datos

- `client_projects`: proyecto/servicio asignado a un usuario cliente; cubre `meta_ads`, `online_store`, `custom_software` y `other`. El propietario es explícito en `client_user_id`.
- `marketing_campaigns`: campañas vinculadas a un proyecto de Agencia, con identificador externo opcional de Meta.
- `campaign_metric_snapshots`: datos por campaña y fecha, con fuente y moneda explícitas. La fuente `meta_api` sólo se utilizará cuando exista conexión OAuth y sincronización verificada; `manual_import` identifica importaciones del equipo. No sumar monedas diferentes.
- `creative_assets`: metadatos de archivos cargados, ubicación privada, tipo, tamaño, checksum y estado.
- `creative_reviews`: historial inmutable de decisiones y comentarios del equipo sobre cada creatividad.

La migración es `db/migrations/005_client_delivery_workspace.sql`. Es aditiva y usa InnoDB, claves foráneas e índices de consulta por cliente/estado.

## Contrato de API propuesto

### Portal cliente — autenticado

- `GET /api/client/projects`: listar sólo proyectos cuyo `client_user_id = req.user.id`.
- `GET /api/client/projects/:projectId`: detalle sólo si pertenece al usuario autenticado.
- `GET /api/client/projects/:projectId/campaigns`: campañas del proyecto después de comprobar propiedad.
- `GET /api/client/projects/:projectId/metrics?from=&to=`: snapshots acotados por rango, campaña y proyecto del cliente; devolver moneda y fuente por fila.
- `GET /api/client/projects/:projectId/creatives`: sólo archivos `client_visible = TRUE), con estados y última revisión.
- `POST /api/client/projects/:projectId/creatives`: carga autenticada, con límites de tamaño, MIME real verificado, nombre generado por servidor, checksum y almacenamiento fuera de `public/`.
- `POST /api/client/creatives/:assetId/reviews`: sólo decisiones de cliente permitidas (`approved` o `changes_requested`); validar pertenencia a proyecto, estado actual y guardar historial. Un cliente nunca puede aprobar en nombre del equipo.

### Equipo interno — administrador

- `GET/POST /api/admin/projects`, `PATCH /api/admin/projects/:projectId`: asignar cliente, servicio, estado, fechas y responsables.
- `GET/POST /api/admin/projects/:projectId/campaigns`, `PATCH /api/admin/campaigns/:campaignId`: gestión de campañas.
- `POST /api/admin/campaigns/:campaignId/metrics`: importar snapshots validados; preservar fuente, fecha y moneda.
- `GET /api/admin/projects/:projectId/creatives`: revisar entregas.
- `POST /api/admin/creatives/:assetId/reviews`: registrar `approved`, `changes_requested` o `rejected`, con actor y comentario.
- `GET /api/admin/projects/:projectId/audit`: historial de actividad y revisiones.

Las rutas internas deben usar `authenticateToken` y `requireAdmin` inicialmente. No ampliar roles de soporte/finanzas hasta definir su matriz de mínimo privilegio.

## Reglas obligatorias de seguridad y consistencia

1. La propiedad se comprueba en SQL en cada operación cliente; no confiar en IDs enviados por el navegador ni cargar un proyecto globalmente para filtrar después.
2. Las consultas de campañas/métricas/creatividades deben derivar del proyecto ya autorizado.
3. Los archivos se guardan fuera de la raíz pública. Nunca usar el nombre original como ruta; generar una clave aleatoria, validar MIME por contenido, limitar extensiones/tamaño, bloquear traversal y symlinks, y servir archivos mediante endpoint autenticado.
4. Las decisiones de revisión se insertan como historial; el estado actual del archivo se actualiza en la misma transacción.
5. No aceptar métricas de clientes como si fueran métricas oficiales de Meta. Separar importación manual de API oficial, y nunca sumar monedas distintas.
6. Las acciones administrativas sensibles deben escribir `audit_logs` en la misma transacción que el cambio.
7. Un proyecto de tienda sólo aparece como contratado cuando exista asignación administrativa explícita; una compra/orden sin pago verificado no crea proyecto ni entitlement.
8. No exponer tokens OAuth de Meta al frontend. La conexión Meta y sus webhooks/sincronización se diseñan como una etapa aparte.

## Secuencia de implementación

1. **Modelo de datos:** migración 005 y verificación repetible en MariaDB CI. (Implementado en esta rama.)
2. **API y aislamiento:** (parcial) rutas de proyectos, campañas, métricas, carga/descarga privada y revisiones implementadas; falta probar cliente A contra proyecto B, cliente suspendido, rol no autorizado y los circuitos reales de filesystem.
3. **Almacenamiento:** carga/descarga privada con límites, MIME, checksum, traversal/symlink tests y limpieza de archivos huérfanos.
4. **Portal cliente:** reemplazar placeholders por proyectos asignados; panel Meta Ads sólo con snapshots disponibles; galería con aprobación/solicitud de cambios; estado real de tiendas.
5. **Administración:** CRUD de proyectos/campañas, carga de métricas, revisión de creatividades y auditoría.
6. **Integración Meta:** OAuth, permisos mínimos, tokens cifrados en servidor, sincronización programada, renovación/revocación y manejo de límites API.
7. **Prueba de extremo a extremo:** cliente, equipo interno, aislamiento multiusuario, subida, revisión, descarga, estados vacíos y errores.

## Criterio de aceptación

El módulo sólo se marca operativo cuando un cliente ve exclusivamente sus proyectos, carga un archivo de forma segura, el equipo lo revisa, el cliente recibe la decisión y puede aprobar o pedir cambios, y las métricas se muestran con fuente/moneda verificables. Para Tiendas, el cliente debe ver asignación, hitos y entregables reales. La compilación por sí sola no demuestra estos circuitos.
