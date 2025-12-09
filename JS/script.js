// ==========================================================
// 7. JavaScript: DOM, Fetch API y Validación
// ==========================================================

// URL de la API de prueba (ejemplo de productos de joyería, pero para demostración)
const API_URL = '../Data/productos.json';
const PRODUCTOS_CONTAINER = document.getElementById('productos-list');
const CART_COUNT_ELEMENTS = document.querySelectorAll('#cart-count'); // Para actualizar en todos los HTML

// Inicializa el carrito desde localStorage
let cart = JSON.parse(localStorage.getItem('fenixprintCart')) || [];

/**
 * Función para actualizar el contador del carrito en el header
 */
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    CART_COUNT_ELEMENTS.forEach(el => {
        el.textContent = totalItems;
    });
}

/**
 * Guarda el estado actual del carrito en localStorage
 */
function saveCart() {
    localStorage.setItem('fenixprintCart', JSON.stringify(cart));
    updateCartCount();
}

/**
 * 8. Carrito de compras dinámico: Añade un producto al carrito
 * @param {Object} product - El producto a añadir
 */
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    
    saveCart();

    // Pequeño mensaje de retroalimentación
    alert(`"${product.title}" añadido al carrito!`);
    
    // Si estamos en la página de productos, re-renderizamos el carrito
    if (document.getElementById('cart-items-body')) {
        renderCart();
    }
}


    /**
 * Simula el proceso de pago y dirige a una billetera virtual.
 */
function handleCheckout() {
    const checkoutButton = document.getElementById('checkout-button');

    if (checkoutButton) {
        checkoutButton.addEventListener('click', () => {
            // 1. Obtener el total a pagar
            const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
            
            if (total === 0) {
                alert('El carrito está vacío.');
                return;
            }

            // 2. Generar datos para el mensaje de confirmación
            const productList = cart.map(item => `${item.quantity}x ${item.title}`).join(', ');
            const formattedTotal = total.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 }); 

            // SIMULACIÓN DE CONFIRMACIÓN (Imita la redirección a la pasarela)
            
            const confirmation = confirm(
                `Confirmación de Pago:\n` +
                `Productos: ${productList}\n` +
                `Total a Pagar: ${formattedTotal}\n\n` +
                `¿Desea continuar al proceso de pago MercadoPago o Otras Billeteras?`
            );

            if (confirmation) {
                
                const purchaseMessage = document.getElementById('purchase-message');
                if (purchaseMessage) {
                    purchaseMessage.textContent = 'Redirigiendo a la pasarela de pago...';
                    purchaseMessage.style.color = '#007bff'; // Azul para indicar procesamiento
                }

                // SIMULACIÓN DE REDIRECCIÓN Y PROCESAMIENTO
                setTimeout(() => {
                    alert(`ÉXITO: Se ha simulado el pago de ${formattedTotal} en la billetera virtual. Tu pedido será procesado.`);
                    
                    // Limpiar carrito después de la simulación de pago exitoso
                    cart = [];
                    saveCart();
                    renderCart(); // Vuelve a renderizar la tabla vacía

                    if (purchaseMessage) {
                        purchaseMessage.textContent = '¡Compra Finalizada con Éxito!';
                        purchaseMessage.style.color = '#28a745'; // Verde para éxito
                    }
                }, 3000); // Espera 3 segundos para simular el procesamiento
            }
        });
    }
}

/**
 * Crea la tarjeta (card) de un producto.
 * @param {Object} product - Datos del producto.
 */
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'card';
    card.setAttribute('tabindex', '0'); // Accesibilidad con teclado
    card.setAttribute('data-product-id', product.id);

    // 10. SEO & Accesibilidad: alt en la imagen
    const image = document.createElement('img');
    image.src = product.image;
    image.alt = `Imagen del producto: ${product.title}`;
    image.loading = 'lazy'; // Optimización de rendimiento

    const title = document.createElement('h3');
    title.textContent = product.title;

    const price = document.createElement('p');
    // Formateo del precio a moneda
    price.textContent = `$${product.price.toFixed(2)}`;
    price.style.fontWeight = '700';
    price.style.color = '#28a745';

    const addButton = document.createElement('button');
    addButton.textContent = 'Añadir al Carrito';
    addButton.className = 'contacto-form button';
    addButton.style.width = 'auto';
    addButton.style.marginTop = '15px';
    addButton.style.backgroundColor = '#007bff';
    // Evento para añadir el producto al carrito
    addButton.addEventListener('click', () => addToCart(product));

    card.appendChild(image);
    card.appendChild(title);
    card.appendChild(price);
    card.appendChild(addButton);

    return card;
}

/**
 * 7. Fetch Api: Consume datos desde la API REST
 */
async function fetchProducts() {
    if (!PRODUCTOS_CONTAINER) return; // Si no estamos en Productos.html, salimos

    try {
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const products = await response.json();
        
        // Limpiar el mensaje de carga
        PRODUCTOS_CONTAINER.innerHTML = ''; 

        // 7. Visualización de Productos: Mostrar los productos en tarjetas
        products.forEach(product => {
            // Adaptar el producto de la API a nuestro formato (si es necesario), 
            // aunque para el carrito se usa el objeto completo.
            PRODUCTOS_CONTAINER.appendChild(createProductCard(product));
        });

    } catch (error) {
        console.error('Error al obtener los productos:', error);
        PRODUCTOS_CONTAINER.innerHTML = '<p style="color: red;">No se pudieron cargar los productos. Inténtalo más tarde.</p>';
    }
}

// ==========================================================
// 9. Edición y visualización del carrito
// ==========================================================

/**
 * 9. Carrito de compras dinámico: Renderiza la tabla del carrito en Productos.html
 */
function renderCart() {
    const cartBody = document.getElementById('cart-items-body');
    const cartTotalElement = document.getElementById('cart-total');
    const cartTable = document.getElementById('cart-table');
    const emptyMessage = document.getElementById('empty-cart-message');
    const checkoutContainer = document.getElementById('checkout-container');

    if (!cartBody) return; // Si no estamos en Productos.html, salimos

    // Limpiar la tabla
    cartBody.innerHTML = ''; 

    if (cart.length === 0) {
        cartTable.style.display = 'none';
        emptyMessage.style.display = 'block';
        // Formato ARS para $0.00
        cartTotalElement.textContent = 0..toLocaleString('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 }); 
        checkoutContainer.style.display = 'none';
        updateCartCount();
        return;
    }

    emptyMessage.style.display = 'none';
    cartTable.style.display = 'table';
    checkoutContainer.style.display = 'block';

    let total = 0;

    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;

        // Formato ARS para precios individuales y subtotales
        const formattedPrice = item.price.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 });
        const formattedSubtotal = subtotal.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 });

        const row = cartBody.insertRow();
        row.innerHTML = `
            <td style="padding: 10px;">${item.title}</td>
            <td style="padding: 10px; text-align: right;">${formattedPrice}</td>
            <td style="padding: 10px; text-align: center;">
                <input type="number" value="${item.quantity}" min="1" data-id="${item.id}"
                        style="width: 50px; text-align: center;" class="quantity-input"
                        aria-label="Cantidad de ${item.title}">
            </td>
            <td style="padding: 10px; text-align: right; font-weight: 700;">${formattedSubtotal}</td>
            <td style="padding: 10px; text-align: center;">
                <button class="remove-btn" data-id="${item.id}" aria-label="Eliminar ${item.title} del carrito"
                        style="background: none; border: none; color: red; cursor: pointer; font-size: 1.2rem;">
                    <i class="fas fa-trash-alt"></i>
                </button>
            </td>
        `;
    });

    // ACTUALIZACIÓN CLAVE: Aplicar toLocaleString para el total final
    cartTotalElement.textContent = total.toLocaleString('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 });
    
    updateCartCount();
    attachCartEventListeners();
}

/**
 * Adjunta los eventos a los inputs de cantidad y botones de eliminar.
 */
function attachCartEventListeners() {
    const quantityInputs = document.querySelectorAll('.quantity-input');
    const removeButtons = document.querySelectorAll('.remove-btn');
    const checkoutButton = document.getElementById('checkout-button');

    // 9. Edición de Cantidades
    quantityInputs.forEach(input => {
        input.addEventListener('change', (e) => {
            const id = parseInt(e.target.dataset.id);
            const newQuantity = parseInt(e.target.value);

            if (newQuantity < 1 || isNaN(newQuantity)) {
                e.target.value = 1; // Forzar a un mínimo de 1
                return;
            }

            const item = cart.find(i => i.id === id);
            if (item) {
                item.quantity = newQuantity;
                saveCart();
                renderCart(); // Re-renderizar para actualizar subtotales y total
            }
        });
    });

    // 9. Eliminación de Productos
    removeButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const id = parseInt(e.currentTarget.dataset.id);
            cart = cart.filter(item => item.id !== id);
            saveCart();
            renderCart(); // Re-renderizar
        });
    });

    // Evento de Finalizar Compra
    if (checkoutButton) {
        checkoutButton.addEventListener('click', () => {
            // Lógica de simulación de compra
            document.getElementById('purchase-message').textContent = '¡Gracias por tu compra! Tu pedido ha sido procesado.';
            cart = []; // Vaciar el carrito
            saveCart();
            renderCart();
            // Opcional: Redireccionar a una página de confirmación
        });
    }
}

// ==========================================================
// 7. DOM: Implementa funciones para validar formularios
// ==========================================================

/**
 * Valida si un correo electrónico tiene un formato válido.
 * @param {string} email - Correo a validar.
 */
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
}

/**
 * Maneja la validación del formulario de contacto.
 */
function handleContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const emailInput = document.getElementById('email');
    const formMessage = document.getElementById('form-message');

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Limpiar errores previos
        document.querySelectorAll('.error-text').forEach(el => el.style.display = 'none');
        formMessage.textContent = '';
        formMessage.style.color = '';

        let isValid = true;

        // Validación de campos requeridos (navegador lo hace, pero reforzamos)
        const requiredInputs = form.querySelectorAll('[required]');
        requiredInputs.forEach(input => {
            if (!input.value.trim()) {
                const errorElement = document.getElementById(`error-${input.id}`);
                if (errorElement) {
                    errorElement.textContent = `El campo ${input.id} es obligatorio.`;
                    errorElement.style.display = 'block';
                    isValid = false;
                }
            }
        });

        // Validación de formato de correo
        if (emailInput && !validateEmail(emailInput.value.trim())) {
            const errorEmail = document.getElementById('error-email');
            if (errorEmail) {
                errorEmail.textContent = 'Por favor, ingresa un correo electrónico válido.';
                errorEmail.style.display = 'block';
                isValid = false;
            }
        }

        if (isValid) {
            // Simulación de envío de Formspree
            formMessage.textContent = 'Solicitud de cotización enviada con éxito. ¡Pronto te contactaremos!';
            formMessage.style.color = '#28a745';
            form.reset(); // Limpiar el formulario
            // Aquí iría el código real de fetch(form.action, { method: 'POST', body: new FormData(form) })
        } else {
            formMessage.textContent = 'Por favor, corrige los errores del formulario.';
            formMessage.style.color = 'red';
        }
    });
}

// ==========================================================
// Inicialización
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
    // 1. Inicializa el contador del carrito en todas las páginas
    updateCartCount(); 

    // 2. Carga los productos de la API si estamos en la página de catálogo
    fetchProducts(); 
    
    // 3. Renderiza el carrito si estamos en la página de catálogo
    renderCart();
    
    // 4. Activa la validación del formulario si estamos en la página de contacto
    handleContactForm();

    // NUEVO: 5. Activa la lógica de checkout/pago si estamos en la página de catálogo
    handleCheckout(); 
});