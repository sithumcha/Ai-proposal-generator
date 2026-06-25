require('dotenv').config({ path: 'c:/Users/User/Downloads/ai-proposal-generator/backend/.env' });
const mongoose = require('mongoose');
const Plan = require('./models/Plan.js');

const fixPlans = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const plans = await Plan.find();
    console.log('Found plans:', plans.length);
    
    for (const plan of plans) {
      if (plan.price) {
        const match = plan.price.match(/[\d.]+/);
        if (match) {
          const newCents = Math.round(parseFloat(match[0]) * 100);
          console.log(`Updating plan "${plan.name}" from ${plan.amountCents} cents to ${newCents} cents (based on price ${plan.price})`);
          plan.amountCents = newCents;
          await plan.save();
        }
      }
    }
    
    console.log('Done fixing plans.');
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
};
fixPlans();
