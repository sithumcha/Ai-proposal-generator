require('dotenv').config();
const mongoose = require('mongoose');
const Plan = require('./models/Plan');

const seedPlans = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');

    // Clear existing
    await Plan.deleteMany();

    const plans = [
      {
        name: 'Starter Bundle',
        type: 'credits',
        credits: 50,
        price: '$5.00',
        amountCents: 500,
        iconType: 'Star',
        features: ['50 AI Generations', 'Upwork & Fiverr Proposals', 'Tailored Resume Points', 'Export to PDF/Word', 'Never expires'],
        popular: false,
        isActive: true
      },
      {
        name: 'Monthly Pro',
        type: 'subscription',
        credits: null,
        price: '$10.00',
        amountCents: 1000,
        iconType: 'Zap',
        features: ['Unlimited AI Generations', 'Pro Badge on Profile', 'Upwork & Fiverr Proposals', 'Tailored Resume Points', 'Export to PDF/Word', 'Priority Support'],
        popular: true,
        isActive: true
      }
    ];

    await Plan.insertMany(plans);
    console.log('Plans seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding plans:', error);
    process.exit(1);
  }
};

seedPlans();
