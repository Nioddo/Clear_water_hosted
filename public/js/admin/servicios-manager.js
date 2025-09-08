// public/js/admin/servicios-manager.js

// Obtener referencias a los elementos del DOM
const modal = new bootstrap.Modal(document.getElementById('servicioModal'));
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

// Función para preparar el modal para un NUEVO servicio
function prepareModalForNew() {
    modalTitle.textContent = 'Añadir Nuevo Servicio';
    form.action = '/admin/servicios/nuevo'; // Ruta corregida
    
    form.reset();
    serviceIdInput.value = '';
    currentImageContainer.style.display = 'none';
    imageInput.required = true;
}

// ... El resto del archivo sin cambios ...

// Función para preparar el modal para EDITAR un servicio
function prepareModalForEdit(serviceId) {
    // Encontrar los datos del servicio en el array que pasamos desde EJS
    const service = servicesData.find(s => s.id == serviceId);
    if (!service) return;
    
    modalTitle.textContent = 'Editar Servicio';
    form.action = `/admin/servicios/editar/${serviceId}`;
    
    // Rellenar el formulario con los datos del servicio
    serviceIdInput.value = service.id;
    titleInput.value = service.title;
    shortDescInput.value = service.short_description;
    longDescInput.value = service.long_description || '';
    // Unimos con "; " para que sea más fácil de editar
    featuresInput.value = (service.features || '').replace(/;;/g, '; ');
    importantInfoInput.value = service.important_info || '';
    
    // Mostrar la imagen actual
    if (service.main_image_path) {
        currentImage.src = `/${service.main_image_path}`;
        currentImageContainer.style.display = 'block';
    } else {
        currentImageContainer.style.display = 'none';
    }

    // El campo de imagen NO es obligatorio al editar
    imageInput.required = false;
}

// Función para preparar el modal de BORRADO
function prepareDeleteModal(serviceId) {
    deleteForm.action = `/admin/servicios/borrar/${serviceId}`;
}