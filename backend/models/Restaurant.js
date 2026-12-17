const mongoose = require('mongoose');

const dishSchema = new mongoose.Schema(
  {
    dishId: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    category: {
      type: String,
      enum: ['Starters', 'Mains', 'Breads', 'Drinks'],
      required: true,
    },
    isVeg: { type: Boolean, default: true },
    badge: { type: String, default: '' },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    imageUrl: { type: String, default: '' },
  },
  { _id: false }
);

const restaurantSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    cuisines: [{ type: String }],
    subtitle: { type: String, default: '' },
    isPureVeg: { type: Boolean, default: false },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
    etaMin: { type: Number, required: true },
    etaMax: { type: Number, required: true },
    deliveryFee: { type: Number, default: 0 },
    address: { type: String, default: 'Indiranagar, Bengaluru' },
    highlightReview: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    menu: [dishSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Restaurant', restaurantSchema);