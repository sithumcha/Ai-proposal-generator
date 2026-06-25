const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');

const fixAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    const email = 'admin@proposeai.com';
    const password = 'adminpassword123';
    
    let adminUser = await User.findOne({ email });
    if (adminUser) {
      // Just update the password directly without manual hashing
      // The pre-save hook will hash it
      adminUser.password = password;
      await adminUser.save();
      console.log('Admin user password fixed.');
    } else {
      adminUser = new User({
        name: 'Admin User',
        email: email,
        password: password,
        role: 'admin',
        isPro: true,
        credits: 9999
      });
      await adminUser.save();
      console.log('Admin user created successfully.');
    }
    
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

fixAdmin();
