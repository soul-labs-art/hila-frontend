---
name: hila-design
description: Diseñar, revisar o implementar interfaces del frontend de Hila respetando su identidad, sistema visual, componentes y criterios de composición, espaciado y accesibilidad.
---

# Diseño de Hila

Aplica esta skill al crear, revisar o ajustar interfaces del frontend de Hila. Resuelve el encargo concreto sin rediseñar la marca ni ampliar el alcance por iniciativa propia. El producto conecta personas y organizaciones comunitarias: la interfaz debe sentirse cálida, clara y arraigada, y permitir completar tareas sin decoración que compita con ellas.

## Fuentes y contexto

Antes de diseñar, lee las instrucciones `AGENTS.md` aplicables y consulta `docs/IDENTIDAD_VISUAL.md` y `design-system/MASTER.md` del frontend activo. Revisa el código de la pantalla, `src/ui/base.css`, los componentes de `src/ui/`, `src/app/shell/` y, si está disponible, `/guia-ui`. Identifica contenido real, usuario, objetivo, estados y restricciones. Los documentos y tokens vigentes del repositorio prevalecen sobre este resumen; una decisión explícita nueva del usuario prevalece sobre ambos. No cambies documentos de marca salvo que se haya autorizado una decisión estable.

## Identidad visual

- Usa los recursos aprobados de `public/brand/` sin alterar proporciones ni reemplazar el wordmark por texto. En la portada conserva el emblema centrado y la composición aprobada: sin trama de interfaz ni etiquetas decorativas.
- Paleta actual: arcilla `#8C402E` para marca y acción principal; lino `#F6EBDD` como fondo; tinta `#2E2623` para lectura; ciruela `#5E3A50` para superficies profundas; coral `#D76A4C`, sol `#E6A93F` y salvia `#83907A` como acentos. Texto secundario `#665951`, separador `#D7C5B0` y papel `#FFFAF3`. Usa los tokens existentes antes de añadir colores.
- Prioriza tinta sobre lino y comprueba el contraste real de texto, controles y estados. No uses coral pequeño sobre arcilla ni mostaza sobre lino; no comuniques estados solo con color. Usa el sol como acento y foco, no como color de texto por defecto.
- Fraunces local para titulares y frases de marca; DM Sans local para navegación, formularios, datos y cuerpo. Sigue la jerarquía existente; el cuerpo suele ser 16–18 px. Evita bloques largos en serif, mayúsculas sostenidas y texto de cuerpo menor de 14 px. No sustituyas fuentes ni cargues otras externas sin una razón aprobada.
- Ilustración y fotografía deben representar colaboración y territorio sin estereotipos. Respeta los recursos y créditos locales; usa iconos de línea existentes y evita emojis como iconos. Para plantas y brotes usa los recursos de ImageGen y los componentes de «Ilustraciones botánicas» en `design-system/MASTER.md`. Mantén libres los textos y controles.

## Composición y ritmo

Antes de mover elementos identifica la tarea principal, la secuencia de lectura, los grupos relacionados y la densidad adecuada: la portada puede ser más editorial; formularios, administración y datos requieren estructura predecible. Alinea títulos, contenido y acciones sobre columnas coherentes. Usa proximidad para agrupar, deja más espacio entre grupos que dentro de ellos y reserva tarjetas para agrupaciones o elementos que lo justifiquen. Evita anidar cajas y repetir tarjetas por decoración.

Reutiliza las medidas de la pantalla y componentes existentes; como orientación, parte de múltiplos de 4 px y ajusta al contenido, sin afirmar que exista una escala oficial de espaciado. Distingue separación de elementos, grupos y secciones; no uses la misma distancia para todo. El código actual usa, entre otras medidas, tarjetas con 24 px de padding y radio de 16 px y un contenido de hasta 1120 px con márgenes móviles de 16 px: son referencias existentes, no obligaciones para cada pantalla. Prefiere `gap` en grupos de hermanos y limita el ancho de lectura cuando favorezca la comprensión.

En móvil apila o reorganiza según prioridad, conserva orden visual, DOM y foco coherentes, evita desbordamientos y deja espacio para barra inferior y áreas seguras. Comprueba también tamaños intermedios, escritorio, zoom, textos largos, listas vacías, cargas, errores y acciones disponibles. Evita cortes de texto que oculten información necesaria.

## Lenguaje visual compartido

Una misma situación se resuelve igual en toda la aplicación. Las secciones «Patrones de pantalla», «Espacio y ajuste» y «Lenguaje de la interfaz» de `design-system/MASTER.md` son la fuente vigente: consúltalas antes de diseñar la navegación hacia atrás, encabezados, listas, tablas, pestañas, interruptores, nombres largos, pies de página o textos legales.

- Busca primero el patrón y el componente existentes. No crees una variante local para un caso ya resuelto; si el patrón no alcanza, propón ampliarlo.
- Al corregir algo en una pantalla, revisa las demás que tengan la misma situación y resuélvelo en la pieza compartida.
- Cuando el usuario apruebe una solución reutilizable, añádela a `design-system/MASTER.md` en el mismo cambio. Si modifica logotipo, paleta o tipografía, pide autorización expresa.
- Escribe con palabras cotidianas, sin tecnicismos, códigos internos ni datos repetidos.

## Componentes, interacción y contenido

Reutiliza componentes de `src/ui/`, la navegación de `src/app/shell/`, iconos y tokens. Antes de crear un componente, sigue `docs/ARQUITECTURA.md`: indica qué piezas existen y dónde va una nueva. En la aplicación v2 se usan superficies papel, bordes tenues, sombras suaves y radios existentes; conserva coherencia sin encerrar todo en tarjetas. Distingue acciones principales, secundarias y destructivas por jerarquía y contexto. Mantén nombres claros y consistentes en español; etiquetas, errores y estados deben explicar qué ocurrió y qué se puede hacer.

Utiliza elementos semánticos, enlace de salto, etiquetas vinculadas, foco visible, orden de teclado y mensajes asociados o anunciados cuando corresponda. Conserva controles táctiles de al menos 44 px y 48 px en formularios de acceso según el sistema vigente. Respeta movimiento reducido. Verifica contraste para las combinaciones efectivamente utilizadas. La interfaz no reemplaza las autorizaciones del servidor ni inventa funciones pendientes.

## Aplicación y verificación

Para cambios visuales, describe internamente una propuesta breve de jerarquía, distribución, componentes y adaptación antes de implementar. Examina la pantalla renderizada a 320, 390, 768 y 1280 px, abierta directamente por su URL y con datos ficticios difíciles (nombres muy largos, palabras sin espacios, listas vacías). Mide desbordamientos y mira las capturas: una medición limpia no garantiza buena alineación. Revisa estados relevantes, con teclado cuando aplique. Corrige problemas de alineación, ritmo, contraste, recortes y desbordamiento; informa qué se pudo y no se pudo verificar. Si el encargo incluye código, ejecuta las comprobaciones del repositorio pertinentes (`npm run lint`, `npm run api:check`, `npm run build` según AGENTS.md) y las pruebas que correspondan al cambio. No declares conformidad de accesibilidad sin una evaluación suficiente.

Para profundizar, `frontend-design` ayuda a razonar sobre dirección visual, `ui-ux-pro-max` a consultar patrones puntuales e `impeccable` a evaluar distribución y pulido. Son apoyos opcionales: sus propuestas nunca sustituyen la identidad ni las decisiones vigentes de Hila.
