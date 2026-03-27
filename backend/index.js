// index.js — punto de entrada del servidor Express.
// Configura middlewares globales (CORS, JSON) y monta el router de ventas.
// Separar esto de las rutas permite escalar añadiendo más routers sin tocar este archivo.

const express = require('express');
const cors = require('cors');
const salesRouter = require('./routes/sales');

const app = express();

// CORS: en producción via Docker, el frontend usa rewrites de Next.js hacia
// el backend, por lo que CORS no sería necesario. Lo mantenemos para poder
// llamar al backend directamente durante desarrollo local.
app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

app.use('/api/sales', salesRouter);

// Ruta de health-check para Docker
app.get('/health', (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Backend corriendo en http://localhost:${PORT}`));
