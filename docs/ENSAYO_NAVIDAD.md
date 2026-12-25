# Hila · Ensayo de la jornada de Navidad

## Qué se probó

El 24 de diciembre de 2026, en Chromium, se recorrió Hila como administrador, responsable de un colectivo y tres personas voluntarias. El colectivo publicó una jornada presencial para clasificar y empacar regalos en Medellín el 25 de diciembre de 09:00 a 12:00, hora de Colombia. La fecha, el colectivo, los participantes y la meta de 40 regalos son datos de ensayo. La actividad no se publicó en internet.

## Resultado

El flujo de inscripción funciona con el perfil prod en local. Las tres solicitudes fueron aceptadas. Se confirmaron dos compromisos y la tercera persona recibió el aviso de aforo completo. Las indicaciones internas del punto de acopio se mostraron a los dos participantes confirmados y permanecieron ocultas en el catálogo público y al tercer postulante antes de su vinculación.

## Permisos

El responsable agregó al tercer postulante como coordinador. Antes de la vinculación, el acceso al equipo quedaba bloqueado. Después pudo consultar el equipo y el panel de postulaciones, incluida su propia ficha. No obtuvo controles para editar la organización, sumar integrantes o gestionar la bandeja de PQR. El primer administrador se habilitó con el comando interno oficial tras verificar su correo.

## Sesión y privacidad

La navegación privada pasó por el ingreso. El error de credenciales fue genérico y el correo escrito pasó al formulario de recuperación. No se restableció la contraseña en este recorrido. Se comprobó que JSESSIONID usa Secure, HttpOnly y SameSite=Lax. Se activaron y desactivaron los avisos y se verificó el estado tras recargar. Se subió, leyó y retiró una imagen. Se radicó una consulta sobre datos, se respondió desde administración y se abrió la respuesta desde el correo nuevo.

## Alcance técnico

Docker local, frontend compilado servido por Nginx, HTTPS con certificado autofirmado, Spring Boot 4.1.1 en prod, PostgreSQL 18.6 y 12 migraciones aplicadas. El adaptador R2 operó contra Adobe S3Mock y Mailpit recibió los 19 mensajes del ensayo. No se validaron credenciales, permisos ni persistencia del R2 real, entrega SMTP externa, DNS, certificado público, carga de producción ni dispositivos físicos. No se realizaron cambios remotos.

## Repetición limpia

La ejecución final duró 69,018 segundos, de 16:34:46 a 16:35:55 de Bogotá. Se completaron 40 pasos, incluida la preparación de la cuenta administrativa. Los tiempos incluyen automatización, correos, navegación, espera y capturas. No miden la latencia de la API. Se revisaron anchos de 320, 390 y 1366 px. No se observó desbordamiento horizontal en las 34 capturas. En las capturas de página completa, los elementos fijos pueden quedar superpuestos por la propia captura.

## Recuperación

Se hizo una copia lógica con pg_dump y se restauró con pg_restore en otra base local. La copia, restauración y comparación tardaron 2,226 segundos. Coincidieron las 13 métricas del escenario. Esto no comprueba todo el contenido ni los tiempos de recuperación de Railway o del almacenamiento de archivos.

## Política y avisos

No están listos para recibir datos reales. La versión qa-navidad-01 es una muestra exclusiva para el ensayo. Se guardaron cinco autorizaciones de registro asociadas a esa versión. Se comprobó el rechazo de dev-pilot-1 y de un texto modificado sin actualizar su versión. La política preliminar describe las finalidades y los derechos. Los plazos generales de consultas y reclamos recogen 10 y 15 días hábiles, con prórrogas justificadas de hasta 5 y 8 días adicionales, respectivamente. La PQR de prueba fue una consulta respondida de inmediato.

- [Ley 1581 de 2012 · arts. 3, 7, 9, 12 y 14 a 18](https://normograma.mintic.gov.co/mintic/compilacion/docs/ley_1581_2012.htm)
- [Decreto 1074 de 2015 · capítulo 25, en especial 2.2.2.25.3.1](https://normograma.mintic.gov.co/mintic/compilacion/docs/decreto_1074_2015.htm)
- [Ley 720 de 2001 · alcance del voluntariado](https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?720=&i=4446)

## Decisiones de lanzamiento

La identidad del responsable queda abierta por decisión del equipo. Faltan los datos de contacto exigibles, quién atiende los derechos, los plazos de conservación y de copias, los proveedores y el tratamiento internacional, el papel de cada organización, la fecha de vigencia, el enlace público y el canal de cambios. Revisar la autorización que se muestra en cada punto de recogida. Soul Labs identifica al equipo. No se le atribuyó personalidad jurídica. El nombre del responsable se mantiene fuera del ensayo.

## Antes de invitar a personas

Limitar el evento a personas adultas y a tareas de acopio, clasificación y empaque. No solicitar listas de familias, nombres de menores, fotos identificables ni documentos de beneficiarios. Publicar únicamente la ubicación general. Resolver los hallazgos de privacidad y aforo, ensayar con proveedores finales, probar la recuperación real de datos y objetos y comprobar los canales de atención antes de habilitar registro y PQR con datos personales.

## Límites del recorrido

Se probó la inscripción para una actividad futura. No se simuló la asistencia del día siguiente ni se acreditaron horas en este evento. Las confirmaciones fueron sucesivas. No se hizo una prueba de concurrencia o de rendimiento. Las prioridades son recomendaciones del ensayo. Las mejoras anotadas no se aplicaron a la interfaz.

## Hallazgos por prioridad

Los números de captura corresponden al recorrido reproducible de qa-prod. La numeración sigue el tema de la pantalla. El registro de ejecución indica el orden cronológico.

### 01 · Alta · La formación se anuncia como privada

El formulario dice «Nivel educativo (opcional y privado)». En el panel de coordinación apareció «Formación de ejemplo» con el perfil privado.

Aclarar que queda fuera del perfil público y que la coordinación sí la ve. Si no es necesaria para clasificar regalos, omitirla en la postulación.

Capturas 13, 16.

### 02 · Alta · Falta explicar qué se comparte al postularse

La pantalla ofrece un mensaje opcional y el botón de envío. No resume allí el acceso a datos actuales ni cuánto dura.

Mostrar el nombre del colectivo, los datos que recibirá y la duración del acceso. Ofrecer «Revisar mi perfil» con retorno al evento antes de enviar.

Capturas 14, 16.

### 03 · Alta · Vincular al equipo da permisos de coordinación

Con el correo de una cuenta verificada, el responsable pudo incorporarla sin que esa persona aceptara. El rol sugerido permite gestionar convocatorias y ver postulaciones.

Separar colaborar en la jornada de administrar el equipo. Pedir aceptación del rol antes de conceder acceso y explicar su alcance al responsable.

Capturas 21, 23.

### 04 · Alta · Una persona coordinadora ve su propia candidatura

La tercera persona pasó de postulante sin cupo a coordinación y abrió su propia ficha. La candidatura ya estaba aceptada. No se probó que pueda decidir sobre sí misma.

Definir la regla de conflicto de interés. Probar con una solicitud aún sin resolver y reservar las decisiones propias a otra persona autorizada.

Capturas 34.

### 05 · Alta · Con cero cupos todavía se invita a confirmar

El tercer intento recibió el mensaje correcto y HTTP 409. El botón «Confirmar compromiso» siguió activo. El panel también cuenta una aceptación por confirmar aunque ya hay dos de dos cupos ocupados.

Actualizar ambas vistas cuando se complete el aforo. Mostrar «Ya se ocuparon los dos cupos. Puedes revisar otras actividades» y evitar reintentos sin cambios. No prometer lista de espera.

Capturas 18, 34.

### 06 · Alta · El ensayo gestiona turnos de voluntariado

Los cupos representan personas. El objetivo de 40 regalos quedó como texto. No se registraron donantes, cantidades recibidas ni entregas.

Para este MVP, indicar que la inscripción es para ayudar a empacar. Si se necesita recibir promesas de donación, diseñar un flujo independiente antes de anunciarlo.

Capturas 9, 11.

### 07 · Alta · La política de ensayo no sirve como autorización pública

La versión de prueba se archivó y se vinculó al alta. Los documentos de publicación contienen campos sin resolver. El formulario de PQR también recibe datos sin sesión.

Completar la identificación, contactos, conservación y revisión de proveedores. Mantener tanto el registro como la PQR real fuera del ensayo y publicar un enlace estable a la política.

Capturas 1, 24.

### 08 · Alta · La reactivación sobrescribe la autorización anterior

En la primera pasada se alternó dos veces el permiso en la misma versión. Hubo cuatro eventos de auditoría y una sola fila de consentimiento con el último estado. El evento genérico no identifica el sentido del cambio.

Conservar cada aceptación y revocación con fecha, versión y estado anterior y nuevo. Comprobar que pueda reconstruirse la secuencia sin guardar información innecesaria.

Capturas 24.

### 09 · Media · Crear el perfil interrumpe la inscripción

Al abrir la oportunidad sin perfil, Hila pidió crearlo. Al guardar, la persona quedó en Mi perfil y el recorrido tuvo que volver a Explorar.

Conservar la convocatoria de origen. Tras guardar, ofrecer «Volver a la jornada de Navidad» y mantener disponibles los ajustes opcionales para después.

Capturas 12, 13.

### 10 · Media · Las condiciones aparecen después de la acción en móvil

A 390 px, el formulario y «Enviar postulación» aparecen antes de la descripción completa, el resultado y las condiciones.

Mostrar primero horario, ubicación general, tareas y condiciones. Mantener cerca del envío la indicación sobre quién recibirá los datos.

Capturas 14.

### 11 · Media · Hay acciones de equipo sin autorización

Antes de vincularse, la API respondió 404 y la página bloqueó el contenido. La barra lateral seguía ofreciendo Causas, Necesidades, Postulaciones, Participación y Equipo.

Usar una navegación neutral mientras se comprueba el acceso y cuando el equipo no esté disponible. Conservar el enlace a Mis organizaciones.

Capturas 20.

### 12 · Media · Una PQR pierde la vista al recargar

La consulta funciona desde el enlace del correo. Al recargar se pide abrirlo de nuevo. El token se retira de la URL y la pantalla de recarga no explica por qué.

Explicar que la consulta requiere volver al correo por privacidad. Añadir «Copiar radicado» y una vía para solicitar otro enlace sin exponer el token.

Capturas 26, 28.

### 13 · Media · El calendario de privacidad depende del equipo

La solicitud se cerró con respuesta sin fijar fecha prevista. Se probó una consulta, no un reclamo completo ni el control de sus plazos y anotaciones.

Distinguir consultas de reclamos, asignar responsable y alertas de término. Probar la anotación del reclamo en trámite, prórrogas y verificación de identidad.

Capturas 29, 30.

### 14 · Media · Los correos llevan al ingreso general

En el código de envío, las notificaciones de actividad dirigen a Ingresar. Una persona conectada termina en su cuenta y debe buscar la novedad.

Enlazar a Mi actividad o a la postulación correspondiente, conservar el destino tras iniciar sesión y volver a verificar permisos. En los avisos opcionales enlazar a preferencias.

Capturas 17.

### 15 · Media · La ubicación privada necesita una explicación más precisa

El editor da a entender que las indicaciones solo se muestran con compromiso confirmado. Coordinación y administración autorizada también tienen acceso al recurso.

Indicar quién puede acceder y evitar direcciones de familias. Para la jornada basta con el punto de acopio y una referencia interna.

Capturas 9, 17.

### 16 · Media · La convocatoria requiere entender tres conceptos

Para publicar el evento hubo que crear una causa, activarla y registrar una necesidad. El formulario de publicación también presenta ocho errores al intentar enviarlo incompleto.

Ofrecer «Crear convocatoria» desde el resumen y explicar la causa como agrupación. Agrupar los campos por tarea, horario, lugar y cupos. Conservar el buen mensaje de hora final incorrecta.

Capturas 6, 7, 8.

### 17 · Baja · En pantallas estrechas la cabecera se parte

A 320 px, Inicio e Ingresar quedaron arriba y Crear cuenta en una segunda fila en recuperación y detalle público. Las hojas de fondo reaparecen al salir del login.

Simplificar la navegación en recuperación, retirar accesos repetidos y mantener el tratamiento visual del login en todo el recorrido de acceso.

Capturas 31, 32, 33.

### 18 · Baja · La imagen del evento es genérica

Hila eligió una fotografía territorial a partir del texto e identificador. En la primera pasada mostró una panorámica de Medellín. No hay una fotografía aportada por el colectivo.

Usar una portada neutra de Hila o una imagen temática autorizada de regalos y materiales. Evitar fotos de menores, familias, nombres y etiquetas.

Capturas 10, 11.

### 19 · Baja · El cuadro de creación obliga a buscar el botón

La parte inferior de «Nueva causa» quedó cortada en la vista de 1366 × 850. Se pudo terminar el formulario desplazándose.

Dejar visible la fila de acciones en el diálogo y comprobar el foco con teclado y zoom.

Capturas 6.
