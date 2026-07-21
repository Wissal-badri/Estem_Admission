const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(async () => {
    console.log('Connected to DB');
    const admin = await User.findOne({ email: 'admin@estem.ma' });
    if (!admin) {
      console.log('Admin user NOT FOUND. Creating one...');
      const newAdmin = await User.create({
        firstName: 'Admin',
        lastName: 'ESTEM',
        email: 'admin@estem.ma',
        password: 'password123',
        role: 'admin',
        isActive: true
      });
      console.log('Admin created:', newAdmin.email);
    } else {
      console.log('Admin user exists:', admin.email, 'Role:', admin.role);
      // Let's reset the password to '12345678' just in case
      admin.password = '12345678';
      await admin.save();
      console.log('Admin password reset to 12345678');
    }
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
