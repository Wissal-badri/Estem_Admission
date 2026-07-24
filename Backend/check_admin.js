const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const run = async () => {
  try {
    try {
      await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 2000 });
      console.log('Connected to local DB');
    } catch {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      await mongoose.connect(mongoServer.getUri());
      console.log('Connected to In-Memory DB');
    }

    // 1. Admin
    const admin = await User.findOne({ email: 'admin@estem.ma' });
    if (!admin) {
      await User.create({
        firstName: 'Admin',
        lastName: 'ESTEM',
        email: 'admin@estem.ma',
        password: 'password123',
        role: 'admin',
        isActive: true
      });
      console.log('✅ Admin user created: admin@estem.ma / password123');
    } else {
      admin.password = 'password123';
      await admin.save();
      console.log('✅ Admin user password updated to password123');
    }

    // 2. Commercial
    const comm = await User.findOne({ email: 'commercial@estem.ma' });
    if (!comm) {
      await User.create({
        firstName: 'Salma',
        lastName: 'Commerciale',
        email: 'commercial@estem.ma',
        password: 'password123',
        role: 'commercial',
        isActive: true
      });
      console.log('✅ Commercial user created: commercial@estem.ma / password123');
    } else {
      comm.password = 'password123';
      await comm.save();
      console.log('✅ Commercial user password updated to password123');
    }

    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
};

run();
