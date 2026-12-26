# Hila Frontend: contexto y reglas

## Responsabilidad

Este repositorio es dueño de la interfaz web, sus componentes, accesibilidad, navegación y sistema visual. La API y las reglas de negocio viven en [hila-backend](https://github.com/soul-labs-art/hila-backend). No copies Java, migraciones ni lógica de autorización a este repositorio.

Hila conecta capacidades ciudadanas con necesidades de organizaciones y colectivos comunitarios en Medellín y el Valle de Aburrá. La portada describe el propósito y el estado del piloto; las pantallas del MVP consumen la API, incluidas oportunidades, capacidades, postulaciones, equipo, participación y administración. Consulta [identidad visual](docs/IDENTIDAD_VISUAL.md) y [sistema visual](design-system/MASTER.md).

## Documentación del repositorio

`docs/README.md` describe la ubicación de las fuentes de verdad. Este repositorio conserva la identidad visual, el sistema de diseño y las decisiones de interfaz. Los requisitos funcionales, flujos del dominio, arquitectura del servidor y modelo de datos viven en [hila-backend](https://github.com/soul-labs-art/hila-backend/tree/main/docs).

## Reglas de interfaz

- Antes de crear, revisar o ajustar una pantalla, leer [la skill de diseño](.agents/skills/hila-design/SKILL.md) y los patrones de [design-system/MASTER.md](design-system/MASTER.md). Una misma situación se resuelve igual en toda la aplicación.
- Seguir [la arquitectura por funcionalidades](docs/ARQUITECTURA.md): `app → features → shared → ui`. Una funcionalidad no importa de otra. Antes de crear un componente, buscarlo en `src/ui/index.ts` y `src/shared/`.
- Usar React, TypeScript y Vite. Mantener el código de producto en `src/` y los recursos públicos en `public/`.
- Mantener el wordmark en la cabecera y el emblema central aprobados en `public/brand/`. Servir las fuentes Fraunces y DM Sans localmente.
- Respetar la paleta arcilla, lino, tinta y ciruela. Evitar etiquetas decorativas o textos sin jerarquía clara.
- Diseñar desde móvil, evitar desplazamiento horizontal y conservar áreas táctiles cómodas.
- Usar landmarks y controles semánticos, etiquetas asociadas a sus campos, navegación por teclado, foco visible y enlace para saltar al contenido. Respetar `prefers-reduced-motion`.
- Las pantallas consumen la API de Hila. Para pruebas usa una base local aislada y cuentas ficticias con correos `@example.test`. Las áreas del MVP se cargan de forma diferida y se habilitan desde `src/shared/feature-flags.ts`.
- Usar los contratos OpenAPI publicados por hila-backend y nunca implementar autorización en el navegador.
- La copia en `openapi/hila-v1.json` y `src/api/schema.d.ts` se generan con `npm run api:sync`. No editarlas manualmente; consultar `docs/API_INTEGRATION.md` y ejecutar `npm run api:check`. Mantén el contrato alineado con el backend que se ejecuta en integración.
- No guardar secretos ni datos personales reales. No añadir dependencias sin necesidad descrita.

## Flujo de trabajo

- Crear ramas breves `feat/...`, `fix/...` o `docs/...`; integrar por pull request a `dev`.
- Publicar con un pull request de `dev` a `main`; con las verificaciones en verde, adelantar `main` con `git push origin origin/dev:main`, sin squash ni rebase. Cada push a `main` despliega en producción: consulta [la guía de despliegue](https://github.com/soul-labs-art/hila-backend/blob/main/deploy/README.md).
- Ejecutar `npm run lint`, `npm run api:check` y `npm run build` (lo que ejecuta CI); explicar el alcance y las verificaciones en cada pull request. Las pruebas E2E (`npm run test:e2e`) necesitan el backend y no corren en CI.
- Actualizar el README, `docs/IDENTIDAD_VISUAL.md` o `design-system/MASTER.md` cuando cambie una decisión estable.
