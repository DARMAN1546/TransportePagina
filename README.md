# Sistema de Transporte — Ciudad Sorpresa

Aplicación web estática para reservar tiquetes de transporte con 4 rutas mínimas, cada vehículo con descripción, precio y 10 asientos disponibles. Incluye encabezado, cuerpo con imágenes y texto, y pie de página. Al entrar al portal, muestra un alert de bienvenida.

## Características
- 4 rutas iniciales (editables en `app.js`).
- Cada tarjeta muestra: vehículo, descripción, precio y asientos disponibles.
- Selección de cantidad, agregar al carrito y reservar de inmediato.
- Confirmación del carrito descuenta los asientos y registra la reserva.
- Lista de reservas realizadas.
- Alert de bienvenida al cargar el sitio.

## Cómo usar
1. Abre el archivo `index.html` en tu navegador (doble clic sirve en Windows).
2. Recorre las rutas, elige cantidad y usa “Agregar” o “Reservar”.
3. En la sección “Carrito”, confirma tus tiquetes cuando estés listo.

## Personalización rápida
- Cambia rutas, precios o descripciones en el array `state.routes` dentro de `app.js`.
- Ajusta estilos en `styles.css`.

## Nota
Este proyecto no requiere servidor ni dependencias: es HTML/CSS/JS puro.
