const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();
const User = require('./models/User');

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    
    const email = 'admin@proposeai.com';
    const password = 'adminpassword123';
    
    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      await User.findByIdAndDelete(existingUser._id);
    }
    
    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const adminUser = new User({
      name: 'Admin User',
      email: email,
      password: hashedPassword,
      role: 'admin',
      isPro: true,
      credits: 9999
    });
    
    await adminUser.save();
    console.log('Admin user created successfully:');
    console.log(`Email: ${email}`);
    console.log(`Password: ${password}`);
    
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

createAdmin();
