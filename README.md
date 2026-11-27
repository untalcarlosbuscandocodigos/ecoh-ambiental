# ECOH Ambiental · Versión gratuita sin cuentas

Versión estática sin cuentas, preparada para GitHub Pages. Formularios conectados a Google Apps Script y almacenamiento privado en Drive.

La web estática conserva los materiales y juegos. Los adultos completan edad, nivel de estudios y país de nacimiento mediante Google Apps Script; no crean una cuenta ni proporcionan correo. Los menores acceden sin encuesta. Solo se recuerda localmente la entrada, el país del material y el progreso de adultos.

Los reportes de lugares incluyen coordenadas y foto, quedan privados en Drive y requieren revisión. El catálogo público contiene únicamente puntos incorporados expresamente por el responsable; cambiar un estado en la hoja no publica por sí solo una foto o ubicación.

## Archivos

- `public/`: web para alojamiento estático, compatible con una subcarpeta de GitHub Pages.
- `public/data/settings.json`: URL de formularios, contacto, lugares aprobados y noticias.
- `google-apps-script/`: receptor de formularios para la cuenta de Google del responsable.
- `docs/conectar-drive.md`: configuración y comprobaciones pendientes.
- `tests/`: comprobaciones locales de juegos y validación de formularios.

No subir respuestas, fotos pendientes, identificadores privados de almacenamiento ni credenciales al repositorio. Configurar identificadores de Drive en las propiedades del proyecto Apps Script.

Pruebas: `npm test`. Vista previa estática: servir `public/` con un servidor HTTP local. Abrir index.html como archivo no permite probar correctamente la carga de datos.

La recepción de una encuesta sintética y la privacidad de la carpeta fueron verificadas. Sigue pendiente la prueba completa de fotografía y revisión móvil. Google Apps Script y Drive tienen cuotas; no se promete almacenamiento ni tráfico ilimitado.
