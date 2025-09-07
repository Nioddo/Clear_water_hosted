const express = require('express');
const router = express.Router();
const db = require('../database');

// Obtener todos los servicios
router.get('/services', async (req, res) => {
    try {
        const [services] = await db.query("SELECT * FROM services ORDER BY id");
        res.json(services);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// Obtener un solo servicio por ID
router.get('/services/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const [service] = await db.query("SELECT * FROM services WHERE id = ?", [id]);
        if (service.length > 0) {
            res.json(service[0]);
        } else {
            res.status(404).json({ message: "Servicio no encontrado" });
        }
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// Obtener todas las preguntas frecuentes
router.get('/faqs', async (req, res) => {
    try {
        const [faqs] = await db.query("SELECT * FROM faqs ORDER BY id");
        res.json(faqs);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;