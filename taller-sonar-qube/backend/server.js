const express = require('express');
const bodyParser = require('body-parser');
const zonesRoutes = require('./routes/zones');
const spacesRoutes = require('./routes/spaces');

const app = express();
const port = process.env.PORT || 3000;

// Seguridad: Deshabilitar header que revela información del framework
app.disable('x-powered-by');

// Configuración de body-parser con límites (previene DoS)
app.use(bodyParser.json({ limit: '10kb' }));
app.use(bodyParser.urlencoded({ extended: true, limit: '10kb' }));

// CORS configurado de forma segura (no usar '*' en producción)
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',')
  : ['http://localhost:8080'];

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE');
  next();
});

// Routes
app.use('/zones', zonesRoutes);
app.use('/spaces', spacesRoutes);

// Manejo seguro de errores (no exponer stack traces)
app.use((err, req, res, next) => {
  console.error(err.stack); // Log interno
  res.status(500).json({
    success: false,
    message: 'Internal server error' // Mensaje genérico al cliente
  });
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});