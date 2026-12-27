# MarketAI — Estado de verificación

## Verificación automatizada ejecutada

**Resultado:** <span>SUCCESS</span>

El workflow de GitHub Actions **MarketAI quality gate** ejecutó correctamente sobre el árbol de trabajo de la rama `marketai/redesign-and-functional-audit` el 27/12/2026, usando Node.js 24:

- [x] Instalación de dependencias con `npm install`.
- [x] TypeScript verification con `npm run lint`.
- [x] Build de producción con `npm run build`.

Ejecución: https://github.com/desarrollomarketai-es/Marketai-web/actions/runs/52146760148

Durante la primera ejecución se detectó un conflicto peer entre Vite 8 y esbuild 0.25. Se corrigió la versión de esbuild a `^0.28.0`; la siguiente ejecución completó las tres etapas con éxito. El commit de squash posterior conserva exactamente el mismo árbol de archivos verificado.

**Alcance:** esto confirma instalación, chequeo TypeScript y compilación frontend. No certifica el funcionamiento de MariaDB, autenticación real, APIs, pagos, descargas ni despliegue.

## Script heredado

`scripts/run-tests.ts` contiene cuatro comprobaciones autocontenidas/simuladas:
- generación de una clave aleatoria;
- política superficial de variable JWT;
- estructura de un payload ficticio de webhook;
- simulación en memoria del límite de dispositivos.

Estas comprobaciones no llaman a las rutas reales, no se conectan a MariaDB, no validan la firma de Mercado Pago ni prueban concurrencia real. Por lo tanto, **no cuentan como pruebas de integración** y deben reemplazarse.

## Verificaciones obligatorias antes de producción

1. Instalar dependencias desde un lockfile reproducible (actualmente el repositorio contiene `bun.lock`; CI valida instalación npm, pero todavía no se ha incorporado `package-lock.json`).
2. Levantar MariaDB 10.11 limpio e importar schema + seed.
3. Probar registro/login, roles y persistencia.
4. Probar aislamiento de datos de clientes.
5. Probar creación y actualización de tickets.
6. Probar gestión de productos y planes desde administración.
7. Probar validación de licencias y dispositivos con concurrencia real.
8. Probar descarga privada con licencia válida, inválida, expirada y archivo ausente.
9. Verificar Mercado Pago Sandbox con credenciales reales, firma, consulta de estado e idempotencia.
10. Ejecutar pruebas de navegador responsive en móvil y escritorio.

## Política de evidencia

Solo marcar una prueba como PASSED después de ejecutarla sobre el código y entorno correspondientes, guardando el comando, resultado y fecha.
