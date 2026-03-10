// Données des produits
const products = [
    {
        id: 1,
        name: "Jus d'Orange",
        price: 1500,
        emoji: "🍊",
        description: "Orange fraîche pressée"
    },
    {
        id: 2,
        name: "Jus de Mangue",
        price: 1500,
        emoji: "🥭",
        description: "Mangue mûre et juteuse"
    },
    {
        id: 3,
        name: "Jus d'Ananas",
        price: 1500,
        emoji: "🍍",
        description: "Ananas tropical frais"
    },
    {
        id: 4,
        name: "Jus de Fraise",
        price: 2500,
        emoji: "🍓",
        description: "Fraises naturelles"
    },
    {
        id: 5,
        name: "Jus de Citron",
        price: 1500,
        emoji: "🍋",
        description: "Citron pressé rafraîchissant"
    },
    {
        id: 6,
        name: "Jus Mixte",
        price: 2000,
        emoji: "🧃",
        description: "Mélange de fruits exotiques"
    },
    {
        id: 7,
        name: "Smoothie Banane",
        price: 1500,
        emoji: "🍌",
        description: "Banane onctueuse"
    },
    {
        id: 8,
        name: "Jus de Pomme",
        price: 2000,
        emoji: "🍎",
        description: "Pommes croquantes"
    }
];

// Panier
let cart = [];

// Afficher les produits
function displayProducts() {
    const productsGrid = document.getElementById('productsGrid');
    productsGrid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">${product.emoji}</div>
            <div class="product-info">
                <h3>${product.name}</h3>
                <p class="description">${product.description}</p>
                <p class="price">${product.price.toFixed(0)} FCFA</p>
                <button class="btn-add" onclick="addToCart(${product.id})">Ajouter au panier</button>
            </div>
        </div>
    `).join('');
}

// Ajouter au panier
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    updateCart();
    showToast(`${product.name} ajouté au panier!`);
}

// Retirer du panier
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
}

// Modifier la quantité
function changeQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            updateCart();
        }
    }
}

// Mettre à jour le panier
function updateCart() {
    const cartItems = document.getElementById('cartItems');
    const totalPrice = document.getElementById('totalPrice');

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Votre panier est vide</p>';
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.emoji} ${item.name}</div>
                    <div class="cart-item-price">${item.price.toFixed(0)} FCFA</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
        `).join('');
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalPrice.textContent = total.toFixed(0) + ' FCFA';
}

// Afficher le toast
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('show');
    }, 100);

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => {
            document.body.removeChild(toast);
        }, 300);
    }, 2000);
}

// Gérer le formulaire de commande
document.getElementById('orderForm').addEventListener('submit', function(e) {
    e.preventDefault();

    if (cart.length === 0) {
        alert('Votre panier est vide!');
        return;
    }

    const name = document.getElementById('name').value;
    const phone = document.getElementById('phone').value;
    const address = document.getElementById('address').value;

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    let message = `*Nouvelle commande NabyJus*%0A%0A`;
    message += `*Client:* ${name}%0A`;
    message += `*Téléphone:* ${phone}%0A`;
    message += `*Adresse:* ${address}%0A%0A`;
    message += `*Articles:*%0A`;

    cart.forEach(item => {
        message += `- ${item.name} x${item.quantity} = ${(item.price * item.quantity).toFixed(0)} FCFA%0A`;
    });

    message += `%0A*Total:* ${total.toFixed(0)} FCFA`;

    // Ouvrir WhatsApp avec le message
    window.open(`https://wa.me/221784257842?text=${message}`, '_blank');

    // Réinitialiser le panier
    cart = [];
    updateCart();
    document.getElementById('orderForm').reset();

    showToast('Commande envoyée avec succès!');
});

// Initialiser la page
document.addEventListener('DOMContentLoaded', function() {
    displayProducts();
});

