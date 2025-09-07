const express = require('express');
const path = require('path');
const cors = require('cors');

const publicRoutes = require('./routes/public');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sirve todos los archivos que estén en la carpeta 'public'
app.use(express.static(path.join(__dirname, '../public')));

// API Endpoints
app.use('/api', publicRoutes);
app.use('/admin-api', adminRoutes);

// Manejo de rutas HTML para que funcionen al recargar
app.get('/', (req, res) => res.sendFile(path.join(__dirname, '../public/index.html')));
app.get('/all pages/:page', (req, res) => res.sendFile(path.join(__dirname, `../public/all pages/${req.params.page}`)));
app.get('/faq/:page', (req, res) => res.sendFile(path.join(__dirname, `../public/faq/${req.params.page}`)));
app.get('/servicio/:page', (req, res) => res.sendFile(path.join(__dirname, `../public/servicio/${req.params.page}`)));
app.get('/admin/:page', (req, res) => res.sendFile(path.join(__dirname, `../public/admin/${req.params.page}`)));


app.listen(PORT, () => {
  console.log(`Servidor corriendo! Abre http://localhost:${PORT} en tu navegador.`);
});