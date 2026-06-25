const mongoose = require('mongoose');

const PlanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a plan name']
  },
  type: {
    type: String,
    enum: ['credits', 'subscription'],
    required: true
  },
  credits: {
    type: Number,
    default: null // null for subscriptions
  },
  price: {
    type: String,
    required: [true, 'Please add a display price (e.g. $10.00)']
  },
  amountCents: {
    type: Number,
    required: [true, 'Please add amount in cents for Stripe']
  },
  discountCents: {
    type: Number,
    default: 0
  },
  iconType: {
    type: String,
    default: 'Star',
    enum: ['Star', 'Zap', 'CreditCard', 'Activity']
  },
  features: [{
    type: String
  }],
  popular: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Plan', PlanSchema);
