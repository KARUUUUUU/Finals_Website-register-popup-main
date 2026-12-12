const express = require('express');
const { db, toJSON, FieldValue } = require('./firebase');

const router = express.Router();
const cartItems = db.collection('cartItems');

// Add item to cart. userId is optional (the product page doesn't send one yet);
// adding the same product/size again for the same user bumps the quantity.
router.post('/add', async (req, res) => {
  try {
    const { productId, name, price, image, size = null, userId = null } = req.body;
    const quantity = req.body.quantity === undefined ? 1 : Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be a positive whole number' });
    }
    if (!productId) return res.status(400).json({ message: 'Product ID is required' });
    if (!name) return res.status(400).json({ message: 'Product name is required' });
    if (!price) return res.status(400).json({ message: 'Product price is required' });

    const existing = await cartItems
      .where('productId', '==', String(productId))
      .where('userId', '==', userId)
      .where('size', '==', size)
      .limit(1)
      .get();

    let ref;
    if (!existing.empty) {
      ref = existing.docs[0].ref;
      await ref.update({ quantity: FieldValue.increment(quantity), updatedAt: FieldValue.serverTimestamp() });
    } else {
      ref = await cartItems.add({
        productId: String(productId),
        userId,
        name,
        price: Number(price),
        image,
        size,
        quantity,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    }

    const cartItem = toJSON(await ref.get());
    res.status(200).json({ message: 'Item added to cart successfully', cartItem });
  } catch (error) {
    console.error('Error adding item to cart:', error);
    res.status(500).json({ message: 'Error adding item to cart', error: error.message });
  }
});

// Get all cart items
router.get('/', async (req, res) => {
  try {
    const snapshot = await cartItems.get();
    res.status(200).json(snapshot.docs.map(toJSON));
  } catch (error) {
    res.status(500).json({ message: 'Error fetching cart items', error: error.message });
  }
});

// Get a user's cart items
router.get('/:userId', async (req, res) => {
  try {
    const snapshot = await cartItems.where('userId', '==', req.params.userId).get();
    res.status(200).json(snapshot.docs.map(toJSON));
  } catch (error) {
    res.status(500).json({ message: 'Error fetching cart items', error: error.message });
  }
});

// Update cart item quantity
router.put('/update/:itemId', async (req, res) => {
  try {
    const quantity = Number(req.body.quantity);
    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({ message: 'Quantity must be a positive whole number' });
    }

    const ref = cartItems.doc(req.params.itemId);
    if (!(await ref.get()).exists) {
      return res.status(404).json({ message: 'Cart item not found' });
    }
    await ref.update({ quantity, updatedAt: FieldValue.serverTimestamp() });
    res.status(200).json(toJSON(await ref.get()));
  } catch (error) {
    res.status(500).json({ message: 'Error updating cart item', error: error.message });
  }
});

// Remove item from cart
router.delete('/remove/:itemId', async (req, res) => {
  try {
    await cartItems.doc(req.params.itemId).delete();
    res.status(200).json({ message: 'Item removed from cart' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing cart item', error: error.message });
  }
});

// Clear a user's cart
router.delete('/clear/:userId', async (req, res) => {
  try {
    const snapshot = await cartItems.where('userId', '==', req.params.userId).get();
    const writer = db.bulkWriter();
    snapshot.docs.forEach((doc) => writer.delete(doc.ref));
    await writer.close();
    res.status(200).json({ message: 'Cart cleared successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error clearing cart', error: error.message });
  }
});

module.exports = router;
