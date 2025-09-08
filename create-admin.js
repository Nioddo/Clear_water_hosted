// create-admin.js
const bcrypt = require('bcrypt');
const dbPool = require('./server').dbPool; // Importamos el pool de conexión

const username = 'admin'; // Elige tu nombre de usuario
const password = 'cw4626777'; // Elige tu contraseña

async function createAdmin() {
    try {
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        await dbPool.query(
            'INSERT INTO admins (username, password_hash) VALUES (?, ?)',
            [username, hashedPassword]
        );

        console.log(`¡Usuario '${username}' creado con éxito!`);
    } catch (error) {
        console.error("Error al crear el admin:", error);
    } finally {
        dbPool.end(); // Cierra la conexión
    }
}

createAdmin();