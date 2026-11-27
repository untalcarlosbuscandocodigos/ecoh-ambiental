# Conectar los formularios a Drive

## Preparación

La carpeta elegida por Carlos se llama ECOH 1_app. La revisión del 25 de noviembre encontró acceso general «Cualquier persona con el enlace: Editor». No guardar datos hasta que sea «Restringido» y se revisen las personas que conservan acceso. No cambiar por cuenta propia permisos de otras carpetas del usuario.

Crear un proyecto independiente en Google Apps Script bajo la cuenta propietaria de esa carpeta. Copiar `Code.gs` y crear el archivo HTML `Formulario` con el contenido de `Formulario.html`.

En Configuración del proyecto → Propiedades del script añadir ROOT_FOLDER_ID con el identificador de la carpeta seleccionada. Ejecutar setup_ una sola vez desde el editor. Este paso requiere autorización del propietario para Drive, Sheets y un activador diario. Crea Fotos pendientes y una hoja con pestañas Adultos y Reportes dentro de la carpeta. La preparación rechaza una carpeta con acceso general abierto.

Configurar APP_URL con la dirección HTTPS definitiva de la app, terminada en barra, y CONTACT_EMAIL con el correo público autorizado por Carlos. Cambiar ENABLED a true solo al terminar la revisión. No introducir identificadores privados ni secretos en settings.json.

Implementar como aplicación web, ejecutada como propietario y accesible sin cuenta de Google si la cuenta lo permite. La autorización del propietario y cualquier advertencia de Google requieren su intervención. Pegar la URL /exec resultante en formsUrl dentro de public/data/settings.json. El visitante no recibe acceso a Drive ni a la hoja; solo puede enviar formularios.

## Prueba antes de lanzamiento

Desde un navegador sin sesión Google, enviar datos sintéticos identificados como prueba: una encuesta de adulto y un reporte con foto de un contenedor sin personas. Verificar cada fila y foto en Drive. Confirmar retorno a la app, reintentos sin duplicar un mismo envío y mensajes ante errores. No afirmar que la conexión funciona antes de verificar recepción real.

Límites iniciales propios: 500 encuestas y 50 reportes al día, foto JPEG de hasta 800 KB tras preparación; no son las cuotas oficiales de Google. El formulario admite JPG, PNG y WebP de hasta 10 MB y prepara una copia de hasta 1280 píxeles. La comprobación aritmética y los límites son una barrera básica, no protección completa contra robots. Vigilar almacenamiento, cuotas y abuso. ENABLED=false permite detener la recepción.

La limpieza diaria retira registros con más de 365 días y envía las fotos asociadas a la papelera. Revisar y vaciar la papelera conforme a la política de Google y la política del proyecto. No usar la hoja de recepción como archivo permanente de fotos ya publicadas: conservar separadamente las copias aprobadas.

No son estadísticas de personas únicas: el usuario declara su edad, puede repetir la encuesta al cambiar de navegador y no tiene una cuenta verificada. La versión actual no envía estadísticas de menores.

## Publicar un lugar

Revisar existencia, coordenadas, materiales aceptados y foto. No publicar domicilios privados, caras o matrículas. Preparar una copia pública optimizada sin metadatos innecesarios y añadirla a public/assets/approved/. No compartir la carpeta Fotos pendientes ni publicar enlaces privados de Drive.

Añadir al arreglo places de settings.json un registro con id, name, country (BO o GU), status (approved), address, lat y lng numéricos, materials, verifiedAt y photo opcional con ruta ./assets/approved/nombre.jpg. Publicar la nueva versión del sitio. Los puntos permanecen separados de los reportes originales y de las encuestas.

## Estado actual

Carpeta restringida y formularios desplegados sin cuenta de visitante. Recepción de encuesta sintética comprobada el 27 de noviembre de 2026. La prueba completa de fotografía sigue pendiente: el selector de archivos del navegador de revisión no abrió. La publicación de la web se verifica por separado; el repositorio no es la URL de la app.

Contacto público autorizado por Carlos: ohtarget@usfx.bo.
