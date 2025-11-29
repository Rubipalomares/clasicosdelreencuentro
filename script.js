// Array que almacena los productos en el carrito
let cart = [];

// --- DATOS DE DEMOSTRACIÓN DE JUEGO ---
const gameDemos = {
    paquete1: [
        { name: "Dominó 🎲", demo: "Enfrentamiento táctico: El jugador A coloca el 6-6. El jugador B debe conectar con un 6. ¡Estrategia pura y dura!" },
        { name: "Lotería 🗣️", demo: "El gritón canta 'El Gallo'. Los jugadores marcan con un frijol. ¡El primero en llenar el cartón grita Lotería!" },
        { name: "UNO ✋", demo: "Juego rápido: El jugador A usa un +4. El jugador B debe robar 4 cartas y pierde su turno. ¡La venganza es dulce!" },
        { name: "Barajas ♠️", demo: "Un mano de Pocker/Blackjack/Rummy simulado. Se reparten 5 cartas. El jugador debe decidir si pide otra carta o se planta." }
    ],
    paquete2: [
        { name: "Lotería 🗣️", demo: "El gritón canta 'El Nopal'. Los jugadores marcan con un frijol. ¡Juego de azar tradicional!" },
        { name: "Dominó 🎲", demo: "Se forma una cadena de fichas que debe sumar 7 en ambos extremos." },
        { name: "UNO ✋", demo: "El jugador usa una carta de reversa y el turno vuelve al anterior. ¡Caos instantáneo!" }
    ],
    paquete3: [
        { name: "Lotería 🗣️", demo: "El gritón canta 'La Luna'. Los jugadores marcan con un frijol. ¡El ambiente social de México!" },
        { name: "UNO ✋", demo: "El jugador usa una carta de 'Saltar Turno', dejando al siguiente esperando. ¡Acelera el final!" }
    ],
    paquete4: [
        { name: "Barajas ♠️", demo: "Demostración de un juego de Barajas Españolas (ej. La Brisca). Se muestra una jugada con As de Oros." },
        { name: "Dominó 🎲", demo: "El jugador cierra la mesa con su última ficha. ¡Victoria por puntos!" }
    ]
};
// -------------------------------------------------

// --- FUNCIONES GLOBALES (ACCESIBLES DESDE HTML) ---

// Función para mostrar/ocultar el modal del carrito
window.toggleCart = (show) => {
    const cartModal = document.getElementById('cart-modal');
    if (show) {
        cartModal.style.display = 'block';
    } else {
        cartModal.style.display = 'none';
    }
    renderCart(); 
}

// Función para mostrar/ocultar el modal de demo
window.toggleDemoModal = (show) => {
    const demoModal = document.getElementById('demo-modal');
    demoModal.style.display = show ? 'block' : 'none';
}

// Función de envío de la encuesta (para el botón HTML)
window.submitSurvey = () => {
    const ratingContainer = document.querySelector('.rating-stars');
    const currentRating = parseInt(ratingContainer.getAttribute('data-score'));

    if (currentRating === 0) {
        alert('Por favor, seleccione una puntuación antes de enviar.');
        return;
    }
    
    alert(`¡Gracias por su evaluación de ${currentRating} estrellas! Su opinión ha sido registrada.`);
    
    // Bloquea la encuesta después del envío
    ratingContainer.style.pointerEvents = 'none';
    document.querySelector('.submit-survey-btn').textContent = 'Evaluación Enviada';
    document.querySelector('.submit-survey-btn').disabled = true;
}

// Función para abrir/cerrar la caja (para el box-container)
window.openBox = () => {
    const boxContainer = document.querySelector('.box-container');
    if (boxContainer) {
        boxContainer.classList.toggle('is-open');
    }
}


// --- LÓGICA PRINCIPAL (EJECUTADA AL CARGAR EL DOM) ---
document.addEventListener('DOMContentLoaded', (event) => {
    
    // Elementos DOM del Carrito
    const cartIcon = document.getElementById('cart-icon');
    const cartItemsList = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotalPrice = document.getElementById('cart-total-price');
    const addToCartButtons = document.querySelectorAll('.add-to-cart-btn');

    // Elementos DOM de la Demo
    const demoContent = document.getElementById('demo-content');
    const demoButtons = document.querySelectorAll('.demo-btn');

    // Elementos DOM de la Encuesta
    const ratingContainer = document.querySelector('.rating-stars');
    const feedbackMessage = document.getElementById('feedback-message');
    const stars = ratingContainer.querySelectorAll('span');
    let currentRating = 0;
    
    const feedbackMap = {
        1: "Malo: Lo sentimos, mejoraremos.",
        2: "Justo: Hay áreas de oportunidad.",
        3: "Bueno: Cumplimos con lo esperado.",
        4: "Muy Bueno: ¡Gracias por la calificación!",
        5: "Excelente: ¡La máxima distinción!"
    };

    // --- LÓGICA DEL CARRITO ---

    // Función para añadir un producto
    const addToCart = (productId) => {
        const productElement = document.querySelector(`.game-card[data-id="${productId}"]`);
        
        const product = {
            id: productId,
            name: productElement.getAttribute('data-name'),
            price: parseFloat(productElement.getAttribute('data-price')),
            quantity: 1
        };

        const existingItem = cart.find(item => item.id === product.id);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            cart.push(product);
        }
        
        updateCartDisplay();
        alert(`${product.name} añadido a la cesta.`);
    };
    
    // Función para eliminar un producto
    const removeItemFromCart = (productId) => {
        // Filtra para eliminar el item con el ID dado
        cart = cart.filter(item => item.id != productId); 
        updateCartDisplay();
    };

    // Función para renderizar el contenido del carrito
    const renderCart = () => {
        cartItemsList.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            cartItemsList.innerHTML = '<li style="text-align:center; font-style:italic;">El carrito está vacío.</li>';
        } else {
            cart.forEach(item => {
                const li = document.createElement('li');
                li.innerHTML = `
                    ${item.name} (${item.quantity}x) - $${(item.price * item.quantity).toFixed(2)}
                    <button class="remove-item-btn" data-id="${item.id}">X</button>
                `;
                cartItemsList.appendChild(li);
                total += item.price * item.quantity;
            });
        }
        
        cartTotalPrice.textContent = `$${total.toFixed(2)}`;
        
        // Re-asignar eventos a los botones de eliminar después de cada renderizado
        document.querySelectorAll('.remove-item-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const itemId = e.target.getAttribute('data-id');
                removeItemFromCart(itemId);
            });
        });
    };

    // Función principal de actualización del contador y la vista
    const updateCartDisplay = () => {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        renderCart(); 
    };

    // Eventos para abrir el carrito y añadir productos
    cartIcon.addEventListener('click', () => window.toggleCart(true));

    addToCartButtons.forEach(button => {
        button.addEventListener('click', () => {
            const productId = button.getAttribute('data-id');
            addToCart(productId);
        });
    });

    // --- LÓGICA DE LA CAJA CON ANIMACIÓN ---
    const boxContainer = document.querySelector('.box-container');
    if (boxContainer) {
        // Asignamos la función openBox al evento click del contenedor
        boxContainer.addEventListener('click', window.openBox);
    }
    
    // --- LÓGICA DEL MODAL DE DEMOSTRACIÓN ---
    const renderDemo = (gameKey) => {
        const demos = gameDemos[gameKey];
        if (!demos) return;

        demoContent.innerHTML = ``; // Limpia el contenido anterior

        demos.forEach(demoItem => {
            const div = document.createElement('div');
            div.classList.add('demo-game');
            
            const emoji = demoItem.name.split(' ')[1] || '✨';
            const name = demoItem.name.split(' ')[0];
            
            div.innerHTML = `
                <h4>${emoji} Prototipo de ${name}</h4>
                <p>${demoItem.demo}</p>
            `;
            demoContent.appendChild(div);
        });

        window.toggleDemoModal(true);
    };

    demoButtons.forEach(button => {
        button.addEventListener('click', () => {
            const gameKey = button.getAttribute('data-game');
            renderDemo(gameKey);
        });
    });


    // --- ANIMACIÓN DE ELEMENTOS AL HACER SCROLL (GAME CARDS) ---
    const observerOptions = {
        root: null, 
        rootMargin: '0px',
        threshold: 0.2 // Se activa cuando el 20% del elemento es visible
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Detener la observación una vez visible
            }
        });
    }, observerOptions);

    const gameCards = document.querySelectorAll('.game-card');

    gameCards.forEach(card => {
        observer.observe(card);
    });

    // --- LÓGICA DE LA ENCUESTA DE SATISFACCIÓN ---

    // Manejo de Hover: Muestra la puntuación potencial y simula el color
    stars.forEach(star => {
        star.addEventListener('mouseover', (e) => {
            const score = parseInt(e.target.getAttribute('data-value'));
            feedbackMessage.textContent = feedbackMap[score];
            
            stars.forEach((s, index) => {
                s.style.color = index < score ? 'var(--color-secondary)' : '#ccc';
            });
        });

        // Manejo de Click: Fija la puntuación
        star.addEventListener('click', (e) => {
            currentRating = parseInt(e.target.getAttribute('data-value'));
            ratingContainer.setAttribute('data-score', currentRating);
            feedbackMessage.textContent = feedbackMap[currentRating];
            
            stars.forEach((s, index) => {
                s.style.color = index < currentRating ? 'var(--color-secondary)' : '#ccc';
            });
        });
    });

    // Manejo de Mouseleave: Vuelve a la puntuación fija (si existe) o al mensaje inicial
    ratingContainer.addEventListener('mouseleave', () => {
        if (currentRating === 0) {
            feedbackMessage.textContent = "Haga clic en una estrella para evaluar (1 es Malo, 5 es Excelente).";
            stars.forEach(s => s.style.color = '#ccc');
        } else {
            feedbackMessage.textContent = feedbackMap[currentRating];
            stars.forEach((s, index) => {
                s.style.color = index < currentRating ? 'var(--color-secondary)' : '#ccc';
            });
        }
    });

    // Inicializa la vista del carrito
    updateCartDisplay();
});