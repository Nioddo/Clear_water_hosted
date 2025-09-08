const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');
require('dotenv').config();

const session = require('express-session');
const bcrypt = require('bcrypt');
const multer = require('multer');
const fs = require('fs');

const app = express();
const PORT = 3000;

// --- CONEXIÓN A LA BASE DE DATOS ---
const dbPool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'Nico151107', 
    database: 'clearwater_db'
});

dbPool.getConnection()
    .then(connection => {
        console.log('¡Conexión a la base de datos desde Node.js exitosa!');
        connection.release();
    })
    .catch(err => {
        console.error('¡ERROR! No se pudo conectar a la base de datos:', err.message);
    });

// --- CONFIGURACIÓN DEL SERVIDOR Y MIDDLEWARE ---
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({
    secret: 'pato-lentes-nariz-avioneta',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false }
}));

// --- CONFIGURACIÓN DE MULTER (para subir archivos) ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = 'public/imgs/uploads';
        fs.mkdirSync(uploadPath, { recursive: true });
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// --- MIDDLEWARE DE AUTENTICACIÓN ---
const requireLogin = (req, res, next) => {
    if (req.session.adminLoggedIn) {
        next();
    } else {
        res.redirect('/admin/login');
    }
};

// ===================================
// RUTAS PÚBLICAS DEL SITIO
// ===================================

app.get('/', async (req, res) => {
    try {
        const [servicesResult, carouselResult, whyUsResult, coverageResult] = await Promise.all([
            dbPool.query("SELECT * FROM services ORDER BY id ASC"),
            dbPool.query("SELECT * FROM carousel_main ORDER BY sort_order ASC"),
            dbPool.query("SELECT * FROM why_us ORDER BY sort_order ASC"),
            dbPool.query("SELECT * FROM coverage_areas ORDER BY neighborhood ASC")
        ]);
        res.render('index', { 
            servicesFromDB: servicesResult[0],
            carouselSlides: carouselResult[0],
            whyUsItems: whyUsResult[0],
            coverageAreas: coverageResult[0]
        });
    } catch (error) {
        console.error("Error al obtener los datos para la página de inicio:", error);
        res.status(500).send("Hubo un error al cargar la página.");
    }
});

app.get('/servicios', async (req, res) => {
    try {
        const [allServices] = await dbPool.query("SELECT * FROM services ORDER BY id ASC");
        res.render('all pages/servicios', { services: allServices });
    } catch (error) {
        console.error("Error al obtener la lista de servicios:", error);
        res.status(500).send("Hubo un error al cargar la página de servicios.");
    }
});

app.get('/servicio/:id', async (req, res) => {
    try {
        const serviceId = req.params.id;
        const [[service]] = await dbPool.query("SELECT * FROM services WHERE id = ?", [serviceId]);
        if (!service) return res.status(404).send("Servicio no encontrado");
        res.render('servicio/index2', { service: service });
    } catch (error) {
        console.error("Error al obtener el detalle del servicio:", error);
        res.status(500).send("Hubo un error al cargar la página del servicio.");
    }
});

app.get('/precios', async (req, res) => {
    try {
        const [pricingItems] = await dbPool.query("SELECT * FROM pricing ORDER BY sort_order ASC");
        res.render('all pages/precios', { prices: pricingItems });
    } catch (error) {
        console.error("Error al obtener la lista de precios:", error);
        res.status(500).send("Hubo un error al cargar la página de precios.");
    }
});

app.get('/faq', async (req, res) => {
    try {
        const [faqItems] = await dbPool.query("SELECT * FROM faqs ORDER BY sort_order ASC");
        res.render('faq/faq', { faqs: faqItems });
    } catch (error) {
        console.error("Error al obtener las preguntas frecuentes:", error);
        res.status(500).send("Hubo un error al cargar la página de FAQ.");
    }
});

app.get('/como-trabajamos', (req, res) => {
    res.render('all pages/como-trabajamos');
});

app.get('/nosotros', (req, res) => {
    res.render('all pages/nosotros');
});

app.get('/contacto', (req, res) => {
    res.render('all pages/contacto');
});

// ===================================
// RUTAS DEL PANEL DE ADMINISTRACIÓN
// ===================================

app.get('/admin/login', (req, res) => {
    res.render('admin/login', { error: null });
});

app.post('/admin/login', async (req, res) => {
    try {
        const username = req.body.username ? req.body.username.trim() : '';
        const password = req.body.password ? req.body.password.trim() : '';
        if (!username || !password) {
            return res.render('admin/login', { error: 'Por favor, ingrese usuario y contraseña.' });
        }
        const [rows] = await dbPool.query("SELECT * FROM admins WHERE username = ?", [username]);
        if (rows.length === 0) {
            return res.render('admin/login', { error: 'Usuario o contraseña incorrectos.' });
        }
        const admin = rows[0];
        const passwordMatch = await bcrypt.compare(password, admin.password_hash);
        if (passwordMatch) {
            req.session.adminLoggedIn = true;
            req.session.adminUsername = admin.username;
            res.redirect('/admin/dashboard');
        } else {
            res.render('admin/login', { error: 'Usuario o contraseña incorrectos.' });
        }
    } catch (error) {
        console.error("ERROR en el bloque CATCH del login:", error);
        res.status(500).render('admin/login', { error: 'Ocurrió un error grave en el servidor.' });
    }
});

app.get('/admin/dashboard', requireLogin, (req, res) => {
    res.render('admin/dashboard', {
        username: req.session.adminUsername
    });
});

app.get('/admin/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) { return res.redirect('/admin/dashboard'); }
        res.clearCookie('connect.sid');
        res.redirect('/admin/login');
    });
});

// --- (BLOQUE NUEVO) RUTAS COMPLETAS DEL CRUD DE SERVICIOS ---

// 1. LEER (Mostrar la lista de todos los servicios)
app.get('/admin/servicios', requireLogin, async (req, res) => {
    try {
        const [services] = await dbPool.query("SELECT * FROM services ORDER BY id DESC");
        res.render('admin/servicios-list', {
            services: services,
            username: req.session.adminUsername,
            message: req.session.message || null
        });
        req.session.message = null;
    } catch(error) {
        console.error("Error al obtener la lista de servicios:", error);
        res.status(500).send("Error al cargar la página de gestión de servicios.");
    }
});

// 2. CREAR (Procesar el formulario de un nuevo servicio)
app.post('/admin/servicios/nuevo', requireLogin, upload.single('main_image'), async (req, res) => {
    try {
        const { title, short_description, long_description, features, important_info } = req.body;
        if (!req.file) { 
            throw new Error('Es obligatorio subir una imagen para un nuevo servicio.'); 
        }
        const main_image_path = req.file.path.replace(/\\/g, '/').replace('public/', '');
        const features_db = (features || '').split(';').map(f => f.trim()).join(';;');
        await dbPool.query(
            "INSERT INTO services (title, short_description, long_description, main_image_path, features, important_info) VALUES (?, ?, ?, ?, ?, ?)",
            [title, short_description, long_description, main_image_path, features_db, important_info]
        );
        req.session.message = "¡Servicio creado con éxito!";
        res.redirect('/admin/servicios');
    } catch(error) {
        console.error("Error al crear servicio:", error);
        req.session.message = `Error al crear servicio: ${error.message}`;
        res.redirect('/admin/servicios');
    }
});

// 3. ACTUALIZAR (Procesar el formulario de edición de un servicio)
app.post('/admin/servicios/editar/:id', requireLogin, upload.single('main_image'), async (req, res) => {
    try {
        const { id } = req.params;
        const { title, short_description, long_description, features, important_info } = req.body;
        const features_db = (features || '').split(';').map(f => f.trim()).join(';;');

        const [[currentService]] = await dbPool.query("SELECT main_image_path FROM services WHERE id = ?", [id]);
        let main_image_path = currentService.main_image_path;

        if (req.file) { 
            if (currentService.main_image_path) {
                fs.unlink(`public/${currentService.main_image_path}`, (err) => {
                    if(err) console.error("La imagen antigua no se pudo borrar:", err);
                });
            }
            main_image_path = req.file.path.replace(/\\/g, '/').replace('public/', '');
        }

        await dbPool.query(
            "UPDATE services SET title=?, short_description=?, long_description=?, main_image_path=?, features=?, important_info=? WHERE id=?",
            [title, short_description, long_description, main_image_path, features_db, important_info, id]
        );
        req.session.message = "¡Servicio actualizado con éxito!";
        res.redirect('/admin/servicios');
    } catch(error) {
        console.error("Error al actualizar servicio:", error);
        req.session.message = "Error al actualizar servicio.";
        res.redirect('/admin/servicios');
    }
});

// 4. BORRAR (Procesar la eliminación de un servicio)
app.post('/admin/servicios/borrar/:id', requireLogin, async (req, res) => {
    try {
        const { id } = req.params;
        const [[service]] = await dbPool.query("SELECT main_image_path FROM services WHERE id = ?", [id]);
        
        if (service && service.main_image_path) {
            fs.unlink(`public/${service.main_image_path}`, (err) => {
                if (err) console.error("La imagen a borrar no se encontró en el servidor:", err);
            });
        }
        
        await dbPool.query("DELETE FROM services WHERE id = ?", [id]);
        req.session.message = "¡Servicio eliminado con éxito!";
        res.redirect('/admin/servicios');
    } catch(error) {
        console.error("Error al eliminar servicio:", error);
        req.session.message = "Error al eliminar servicio.";
        res.redirect('/admin/servicios');
    }
});

// --- (BLOQUE NUEVO) RUTAS DEL CRUD DE PRECIOS ---

// 1. LEER (Mostrar la lista de precios)
app.get('/admin/precios', requireLogin, async (req, res) => {
    try {
        const [prices] = await dbPool.query("SELECT * FROM pricing ORDER BY sort_order ASC, id ASC");
        res.render('admin/precios-list', {
            prices,
            username: req.session.adminUsername,
            message: req.session.message || null
        });
        req.session.message = null;
    } catch (error) {
        console.error("Error al obtener precios:", error);
        res.status(500).send("Error del servidor.");
    }
});

// 2. CREAR (Procesar el formulario de nuevo precio)
app.post('/admin/precios/nuevo', requireLogin, async (req, res) => {
    try {
        const { title, price_text, description } = req.body;
        await dbPool.query(
            "INSERT INTO pricing (title, price_text, description) VALUES (?, ?, ?)",
            [title, price_text, description]
        );
        req.session.message = "¡Item de precio creado con éxito!";
        res.redirect('/admin/precios');
    } catch (error) {
        console.error("Error al crear precio:", error);
        req.session.message = "Error al crear el item de precio.";
        res.redirect('/admin/precios');
    }
});

// 3. ACTUALIZAR (Procesar el formulario de edición)
app.post('/admin/precios/editar/:id', requireLogin, async (req, res) => {
    try {
        const { id } = req.params;
        const { title, price_text, description } = req.body;
        await dbPool.query(
            "UPDATE pricing SET title = ?, price_text = ?, description = ? WHERE id = ?",
            [title, price_text, description, id]
        );
        req.session.message = "¡Item de precio actualizado con éxito!";
        res.redirect('/admin/precios');
    } catch (error) {
        console.error("Error al actualizar precio:", error);
        req.session.message = "Error al actualizar el item de precio.";
        res.redirect('/admin/precios');
    }
});

// 4. BORRAR
app.post('/admin/precios/borrar/:id', requireLogin, async (req, res) => {
    try {
        const { id } = req.params;
        await dbPool.query("DELETE FROM pricing WHERE id = ?", [id]);
        req.session.message = "¡Item de precio eliminado con éxito!";
        res.redirect('/admin/precios');
    } catch (error) {
        console.error("Error al eliminar precio:", error);
        req.session.message = "Error al eliminar el item de precio.";
        res.redirect('/admin/precios');
    }
});
// --- INICIAR SERVIDOR ---
app.listen(PORT, () => {
    console.log(`Servidor iniciado y escuchando en http://localhost:${PORT}`);
});