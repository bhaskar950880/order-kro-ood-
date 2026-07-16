import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Paths
const DATA_DIR = path.join(__dirname, 'data');
const RESTAURANTS_FILE = path.join(DATA_DIR, 'restaurants.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Ensure data files exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

if (!fs.existsSync(ORDERS_FILE)) {
  fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2));
}

// Helpers to read/write JSON files
const readJSON = (filePath) => {
  try {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error(`Error reading ${filePath}:`, err);
    return [];
  }
};

const writeJSON = (filePath, data) => {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error(`Error writing ${filePath}:`, err);
  }
};

// --- AUTHENTICATION ENDPOINTS ---

// 1. User Sign Up
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const users = readJSON(USERS_FILE);
  const userExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
  
  if (userExists) {
    return res.status(400).json({ error: 'User with this email already exists' });
  }

  const newUser = {
    id: "usr_" + Math.floor(100000 + Math.random() * 900000),
    name,
    email,
    password, // Stored directly for simplified mock database
    walletBalance: 1000, // Sign up bonus
    walletTransactions: [
      {
        id: "tx_" + Math.random().toString(36).substr(2, 9),
        amount: 1000,
        type: 'CREDIT',
        description: 'Welcome Sign-up Bonus',
        date: new Date().toISOString()
      }
    ]
  };

  users.push(newUser);
  writeJSON(USERS_FILE, users);

  // Return user without password
  const { password: _, ...userWithoutPassword } = newUser;
  res.status(201).json(userWithoutPassword);
});

// 2. User Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const users = readJSON(USERS_FILE);
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const { password: _, ...userWithoutPassword } = user;
  res.json(userWithoutPassword);
});


// --- RESTAURANTS ENDPOINTS ---

app.get('/api/restaurants', (req, res) => {
  const restaurants = readJSON(RESTAURANTS_FILE);
  res.json(restaurants);
});

app.get('/api/restaurants/:id', (req, res) => {
  const restaurants = readJSON(RESTAURANTS_FILE);
  const restaurant = restaurants.find(r => r.id === parseInt(req.params.id));
  if (restaurant) {
    res.json(restaurant);
  } else {
    res.status(404).json({ error: 'Restaurant not found' });
  }
});


// --- ORDERS ENDPOINTS ---

// Get orders list (optionally filtered by userId)
app.get('/api/orders', (req, res) => {
  const { userId } = req.query;
  const orders = readJSON(ORDERS_FILE);
  if (userId) {
    const filteredOrders = orders.filter(o => o.userId === userId);
    res.json(filteredOrders);
  } else {
    res.json(orders);
  }
});

// Create order
app.post('/api/orders', (req, res) => {
  const { restaurantId, restaurantName, items, totalAmount, promoApplied, discount, userId } = req.body;
  
  if (!restaurantId || !items || !items.length || !userId) {
    return res.status(400).json({ error: 'Invalid order request. Items, restaurant, and userId are required.' });
  }

  const orders = readJSON(ORDERS_FILE);
  const newOrder = {
    id: "ORD" + Math.floor(100000 + Math.random() * 900000),
    restaurantId,
    restaurantName,
    items,
    totalAmount,
    promoApplied: promoApplied || null,
    discount: discount || 0,
    userId,
    status: 'PENDING_PAYMENT',
    createdAt: new Date().toISOString(),
    deliveryTimeline: {
      placed: null,
      preparing: null,
      outForDelivery: null,
      delivered: null
    }
  };

  orders.push(newOrder);
  writeJSON(ORDERS_FILE, orders);
  
  res.status(201).json(newOrder);
});

// Fetch single order
app.get('/api/orders/:id', (req, res) => {
  const orders = readJSON(ORDERS_FILE);
  const order = orders.find(o => o.id === req.params.id);
  if (order) {
    res.json(order);
  } else {
    res.status(404).json({ error: 'Order not found' });
  }
});

// Cancel order
app.post('/api/orders/:id/cancel', (req, res) => {
  const orderId = req.params.id;
  const orders = readJSON(ORDERS_FILE);
  const orderIdx = orders.findIndex(o => o.id === orderId);

  if (orderIdx === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }

  const order = orders[orderIdx];

  if (order.status === 'DELIVERED') {
    return res.status(400).json({ error: 'Delivered orders cannot be cancelled.' });
  }
  if (order.status === 'CANCELLED') {
    return res.status(400).json({ error: 'Order is already cancelled.' });
  }

  const oldStatus = order.status;
  order.status = 'CANCELLED';
  if (!order.deliveryTimeline) {
    order.deliveryTimeline = {};
  }
  order.deliveryTimeline.cancelled = new Date().toISOString();

  // If order was already paid, refund to wallet
  if (oldStatus !== 'PENDING_PAYMENT') {
    const users = readJSON(USERS_FILE);
    const userIdx = users.findIndex(u => u.id === order.userId);
    
    if (userIdx !== -1) {
      users[userIdx].walletBalance += order.totalAmount;
      if (!users[userIdx].walletTransactions) {
        users[userIdx].walletTransactions = [];
      }
      users[userIdx].walletTransactions.push({
        id: "tx_" + Math.random().toString(36).substr(2, 9),
        amount: order.totalAmount,
        type: "CREDIT",
        description: `Refund for Cancelled Order #${order.id}`,
        date: new Date().toISOString()
      });
      writeJSON(USERS_FILE, users);
    }
  }

  orders[orderIdx] = order;
  writeJSON(ORDERS_FILE, orders);

  res.json({ success: true, order });
});


// --- WALLET & TRANSACTION ENDPOINTS ---

// Fetch wallet balance and transaction details for a user
app.get('/api/wallet', (req, res) => {
  const { userId } = req.query;
  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  const users = readJSON(USERS_FILE);
  const user = users.find(u => u.id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    balance: user.walletBalance,
    transactions: user.walletTransactions || []
  });
});

// Add money to user wallet
app.post('/api/wallet/add', (req, res) => {
  const { userId, amount } = req.body;
  if (!userId || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Invalid load request. userId and amount are required.' });
  }

  const users = readJSON(USERS_FILE);
  const userIdx = users.findIndex(u => u.id === userId);

  if (userIdx === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  users[userIdx].walletBalance += parseFloat(amount);
  if (!users[userIdx].walletTransactions) {
    users[userIdx].walletTransactions = [];
  }

  users[userIdx].walletTransactions.push({
    id: "tx_" + Math.random().toString(36).substr(2, 9),
    amount: parseFloat(amount),
    type: "CREDIT",
    description: "Added money to wallet via UPI",
    date: new Date().toISOString()
  });

  writeJSON(USERS_FILE, users);

  res.json({
    balance: users[userIdx].walletBalance,
    transactions: users[userIdx].walletTransactions
  });
});


// --- TRANSACTION / PAYMENT ENDPOINT ---

app.post('/api/pay', (req, res) => {
  const { orderId, paymentMethod, userId } = req.body;
  
  if (!orderId || !paymentMethod || !userId) {
    return res.status(400).json({ error: 'Missing payment details.' });
  }

  const orders = readJSON(ORDERS_FILE);
  const orderIndex = orders.findIndex(o => o.id === orderId);
  
  if (orderIndex === -1) {
    return res.status(404).json({ error: 'Order not found' });
  }
  
  const order = orders[orderIndex];
  if (order.status !== 'PENDING_PAYMENT') {
    return res.status(400).json({ error: 'Order already paid or processed' });
  }

  const users = readJSON(USERS_FILE);
  const userIdx = users.findIndex(u => u.id === userId);

  if (userIdx === -1) {
    return res.status(404).json({ error: 'User not found' });
  }

  const user = users[userIdx];
  const finalAmount = order.totalAmount;

  if (paymentMethod === 'WALLET') {
    if (user.walletBalance < finalAmount) {
      return res.status(400).json({ error: 'Insufficient wallet balance' });
    }
    users[userIdx].walletBalance -= finalAmount;
    users[userIdx].walletTransactions.push({
      id: "tx_" + Math.random().toString(36).substr(2, 9),
      amount: finalAmount,
      type: "DEBIT",
      description: `Ordered food from ${order.restaurantName}`,
      date: new Date().toISOString()
    });
  } else {
    // UPI / Simulated PhonePe direct payment
    if (!users[userIdx].walletTransactions) {
      users[userIdx].walletTransactions = [];
    }
    users[userIdx].walletTransactions.push({
      id: "tx_" + Math.random().toString(36).substr(2, 9),
      amount: finalAmount,
      type: "DEBIT",
      description: `Ordered food from ${order.restaurantName} via PhonePe UPI`,
      date: new Date().toISOString()
    });
  }

  writeJSON(USERS_FILE, users);

  // Update order status
  order.status = 'PLACED';
  order.deliveryTimeline.placed = new Date().toISOString();
  
  // Save order
  orders[orderIndex] = order;
  writeJSON(ORDERS_FILE, orders);

  // Background Simulation: Placed -> Preparing (8s) -> Out For Delivery (20s) -> Delivered (35s)
  simulateDelivery(orderId);

  res.json({ success: true, order, walletBalance: users[userIdx].walletBalance });
});

// Simulate Order Timeline updates
function simulateDelivery(orderId) {
  const updateStatus = (status, timelineKey, delay) => {
    setTimeout(() => {
      const orders = readJSON(ORDERS_FILE);
      const orderIndex = orders.findIndex(o => o.id === orderId);
      if (orderIndex !== -1) {
        const order = orders[orderIndex];
        order.status = status;
        order.deliveryTimeline[timelineKey] = new Date().toISOString();
        
        if (status === 'OUT_FOR_DELIVERY') {
          order.deliveryPartner = {
            name: "Ramesh Kumar",
            phone: "+91 9876543210",
            vehicle: "Electric Scooter (DL 3S AB 1234)",
            rating: 4.8
          };
        }
        
        orders[orderIndex] = order;
        writeJSON(ORDERS_FILE, orders);
        console.log(`Order ${orderId} updated to ${status}`);
      }
    }, delay);
  };

  updateStatus('PREPARING', 'preparing', 8000);
  updateStatus('OUT_FOR_DELIVERY', 'outForDelivery', 20000);
  updateStatus('DELIVERED', 'delivered', 35000);
}

app.listen(PORT, () => {
  console.log(`Order Kro API Server running on http://localhost:${PORT}`);
});
