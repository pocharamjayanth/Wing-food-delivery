const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');

// POST /api/orders - Create and save a new order
router.post('/', async (req, res) => {
  try {
    const {
      restaurantId,
      items,
      deliveryAddress = '12th Main, Indiranagar, Bengaluru',
      phone = '9876543210',
      instructions = '',
      paymentMethod = 'upi',
      customerName = 'Wing Customer',
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }

    // Use first existing user or create a temporary demo user so userId is valid
    let user = await User.findOne({});
    if (!user) {
      user = await User.create({
        name: customerName,
        email: 'demo@wing.local',
        password: 'demo-password-123',
      });
    }

    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const tax = Math.round(subtotal * 0.05); // 5% GST
    const deliveryFee = restaurant.deliveryFee || 0;
    const total = subtotal + tax + deliveryFee;
    const orderNumber = `WING-${Date.now().toString().slice(-6)}`;

    const order = await Order.create({
      orderNumber,
      userId: user._id,
      customerName,
      restaurantId: restaurant._id,
      restaurantName: restaurant.name,
      items: items.map(({ dishId, name, price, qty }) => ({ dishId, name, price, qty })),
      subtotal,
      tax,
      deliveryFee,
      total,
      deliveryAddress,
      phone,
      instructions,
      paymentMethod,
      status: 'Placed',
    });

    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ message: 'Failed to place order', error: err.message });
  }
});

// GET /api/orders - List all orders (newest first)
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find({}).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders', error: err.message });
  }
});

module.exports = router;