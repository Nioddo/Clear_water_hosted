const mysql = require('mysql2');
require('dotenv').config({ path: './.env' }); // Especifica la ruta del .env

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME
}).promise();

console.log("Intentando conectar con la base de datos...");

module.exports = pool;