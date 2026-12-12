const express = require('express');
const { db, toJSON, FieldValue } = require('./firebase');

const router = express.Router();
const orders = db.collection('orders');

// Keep in step with FREE_DELIVERY_MIN / DELIVERY_FEE in src/api.js.
const FREE_DELIVERY_MIN = 4000; // yen
const DELIVERY_FEE = 200; // yen

// Place an order. From the cart (source 'cart', the default) the cart is emptied afterwards;
// a Buy now order (source 'buyNow') is for one item only and leaves the cart untouched.
router.post('/', async (req, res) => {
  try {
    const { userId, customer = {}, fulfillment, store, items, source = 'cart' } = req.body;
    const fromCart = source !== 'buyNow';

    if (!userId) return res.status(401).json({ message: 'Please sign in to place an order' });
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Your cart is empty' });
    }
    if (!customer.name || !customer.phone) {
      return res.status(400).json({ message: 'Name and phone number are required' });
    }
    if (fulfillment === 'delivery' && !customer.address) {
      return res.status(400).json({ message: 'A delivery address is required' });
    }
    if (fulfillment === 'pickup' && !store) {
      return res.status(400).json({ message: 'Choose a store for pickup' });
    }

    const lines = items.map((i) => ({
      productId: String(i.productId),
      name: String(i.name),
      price: Number(i.price),
      quantity: Math.max(1, parseInt(i.quantity, 10) || 1),
      size: i.size || null,
      image: i.image || null,
    }));
    const subtotal = lines.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const deliveryFee = fulfillment === 'delivery' && subtotal < FREE_DELIVERY_MIN ? DELIVERY_FEE : 0;

    const ref = await orders.add({
      userId,
      customer: { name: customer.name, phone: customer.phone, address: customer.address || null, notes: customer.notes || null },
      fulfillment: fulfillment === 'delivery' ? 'delivery' : 'pickup',
      store: fulfillment === 'pickup' ? store : null,
      payment: 'cash',
      items: lines,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      status: 'placed',
      source: fromCart ? 'cart' : 'buyNow',
      createdAt: FieldValue.serverTimestamp(),
    });

    // Empty the user's cart now that it has become an order (not for Buy now).
    if (fromCart) {
      const cart = await db.collection('cartItems').where('userId', '==', userId).get();
      const writer = db.bulkWriter();
      cart.docs.forEach((doc) => writer.delete(doc.ref));
      await writer.close();
    }

    res.status(201).json({ message: 'Order placed', order: toJSON(await ref.get()) });
  } catch (error) {
    console.error('Error placing order:', error);
    res.status(500).json({ message: 'Error placing order', error: error.message });
  }
});

module.exports = router;
