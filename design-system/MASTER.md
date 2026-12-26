# Hila · Design system

## Fuente de decisiones

La referencia visual aprobada para este desarrollo está en [docs/IDENTIDAD_VISUAL.md](../docs/IDENTIDAD_VISUAL.md) y en los wordmarks de `public/brand/`. La búsqueda de UI/UX detectó un estilo biophilic verde con Exo; se descartó porque no coincide con la marca de Hila. El nombre del producto, la paleta arcilla/lino y las fuentes locales tienen prioridad.

## Dirección

Hila conecta lo que las personas pueden aportar con lo que una causa necesita. La portada mantiene el wordmark oficial en la parte superior y usa el emblema ilustrativo aprobado, centrado en el espacio principal. No incluye la trama de interfaz ni etiquetas decorativas.

La portada usa una composición editorial en dos columnas, fondo lino y texto en tinta/arcilla. En móvil se apilan el mensaje y el emblema. La navegación y los datos cotidianos conservan orden, espacio y lenguaje directo. Las secciones explican a personas y organizaciones cómo encajan en el mismo proceso.

## Color y tipo

| Token | Valor | Uso |
|---|---|---|
| `--clay` | `#8C402E` | Marca, títulos y acción principal. |
| `--coral` | `#D76A4C` | Acento e ilustración. |
| `--sun` | `#E6A93F` | Punto de encuentro y foco visible. |
| `--plum` | `#5E3A50` | Superficie profunda y contraste emocional. |
| `--sage` | `#83907A` | Acentos secundarios. |
| `--linen` | `#F6EBDD` | Superficie clara principal. |
| `--ink` | `#2E2623` | Texto largo y contraste. |
| `--muted` | `#665951` | Texto secundario y ayudas. |
| `--rule` | `#D7C5B0` | Líneas y separadores. |

Fraunces se usa en titulares; DM Sans en navegación, cuerpo e interfaz. Las dos fuentes se sirven localmente desde `public/fonts/`.

## Composición e interacción

La barra de desplazamiento de la página usa el control compartido `src/ui/PageScrollbar.tsx` en dispositivos con puntero fino; mantiene la barra del navegador para entrada táctil y colores forzados. Los paneles con desplazamiento propio conservan su barra. La pantalla de ingreso se compacta para caber en escritorio cuando hay altura suficiente; si el contenido crece, mantiene el desplazamiento.

- Dar espacio al emblema de Hila; limitar bordes y contenedores a los que aporten agrupación o acción.
- Mantener texto corriente en tinta sobre lino o lino sobre una superficie oscura. Revisar contraste para cada estado y no poner texto pequeño en coral sobre arcilla ni en mostaza sobre lino.
- Usar enlaces para navegar, botones para acciones, etiquetas asociadas en formularios y mensajes de error junto al campo.
- Incluir salto al contenido, foco visible y una secuencia de tabulación igual al orden de lectura. No ocultar contenido necesario tras efectos de scroll.
- Mantener áreas táctiles cómodas, evitar desplazamiento horizontal y apilar hero y navegación en móvil.
- El movimiento es sutil y responde a una acción. Respetar `prefers-reduced-motion`.
- No usar emojis como iconos, controles sin destino ni llamados a registrarse antes de implementar el flujo.

## Acceso y perfiles

Las pantallas de producto conservan la marca y las fuentes. Los formularios usan controles de 48 px, etiquetas visibles y mensajes asociados a campos; las acciones principales usan arcilla. El login presenta el emblema junto al formulario en escritorio y concentra el formulario en móvil.

La portada y la cabecera reconocen la sesión: con sesión activa ofrecen «Ir al inicio» en lugar de «Ingresar» y «Crear mi cuenta». `/ingresar` y `/registro` redirigen a quien ya ingresó (respetando `returnTo`); los enlaces de verificación y recuperación siguen abiertos. La sección ciruela de la portada cierra con una acción en lino sobre ciruela. Cada pantalla tiene un `<title>` propio y un solo `<h1>`; el emblema junto al formulario es decorativo (`alt=""`). El correo escrito pasa entre pantallas de acceso por el estado del router, nunca por la URL.

Los perfiles toman de la referencia aprobada la portada 3:1 y el avatar superpuesto. La presentación queda sobre una superficie clara; no se usan estrellas, seguidores ni cifras decorativas. La vista del propietario separa información, imágenes y publicación; la organización también muestra revisión e historial. La aprobación y la visibilidad son estados diferentes.

Las imágenes tienen recorte centrado y previsualización. Las acciones de publicación son explícitas y se acompañan de una explicación de los campos visibles. Ninguna acción de interfaz sustituye la autorización del servidor.

Al cambiar de ruta dentro del espacio de acceso y perfiles, el contenido vuelve al inicio y el foco pasa al elemento principal, que también es el destino de «Saltar al contenido». Este destino programático no dibuja un contorno alrededor de toda la página; los enlaces, botones y campos conservan foco visible. El enlace de salto permanece oculto hasta recibir foco.

Los campos enlazan su etiqueta, ayuda y error por identificadores. El resumen de error recibe foco y se anuncia como alerta; las confirmaciones se anuncian como estado. Mostrar u ocultar la contraseña es un botón dentro del campo, separado del envío; su nombre cambia entre «Mostrar» y «Ocultar» para anunciar el estado.

## Referencias

- Identidad de marca y uso del wordmark: [docs/IDENTIDAD_VISUAL.md](../docs/IDENTIDAD_VISUAL.md).
- Requisitos y flujos del producto: [documentación de dominio en hila-backend](https://github.com/soul-labs-art/hila-backend/tree/main/docs).
- Guías verificadas de UX y React consultadas en la skill `ui-ux-pro-max`: navegación por teclado, salto al contenido, controles semánticos, foco visible y etiquetas enlazadas a sus campos.

## Diseño v2 (aplicación)

La portada conserva su composición y usa los mismos botones que la aplicación (`.action`, radio 12 px). El resto de la aplicación sigue las referencias visuales del piloto:

- **Estructura**: `src/app/shell/` (barra superior, selector de contexto, campana, menú de usuario, lateral de organización y de administración, barra de pestañas inferior en móvil). Las rutas y entradas de funciones pendientes solo existen con su bandera en `src/shared/feature-flags.ts`.
- **Superficie**: fondo lino con degradado cálido, tarjetas `#FFFAF3` con radio 16 px, borde tenue y sombra suave.
- **Componentes**: `src/ui/` (Card, Notice, Avatar de iniciales, EmptyState, Chip/ChipGroup, Toggle, RadioCards, RatingScale, Stepper, Tabs, Breadcrumbs, Timeline, DataTable, DefinitionList, Dialog, MetaList, StatusBadge, RetryMessage, SkeletonList) e iconos de línea en `src/ui/icons.tsx`. En desarrollo con datos de ejemplo, `/guia-ui` los muestra todos.
- **Foco**: anillo doble (tinta + `--sun`) para verse sobre lino, arcilla y ciruela. Controles mínimos de 44 px.

### Ilustraciones botánicas

Usar `Leaves` y `Sprout` de `src/ui/Leaves.tsx`. Los originales de ImageGen se conservan en PNG transparente en `public/brand/`. La interfaz usa las copias WebP. Mantener la textura de papel y las proporciones. No dibujar plantas con código.

- La rama de siete hojas (`barrio`) nace al pie del menú de organizaciones. En administración se usa `salvia`. Ceden espacio a los enlaces si la ventana es baja.
- En acceso, `salvia` nace del borde inferior izquierdo del área de contenido y `hojas-calidas` asoma por detrás del formulario. En móvil enmarcan el emblema. Evitar ramas sueltas entre columnas. En la portada, `hojas-ciruela` acompaña la franja final.
- `jardin` ocupa la portada del perfil solo cuando falta una imagen propia. El brote dorado acompaña los estados vacíos.
- Mantener libres los márgenes generales, campos y acciones. Las imágenes decorativas llevan texto alternativo vacío y no reciben interacción.

### Árbol de aportes

`shared/activity/ContributionTree.tsx` muestra el progreso privado en Inicio y una insignia en Mi perfil. Las ocho etapas comienzan con 0, 1, 3, 5, 10, 20, 50 y 100 participaciones completadas y verificadas. La última conserva el total acumulado. La elección es reversible y se guarda en la cuenta. Sin clasificación pública ni pérdida por inactividad.

Los dos guayacanes comparten las primeras cinco imágenes. Desde la floración solo cambia el pigmento de los pétalos. Conservar la misma silueta, maceta y textura de papel. Mostrar ambas copas florecidas en el selector. Los originales viven en `design-system/conceptos/` y las copias web en `public/brand/guayacan/`.

En el perfil voluntario, mostrar los controles de foto y portada solo al editar el perfil. Mantener la vista previa y las opciones de publicación en la vista de lectura.

### Formularios y selección

Las opciones seleccionadas usan la arcilla muy diluida (`--selected-bg`, borde `--selected-line`), texto `--clay-deep` y una marca de selección o un indicador circular. Vale igual para opciones, tarjetas de radio, categorías y la tabla de disponibilidad. El verde (`--ok-bg`) solo comunica estados: activo, confirmado, aprobado o guardado. Reservar la arcilla sólida para la acción principal. Usar peso medio en etiquetas y opciones. Los elementos ya elegidos se listan en filas con separadores finos, sin relleno de color, y sus detalles se abren al tocarlos. Mostrar un aviso sobre el formulario solo si cambia lo que la persona puede hacer. En Preferencias y Disponibilidad, agrupar los formularios en una sola superficie con separadores finos, mantener un botón secundario de guardado por bloque y distinguir la navegación con flechas.

### Patrones de pantalla

Estas soluciones son comunes a toda la aplicación. Antes de crear una nueva, usa la que corresponda; si ninguna sirve, resuélvela en el componente compartido y añádela aquí.

| Situación | Patrón | Dónde vive |
|---|---|---|
| Volver a la sección anterior | En móvil (hasta 719 px), una línea con flecha y el nombre de la sección anterior. Desde 720 px, la ruta completa. | `Breadcrumbs`, `BackLink` |
| Encabezado de una pantalla de gestión sobre una actividad (Postulaciones, Cierre) | Tarjeta con la foto como portada: estado, título, nombre de la actividad, línea y datos. La foto va arriba en móvil y a la izquierda desde 720 px. En móvil, al abrir una postulación se compacta para dar paso al detalle. No usar miniaturas sueltas sobre el título. | `ActivityHeader` |
| Detalle de una actividad | Foto amplia, título y datos con icono, sin tarjeta alrededor. | `.need-hero`, `.need-head` |
| Lista con foto, avatar o icono | Si el texto puede ocupar varias líneas, el elemento gráfico se alinea arriba. | `.activity-row`, `.act-top`, `.cause-card` |
| Tabla en móvil (hasta 640 px) | Se conserva la columna del nombre y, si existe, la de acciones. Rol, estado y otros datos pasan debajo del nombre, sin desplazamiento lateral. | `.status-inline` |
| Fecha, lugar o cupos con icono | Lista de datos cortos con icono a la izquierda. | `MetaList`, `Meta` |
| Confirmar una acción o llenar un formulario corto | Ventana nativa con «Mejor no» y la acción principal. | `Dialog` |
| Falló la carga de datos | Mensaje de error y botón «Volver a intentar». | `RetryMessage` |
| Tarjetas en filas con acciones | Las acciones quedan siempre abajo, a la misma altura en toda la fila, aunque el texto de cada tarjeta mida distinto. | `.act-card`, `.need-card` |
| Elegir una opción de una lista | `Picker` siempre; no se usa la lista nativa del navegador. Cada dato tiene su icono y se ve igual en filtros y formularios: las opciones compartidas viven en `src/shared/picker-options.ts`. Las listas largas se agrupan (habilidades por categoría, territorios por municipio). `placeholder` cuando aún no hay elección y `required` si es obligatoria. | `Picker`, `picker-options` |
| Dato que falta o no es válido | El mensaje va debajo del campo, con icono, y dice qué hacer: «Falta 1 carácter. Usa al menos 12.». Aparece al enviar, se actualiza mientras la persona corrige y el foco va al primer campo pendiente. Nunca se muestra el globo del navegador; `Field`, `TextArea`, `Picker` y `CheckField` ya lo resuelven. | `field-validity`, `FieldNote` |
| Lista mientras carga | Siluetas con la forma de la tarjeta real. | `SkeletonList`, `SkeletonLine` |
| Pestañas en móvil | Una sola fila que se desliza de lado; la activa siempre queda visible. | `Tabs` |
| Secciones de una misma pantalla con dirección propia (Mi perfil) | Fila de enlaces con icono y línea arcilla bajo la sección activa. En móvil se desliza de lado y la activa siempre queda visible. | `SectionNav` |
| Inicio de la cuenta | Primero «Lo que sigue»: una sola tarjeta con lo más urgente y su acción. Debajo, «Tu espacio» con accesos compactos. | `NextActivity`, `.quick-links` |
| Interruptor en móvil | Texto a la izquierda, estado debajo del texto e interruptor a la derecha. | `Toggle` |
| Nombre largo | Se recorta con «…» solo en rutas, selectores y etiquetas. El nombre completo se lee en el título de la pantalla. | `.crumb-text`, `.cause-chip`, `.context-name` |
| Título largo en móvil | El título de una actividad o un saludo con nombre baja a `1.75rem`. | `.need-head h1`, `ActivityHeader`, `.hello h1` |
| Pie de página | Emblema en la aplicación y wordmark en la portada, con el lema y los enlaces «Ayuda y PQR» y «Legal». En móvil se apila alineado a la izquierda. «Mi perfil» no lo muestra en escritorio. | `Shell.tsx`, `Landing.tsx` |
| Textos legales | Viven en `/legal`. Las demás pantallas solo enlazan a la sección correspondiente. | `PolicyLink` |

### Espacio y ajuste

- El título de un grupo queda a 8 px de sus opciones. Entre grupos hay más espacio que dentro de ellos.
- El texto de botones y enlaces se alinea con el borde del contenido, aunque su área táctil de 44 px sea mayor.
- En una cuadrícula de una columna, usar `minmax(0, 1fr)`: con `auto` o `1fr`, un nombre largo la ensancha y corta el contenido.
- Los estilos comunes viven en `src/ui/` y `src/shared/`, y se cargan siempre. Una pantalla no usa clases definidas en la hoja de otra: se vería bien al navegar y mal al abrirla directamente. Consulta [la arquitectura](../docs/ARQUITECTURA.md).
- Un dato aparece una sola vez: si el lugar ya dice «remoto», no se repite la modalidad.

### Lenguaje de la interfaz

- Palabras cotidianas y frases cortas. Evitar tecnicismos, códigos internos (`PQR_CREATED`) y avisos legales que interrumpan una tarea.
- Los nombres visibles de estados y eventos se traducen; el código interno solo aparece cuando no hay traducción.
- Para hablar de la etapa del producto se usa «Hila está en fase de pruebas».

### Revisión responsive

Comprobar cada cambio a 320, 390, 768 y 1280 px con datos ficticios difíciles: nombres de persona, organización y actividad muy largos, palabras sin espacios, listas vacías y estados distintos. Abrir la pantalla directamente por su URL. Medir que nada quede fuera de la pantalla y mirar las capturas, porque la medición no detecta problemas de alineación, jerarquía ni espacio.

### Enlaces compartidos

Al compartir un enlace, WhatsApp y las redes muestran una tarjeta de 1200 × 630 px. A la izquierda van el wordmark, una línea de invitación, el título en Fraunces y los datos con icono; a la derecha, la imagen.

- **General:** el emblema y la frase de la portada, en `public/brand/hila-compartir.jpg`. La usan la portada, las pantallas privadas y los perfiles ocultos.
- **Oportunidad:** «Te invitan a participar», con fecha, lugar, organización y la misma foto de su página. Los cupos van en el texto del enlace y no en la imagen, porque cambian.
- **Persona u organización:** «Te invitan a conocer a», con su foto y portada. Sin foto se usan las iniciales; sin portada, la rama sobre arcilla suave.

La API dibuja las tarjetas (`share/ShareCard.java` en hila-backend) y `nginx.conf` inserta los datos en `index.html`. Solo se muestra lo que ya es público.

### Fotografías

Las fotografías de ambiente vienen de Unsplash (Unsplash License) y se sirven como archivos locales desde `public/photos/`, nunca desde el sitio de origen. `public/photos/CREDITS.md` registra fotógrafo, ficha y licencia; `src/photos.ts` define el texto alternativo, el foco de recorte y el uso sugerido de cada una. Criterios: territorio y trabajo comunitario, paleta cálida, planos amplios, manos y detalles; sin retratos ni rostros en primer plano. Los avatares son círculos con iniciales, porque las cuentas de ejemplo son ficticias. Las tarjetas con foto llevan `alt=""` cuando el título ya describe el contenido, y sin pie de foto.

## Perfil voluntario modular

«Sobre mí» usa dos columnas: a la izquierda, el aviso de guardado, portada, nombre, presentación, oficio y modalidad; a la derecha, el botón «Editar perfil» y una tarjeta con el árbol, que en escritorio ocupa el alto disponible, y «Lo que compartes» debajo. Si el perfil es público, incluye «Compartir perfil» (`ShareProfile`): abre el menú del dispositivo en pantallas táctiles y copia el enlace en las demás. Las dos columnas terminan a la misma altura. En móvil, el botón va antes de la portada y el resto de la segunda columna, debajo. Publicar, ocultar y el detalle de lo que se comparte están en «Editar perfil», junto a las imágenes. La presentación se limita a 400 caracteres con contador (`TextArea counter`); las anteriores más largas se conservan hasta que se editen.

«Personaliza tu perfil» y «Personaliza la organización» siguen el orden visibilidad, imagen e información (`edit-stack`, `Publication`, `ImageEditor`). La imagen se edita sobre una vista previa con las proporciones reales de la cabecera: al elegir un archivo se previsualiza y se confirma con «Guardar» o «Descartar». «Guardar perfil» y «Guardar cambios» guardan también las imágenes pendientes; si una falla, la edición sigue abierta y muestra el motivo junto a la imagen.

El perfil de organización usa la misma distribución (`profile-frame` y `profile-layout has-edit`). En lugar del árbol muestra la revisión con su historial; el texto enviado se abre con «Ver lo que se envió». La presentación se limita a 600 caracteres. Las columnas aparecen según el ancho disponible del contenido (840 px), no de la ventana, porque esa área tiene menú lateral.

Seis secciones independientes se recorren con `SectionNav`. En escritorio no llevan pie de página ni botones de anterior y siguiente: «Ayuda y PQR» y «Legal» están en el menú de la cuenta. En «Mis causas» las opciones van justo debajo del título y la ayuda, después de ellas. Los catálogos combinan búsqueda inmediata, categorías y chips nativos. La selección se resume con acciones explícitas para quitar. La disponibilidad usa tabla semanal con botones de estado anunciado y un panel desplegable de horas exactas. La matriz, las tarjetas y los campos conservan Fraunces, DM Sans y los colores de Hila.

El catálogo y «Mi selección» son dos paneles iguales, no un contenido con barra lateral. Desde 1000 px van lado a lado, caben en la ventana y cada lista se desplaza por dentro, de modo que ninguna se pierde de vista y el botón de guardar siempre está a la mano. La categoría se elige en una lista desplegable con iconos (`Picker`) titulada «Filtrar por categoría», junto al buscador y separada de las opciones; en móvil va debajo de él. En ventanas de escritorio de al menos 620 px de alto la página no se desplaza; en las más bajas y en móvil se recorre completa, sin listas con desplazamiento propio. Debajo se indica cuántos elementos se muestran del total. Habilidades y recursos comparten la misma composición (`CatalogLayout`, `SelectedItem`). Cada fila muestra el nombre y un resumen (nivel o detalle) y se despliega para editarlo; si el servidor rechaza un dato, su fila se abre sola. En móvil, el resumen se apila.

La caracterización de habilidades se presenta en «Mi selección». Los niveles generales usan filas compactas con nombre y descripción en el mismo bloque de texto, sin círculo visible y con el estado elegido en arcilla diluida. Cada elemento tiene un botón de basurero en la esquina superior derecha, separado del control para desplegarla. La ayuda se abre desde un icono de información en la esquina superior derecha mediante hover, foco o toque y se cierra con Escape. El perfil deja de solicitar años de experiencia; conserva los valores previos al editar otras propiedades.

Las preferencias de cada habilidad se muestran directamente en una fila compacta con las opciones Usar, Enseñar y Aprender. No se anidan desplegables ni se solicita certificación.
