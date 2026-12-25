# Documentación del frontend

- [Jornada de Navidad en el perfil prod](ENSAYO_NAVIDAD.md) y [cómo repetir la prueba local](../qa-prod/README.md).

Estos documentos describen la presentación y experiencia de uso. Actualízalos cuando cambien decisiones visuales o patrones estables de interfaz.

- [Arquitectura](ARQUITECTURA.md): carpetas, regla de dependencias y componentes compartidos.
- [Identidad visual de Hila](IDENTIDAD_VISUAL.md): marca, wordmark, emblema, paleta, tipografía e ilustración.
- [Sistema visual](../design-system/MASTER.md): composición, interacción, accesibilidad y convenciones de interfaz.
- [Skill de diseño](../.agents/skills/hila-design/SKILL.md): instrucciones para los agentes que trabajan en la interfaz.
- [Integración y tipos de la API](API_INTEGRATION.md): copia del contrato completo del MVP, generación reproducible y reglas para conectar los formularios.

Los requisitos del producto, los flujos y estados, y el modelo de datos son responsabilidad de [hila-backend](https://github.com/soul-labs-art/hila-backend/tree/main/docs).

## Privacidad y soporte

- En «Privacidad y avisos» se elimina la cuenta con contraseña y confirmación. Las organizaciones individuales se pueden cerrar por separado desde su perfil o junto a la cuenta con un permiso adicional.
- `/pqr` recibe solicitudes sin sesión, `/pqr/seguimiento` abre el enlace privado del correo y `/admin/pqr` permite gestionar solicitudes con rol ADMIN.

Los criterios de aceptación de ambas tareas se mantienen en `docs/PENDIENTES_PRIVACIDAD.md` del backend.

El trabajo de producto comenzó con el [registro y perfil inicial de una persona voluntaria](https://github.com/soul-labs-art/hila-backend/blob/main/docs/PRIMER_FLUJO_VERTICAL.md), ya implementado junto con organizaciones, imágenes, publicación y revisión administrativa. El frontend también integra capacidades, oportunidades, postulaciones, participación, equipo, avisos y administración.
