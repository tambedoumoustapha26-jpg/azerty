const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Données en mémoire (dans un vrai projet, utiliser une base de données)
let orders = [];
let products = [
    { id: 1, name: "Jus d'Orange", price: 1500, emoji: "🍊", description: "Orange fraîche pressée" },
    { id: 2, name: "Jus de Mangue", price: 1500, emoji: "🥭", description: "Mangue mûre et juteuse" },
    { id: 3, name: "Jus d'Ananas", price: 1500, emoji: "🍍", description: "Ananas tropical frais" },
    { id: 4, name: "Jus de Fraise", price: 2500, emoji: "🍓", description: "Fraises naturelles" },
    { id: 5, name: "Jus de Citron", price: 1500, emoji: "🍋", description: "Citron pressé rafraîchissant" },
    { id: 6, name: "Jus Mixte", price: 2000, emoji: "🧃", description: "Mélange de fruits exotiques" },
    { id: 7, name: "Smoothie Banane", price: 1500, emoji: "🍌", description: "Banane onctueuse" },
    { id: 8, name: "Jus de Pomme", price: 2000, emoji: "🍎", description: "Pommes croquantes" }
];

const WHATSAPP_NUMBER = '221784257842';

// ============ ROUTES API ============

// Obtenir tous les produits
app.get('/api/products', (req, res) => {
    res.json(products);
});

// Obtenir un produit par ID
app.get('/api/products/:id', (req, res) => {
    const product = products.find(p => p.id === parseInt(req.params.id));
    if (!product) {
        return res.status(404).json({ error: 'Produit non trouvé' });
    }
    res.json(product);
});

// Obtenir toutes les commandes
app.get('/api/orders', (req, res) => {
    res.json(orders);
});

// Obtenir une commande par ID
app.get('/api/orders/:id', (req, res) => {
    const order = orders.find(o => o.id === parseInt(req.params.id));
    if (!order) {
        return res.status(404).json({ error: 'Commande non trouvée' });
    }
    res.json(order);
});

// Créer une nouvelle commande
app.post('/api/orders', async (req, res) => {
    try {
        const { customer, items } = req.body;

        // Validation
        if (!customer || !customer.name || !customer.phone || !customer.address) {
            return res.status(400).json({ error: 'Informations client incomplètes' });
        }

        if (!items || items.length === 0) {
            return res.status(400).json({ error: 'Le panier est vide' });
        }

        // Calculer le total
        const total = items.reduce((sum, item) => {
            const product = products.find(p => p.id === item.productId);
            return sum + (product ? product.price * item.quantity : 0);
        }, 0);

        // Créer la commande
        const order = {
            id: orders.length + 1,
            customer,
            items: items.map(item => ({
                ...item,
                product: products.find(p => p.id === item.productId)
            })),
            total,
            status: 'pending',
            createdAt: new Date().toISOString()
        };

        orders.push(order);

        // Envoyer via WhatsApp
        await sendWhatsAppMessage(order);

        res.status(201).json({
            success: true,
            message: 'Commande créée avec succès',
            order
        });

    } catch (error) {
        console.error('Erreur:', error);
        res.status(500).json({ error: 'Erreur serveur' });
    }
});

// Mettre à jour le statut d'une commande
app.patch('/api/orders/:id', (req, res) => {
    const order = orders.find(o => o.id === parseInt(req.params.id));
    if (!order) {
        return res.status(404).json({ error: 'Commande non trouvée' });
    }

    const { status } = req.body;
    if (status) {
        order.status = status;
    }

    res.json(order);
});

// Supprimer une commande
app.delete('/api/orders/:id', (req, res) => {
    const index = orders.findIndex(o => o.id === parseInt(req.params.id));
    if (index === -1) {
        return res.status(404).json({ error: 'Commande non trouvée' });
    }

    orders.splice(index, 1);
    res.json({ success: true, message: 'Commande supprimée' });
});

// ============ FONCTIONS UTILITAIRES ============

async function sendWhatsAppMessage(order) {
    try {
        let message = `*Nouvelle commande NabyJus #${order.id}*%0A%0A`;
        message += `*Client:* ${order.customer.name}%0A`;
        message += `*Téléphone:* ${order.customer.phone}%0A`;
        message += `*Adresse:* ${order.customer.address}%0A%0A`;
        message += `*Articles:*%0A`;

        order.items.forEach(item => {
            const itemTotal = item.product.price * item.quantity;
            message += `- ${item.product.emoji} ${item.product.name} x${item.quantity} = ${itemTotal.toFixed(0)}FCFA%0A`;
        });

        message += `%0A*Total:* ${order.total.toFixed(0)}FCFA`;

        // Utiliser l'API WhatsApp
        const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
        console.log('Message WhatsApp:', url);
        
        return { success: true, url };
    } catch (error) {
        console.error('Erreur WhatsApp:', error);
        return { success: false, error: error.message };
    }
}

// ============ DÉMARRER LE SERVEUR ============
app.listen(PORT, () => {
    console.log(`🚀 Serveur API NabyJus démarré sur http://localhost:${PORT}`);
    console.log(`📋 Endpoints disponibles:`);
    console.log(`   GET  /api/products       - Liste des produits`);
    console.log(`   GET  /api/orders         - Liste des commandes`);
    console.log(`   POST /api/orders         - Créer une commande`);
});

