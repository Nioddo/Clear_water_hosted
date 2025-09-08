// public/js/admin/servicios-manager.js

// Referencias a los elementos del DOM (Sin cambios)
const modalTitle = document.getElementById('modalTitle');
const form = document.getElementById('servicioForm');
const serviceIdInput = document.getElementById('serviceId');
const titleInput = document.getElementById('title');
const shortDescInput = document.getElementById('short_description');
const longDescInput = document.getElementById('long_description');
const featuresInput = document.getElementById('features');
const importantInfoInput = document.getElementById('important_info');
const imageInput = document.getElementById('main_image');
const currentImageContainer = document.getElementById('currentImageContainer');
const currentImage = document.getElementById('currentImage');
const deleteForm = document.getElementById('deleteForm');

// Función para preparar modal NUEVO (Sin cambios)
function prepareModalForNew() {
    modalTitle.textContent = 'Añadir Nuevo Servicio';
    form.action = '/admin/servicios/nuevo';
    form.reset();
    currentImageContainer.style.display = 'none';
    imageInput.required = true;
}

// -- FUNCIÓN PARA EDITAR CORREGIDA --
function prepareModalForEdit(serviceId) {
    const service = servicesData.find(s => s.id == serviceId);
    if (!service) return;

    modalTitle.textContent = 'Editar Servicio';
    form.action = `/admin/servicios/editar/${serviceId}`;

    // Rellenar formulario con .value para todos los inputs
    serviceIdInput.value = service.id;
    titleInput.value = service.title || '';
    shortDescInput.value = service.short_description || '';
    longDescInput.value = service.long_description || '';
    featuresInput.value = (service.features || '').replace(/;;/g, '; ');
    
    // Al rellenar, no convertimos saltos de línea a <br>, los dejamos como están
    importantInfoInput.value = service.important_info || '';

    if (service.main_image_path) {
        currentImage.src = `/${service.main_image_path}`;
        currentImageContainer.style.display = 'block';
    } else {
        currentImageContainer.style.display = 'none';
    }
    imageInput.required = false;
}

// Función para preparar modal BORRAR (Sin cambios)
function prepareDeleteModal(serviceId) {
    deleteForm.action = `/admin/servicios/borrar/${serviceId}`;
}