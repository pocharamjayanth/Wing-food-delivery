const express = require('express');
const router = express.Router();
const Restaurant = require('../models/Restaurant');

// GET /api/restaurants - list all (supports ?search= and ?vegOnly=true)
router.get('/', async (req, res) => {
  try {
    const { search, vegOnly } = req.query;
    const filter = {};

    if (vegOnly === 'true') {
      filter.isPureVeg = true;
    }

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { cuisines: { $regex: search, $options: 'i' } },
        { 'menu.name': { $regex: search, $options: 'i' } },
      ];
    }

    const restaurants = await Restaurant.find(filter).sort({ rating: -1 });
    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch restaurants', error: err.message });
  }
});

// GET /api/restaurants/:slug - get one restaurant with its full menu
router.get('/:slug', async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ slug: req.params.slug });
    if (!restaurant) {
      return res.status(404).json({ message: 'Restaurant not found' });
    }
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch restaurant', error: err.message });
  }
});

module.exports = router;