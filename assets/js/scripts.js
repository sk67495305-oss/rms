// Shared app data and persistence (localStorage)
// Default sample orders (used only if nothing in localStorage)
const DEFAULT_ORDERS = [
    {
        id: 1001,
        customer: "Aditya Thakre",
        items: [
            { name: "Kadai Paneer", price: 280, quantity: 1 },
            { name: "Gulab Jamun", price: 150, quantity: 1 }
        ],
        total: 480,
        status: "pending",
        time: "12:30 PM"
    },
    {
        id: 1002,
        customer: "Sandeep Kumar",
        items: [
            { name: "Butter Paneer Masala", price: 280, quantity: 1 },
            { name: "Vegetable Biryani", price: 220, quantity: 1 },
            { name: "Lassi", price: 120, quantity: 1 }
        ],
        total: 620,
        status: "preparing",
        time: "12:45 PM"
    }
];

// Dish data (could be persisted similarly later)
// Dish data will be loaded from a single JSON file (assets/data/dishes.json)
// It will be populated into the `dishData` object so other modules/pages can use it.
let dishData = {};

async function loadDishes() {
    try {
        const res = await fetch('assets/data/dishes.json');
        if (!res.ok) throw new Error('Failed to fetch dishes.json: ' + res.status);
        const arr = await res.json();
        arr.forEach(d => { dishData[d.id] = d; });
        // notify listeners that dishes are loaded
        document.dispatchEvent(new CustomEvent('spicecraft:dishesLoaded', { detail: { count: arr.length } }));
    } catch (e) {
        console.error('Failed to load dishes.json', e);
    }
}

// Start loading dishes immediately; builder page will render after fetch completes.
loadDishes();
const STORAGE_KEY = 'spicecraft_orders_v1';

function loadOrdersFromStorage() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return DEFAULT_ORDERS.slice();
        return JSON.parse(raw);
    } catch (e) {
        console.error('Failed to load orders from storage', e);
        return DEFAULT_ORDERS.slice();
    }
}

function saveOrdersToStorage(orders) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
        // notify listeners
        document.dispatchEvent(new CustomEvent('spicecraft:ordersUpdated', { detail: { count: orders.length } }));
    } catch (e) {
        console.error('Failed to save orders to storage', e);
    }
}

let sampleOrders = loadOrdersFromStorage();

// Minimal DOM helpers for split pages
function selectAll(sel) { return Array.from(document.querySelectorAll(sel)); }
function select(sel) { return document.querySelector(sel); }

// Bind basic navigation links when present
selectAll('.nav a').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const href = this.getAttribute('href');
        window.location.href = href;
    });
});

// Notification helper
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    if (!notification) return;
    const notificationText = document.getElementById('notification-text');
    notificationText.textContent = message;
    if (type === 'error') {
        notification.style.background = 'var(--accent)';
        notification.querySelector('i').className = 'fas fa-exclamation-circle';
    } else {
        notification.style.background = 'var(--success)';
        notification.querySelector('i').className = 'fas fa-check-circle';
    }
    notification.classList.add('show');
    setTimeout(() => { notification.classList.remove('show'); }, 3000);
}

// Orders API
function getOrders() { return sampleOrders.slice(); }

function addOrder(order) {
    sampleOrders.unshift(order);
    saveOrdersToStorage(sampleOrders);
}

function updateOrder(orderId, updates) {
    const idx = sampleOrders.findIndex(o => o.id === orderId);
    if (idx === -1) return false;
    sampleOrders[idx] = Object.assign({}, sampleOrders[idx], updates);
    saveOrdersToStorage(sampleOrders);
    return true;
}

function removeOrder(orderId) {
    const idx = sampleOrders.findIndex(o => o.id === orderId);
    if (idx === -1) return false;
    sampleOrders.splice(idx, 1);
    saveOrdersToStorage(sampleOrders);
    return true;
}

function clearOrders() { sampleOrders = []; saveOrdersToStorage(sampleOrders); }

// Expose API
window.spicecraft = {
    getOrders,
    addOrder,
    updateOrder,
    removeOrder,
    clearOrders,
    dishData,
    showNotification
};

