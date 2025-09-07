const express = require('express');
const router = express.Router();
const db = require('../database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config({ path: './.env' });

// Middleware para verificar el token en las peticiones
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).send('Acceso denegado');
    try {
        const verified = jwt.verify(token, process.env.JWT_SECRET);
        req.user = verified;
        next();
    } catch (err) {
        res.status(400).send('Token inválido');
    }
};

// LOGIN
router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const [users] = await db.query("SELECT * FROM admins WHERE username = ?", [username]);
        if (users.length === 0) return res.status(400).json({ message: "Usuario o contraseña incorrectos." });
        
        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) return res.status(400).json({ message: "Usuario o contraseña incorrectos." });
        
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
        res.json({ token });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// --- CRUD PARA SERVICIOS ---
// CREATE
router.post('/services', verifyToken, async (req, res) => {
    const { title, short_description, long_description, main_image_url, info_importante, price_text, features_list } = req.body;
    try {
        await db.query("INSERT INTO services (title, short_description, long_description, main_image_url, info_importante, price_text, features_list) VALUES (?, ?, ?, ?, ?, ?, ?)", [title, short_description, long_description, main_image_url, info_importante, price_text, features_list]);
        res.status(201).json({ message: "Servicio creado exitosamente" });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// UPDATE
router.put('/services/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { title, short_description, long_description, main_image_url, info_importante, price_text, features_list } = req.body;
    try {
        await db.query("UPDATE services SET title = ?, short_description = ?, long_description = ?, main_image_url = ?, info_importante = ?, price_text = ?, features_list = ? WHERE id = ?", [title, short_description, long_description, main_image_url, info_importante, price_text, features_list, id]);
        res.json({ message: "Servicio actualizado exitosamente" });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// DELETE
router.delete('/services/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    try {
        await db.query("DELETE FROM services WHERE id = ?", [id]);
        res.json({ message: "Servicio eliminado exitosamente" });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;