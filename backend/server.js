const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
require('dotenv').config();

const { db, toJSON } = require('./firebase');
const cartRoutes = require('./cartRoutes');
const orderRoutes = require('./orderRoutes');

const app = express();
const users = db.collection('users');
const products = db.collection('products');

// Middleware
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Register Route
app.post('/register', async (req, res) => {
  const { name, email, password, passwordConfirm } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }
  if (password !== passwordConfirm) {
    return res.status(400).json({ message: 'Passwords do not match' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const normalizedEmail = email.trim().toLowerCase();

    // Firestore has no unique indexes, so check-and-create inside a transaction.
    const created = await db.runTransaction(async (tx) => {
      const existing = await tx.get(users.where('email', '==', normalizedEmail).limit(1));
      if (!existing.empty) return false;
      tx.create(users.doc(), { name, email: normalizedEmail, password: hashedPassword });
      return true;
    });

    if (!created) {
      return res.status(400).json({ message: 'Email is already registered. Please log in.' });
    }
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Login Route
app.post('/api/users/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const snapshot = await users.where('email', '==', String(email || '').trim().toLowerCase()).limit(1).get();
    if (snapshot.empty) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userDoc = snapshot.docs[0];
    const user = userDoc.data();

    const isMatch = await bcrypt.compare(password || '', user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: userDoc.id, name: user.name }, process.env.JWT_SECRET, { expiresIn: '1h' });

    res.status(200).json({
      message: `Welcome back, ${user.name}!`,
      token,
      name: user.name,
      userId: userDoc.id,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// Fetch all products
app.get('/api/products', async (req, res) => {
  try {
    const snapshot = await products.get();
    res.status(200).json(snapshot.docs.map(toJSON));
  } catch (err) {
    res.status(500).json({ message: 'Error fetching products', error: err.message });
  }
});

// Fetch single product by ID
app.get('/api/product/:id', async (req, res) => {
  try {
    const doc = await products.doc(req.params.id).get();
    if (!doc.exists) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json(toJSON(doc));
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// Cart routes: /api/cart, /api/cart/add, /api/cart/:userId, ...
app.use('/api/cart', cartRoutes);

// Orders: POST /api/orders
app.use('/api/orders', orderRoutes);

// Start the Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT} (Firestore)`));
