CREATE DATABASE IF NOT EXISTS clearwater_db;
USE clearwater_db;

-- Tabla para los servicios
CREATE TABLE services (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    short_description TEXT,
    long_description TEXT,
    main_image_url VARCHAR(255),
    info_importante TEXT,
    price_text VARCHAR(100),
    features_list TEXT
);

-- Tabla para las imágenes de la galería de cada servicio
CREATE TABLE service_gallery_images (
    id INT AUTO_INCREMENT PRIMARY KEY,
    service_id INT,
    image_url VARCHAR(255),
    FOREIGN KEY (service_id) REFERENCES services(id) ON DELETE CASCADE
);

-- Tabla para Preguntas Frecuentes
CREATE TABLE faqs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    question TEXT NOT NULL,
    answer TEXT NOT NULL
);

-- Tabla para contenido dinámico de la página de inicio
CREATE TABLE index_content (
    id INT AUTO_INCREMENT PRIMARY KEY,
    section_name VARCHAR(100) NOT NULL, -- "carousel", "why_us", "coverage_zones"
    title VARCHAR(255),
    description TEXT,
    image_url VARCHAR(255)
);

-- Tabla para usuarios administradores (protegida)
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

-- Insertar datos de ejemplo
INSERT INTO services (title, short_description, long_description, main_image_url, info_importante, price_text, features_list) VALUES
('Limpieza Básica', 'Servicio de limpieza estándar para mantener tu pileta impecable.', 'El mantenimiento esencial para que tu pileta se mantenga limpia y segura semana a semana, sin que tengas que preocuparte por nada.', 'imgs/carrousel2/pexels-pixabay-207227.jpg', '✅ Atención: Lunes a Sábado • 9:00 a 18:00\n✅ Incluye productos básicos', '$18.000 Mensual', 'Limpieza de skimmer y canastos;Control y ajuste de niveles de cloro y pH'),
('Mantenimiento Completo', 'Chequeo de filtros, limpieza profunda y control de PH.', 'Nuestro servicio más popular. Incluye limpieza profunda de fondo y paredes para un agua cristalina y saludable en todo momento.', 'imgs/carrousel2/pexels-valeriya-965988.jpg', '✅ Incluye todos los químicos necesarios\n✅ Tiempo estimado: 60-90 min', '$25.000 Mensual', 'Incluye todo lo del servicio Básico;Aspirado de fondo completo;Cepillado de paredes y bordes'),
('Limpieza Express', 'Servicio rápido para emergencias o mantenimiento semanal.', '¿Tienes un evento o una emergencia? Dejamos tu pileta lista para disfrutar en tiempo récord con este servicio intensivo y rápido.', 'imgs/carrousel2/pexels-vlada-karpovich-7903142.jpg', '✅ Servicio disponible con 24hs de antelación.\n✅ Ideal para eventos.', '$10.000 por visita', 'Limpieza y aspirado profundo;Aplicación de clarificador de acción rápida');

INSERT INTO faqs (question, answer) VALUES
('¿Tengo que estar en mi casa para que realicen el servicio?', 'No es necesario. Si tenemos acceso a la piscina, podemos realizar el trabajo y te enviaremos un reporte por WhatsApp al finalizar.'),
('¿Qué medios de pago aceptan?', 'Aceptamos efectivo, transferencia bancaria y Mercado Pago. La facturación se realiza de forma mensual del 1 al 5 de cada mes.');

-- Contraseña para el admin: "admin123" (esto es el hash, no la contraseña real)
INSERT INTO admins (username, password_hash) VALUES
('admin', '$2b$10$fVdPl/5yl/s50e42uRN.B.hprB7TzRII8n1prOaZ2HkL.zTDR4Kxa');

delete database clearwater_db
