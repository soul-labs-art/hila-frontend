# Ensayo de Navidad en el perfil prod

Este entorno ejecuta los Dockerfile de los dos repositorios, con PostgreSQL 18.6, Nginx, el perfil Spring Boot `prod`, Mailpit y Adobe S3Mock. Mantenerlo exclusivamente en la máquina local. Solo se publican los puertos de loopback 8446 y 8036. El certificado es autofirmado. El adaptador R2 se ejercita contra un servicio S3 local que no reproduce las políticas de acceso de Cloudflare. Los textos de consentimiento son datos de ensayo. No usarlos en el entorno público.

## Ejecución

Usar PowerShell 7.5 o posterior, Docker Desktop, Git para Windows con OpenSSL y Node 24. Los repositorios deben ser carpetas hermanas. Partir de la raíz de hila-frontend en una consola dedicada.

```powershell
npm ci
npx playwright install chromium
. ./qa-prod/entorno.ps1
docker compose up -d --build
Invoke-RestMethod -SkipCertificateCheck https://127.0.0.1:8446/api/v1/health
node qa-prod/recorrido.mjs
./qa-prod/verificar.ps1 -Restaurar
```

Esperar a que salud responda UP. El recorrido usa Chromium, cuentas en example.test, formularios reales y enlaces obtenidos del buzón local. El único rol de administración inicial se asigna por el comando interno del backend a una cuenta ya verificada. Todas las altas, revisiones, publicaciones, postulaciones, vinculaciones y PQR se hacen desde la interfaz. No se inserta ningún usuario con SQL.

El primer arranque inicializa una base propia, distinta de desarrollo. La carpeta local `$env:TEMP/hila-navidad-qa` contiene las claves, los estados de sesión y el progreso. No compartirla ni incorporarla al repositorio. El archivo `pasos.json` permite continuar tras una interrupción. Una ejecución que ya terminó omite los pasos completados. Para otra ejecución integral usar una base de ensayo vacía y otra carpeta de estado vacía. La restauración opcional crea una base de comprobación separada dentro del contenedor del ensayo. No restaura objetos externos.

Revisar en `evidencias` solo las capturas numeradas y el registro antes de compartirlos. Los tiempos incluyen navegación, esperas, imágenes y comprobaciones. No equivalen a latencia de API. La prueba programa la jornada el próximo 25 de diciembre a las 09:00 de Bogotá.

## Inspección manual

Al ocupar el último cupo, comprueba que la tercera persona pueda buscar otra actividad y que el resumen no le pida confirmar. Desde el equipo, envía una invitación a esa persona. Antes de aceptarla en «Mis organizaciones» debe seguir sin acceso. Prueba también el rechazo con otra cuenta. Una persona retirada necesita una nueva invitación para volver.

El recorrido activa y desactiva dos veces los avisos de una cuenta. Consulta PostgreSQL para verificar que se conservan las cuatro transiciones con el usuario y la versión de la política. La tabla de historial conserva los datos disponibles al migrar. Los cambios anteriores que ya se habían sobrescrito no se pueden reconstruir.

La web está en [Inicio](https://127.0.0.1:8446/) y los correos ficticios en [Mailpit](http://127.0.0.1:8036/). En el navegador normal puede aparecer el aviso del certificado local. No instalarlo como raíz del sistema. Los usuarios son `navidad-equipo@example.test` (responsable), `navidad-admin@example.test` (administración), `navidad-luz@example.test` y `navidad-sol@example.test` (voluntariado confirmado), y `navidad-rio@example.test` (coordinación con postulación sin cupo). La clave del ensayo se genera en la máquina. Para copiarla sin imprimirla, en la consola del ensayo usar `Set-Clipboard -Value $env:QA_PASSWORD`. Sustituir luego el contenido del portapapeles.

Para pausar el entorno, en esa misma consola ejecutar `docker compose stop`. Reanudar con `docker compose start`. La configuración de esa consola apunta al proyecto Docker hila-navidad. Cerrarla antes de trabajar con otros proyectos. El certificado dura siete días y el almacén S3 local es efímero.
