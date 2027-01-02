# Powerugby

Enciclopedia de ejercicios de potencia y velocidad tomados de la preparación física del rugby, sin contacto, con un diseñador de semanas de entrenamiento.

- **Enciclopedia.** 117 ejercicios en 12 bloques, con cómo se hacen, su efecto, dosis orientativa, nivel, impacto y material. Búsqueda y filtros.
- **Baterías.** El programa avanza con una batería nueva cada dos semanas (`baterias.js`); la primera son dos sesiones simples, lunes y miércoles.
- **Semana.** De una a cuatro sesiones. Cada una se genera sola según el énfasis elegido o se arma a mano, y se pueden cambiar series, orden y ejercicios.
- **Evaluación.** Por sesión: minutos estimados, número de saltos, impacto alto, nivel, material y orden. Entre sesiones: días de descanso, reparto de saltos, bloques que faltan en la semana, series de fuerza y variedad.

Desde la pestaña Semana se exporta a PDF (por el diálogo de impresión) o a imagen JPG.

Es una página estática sin dependencias. Se abre `index.html` en el navegador o se publica con GitHub Pages. Los datos se guardan en el navegador (`localStorage`).

Archivos: `data.js` contiene los ejercicios; `app.js`, la lógica; `styles.css`, el estilo.

Los límites de saltos por sesión son orientativos, tomados de guías de preparación física. No sustituyen el criterio de un profesional ni una consulta médica.
