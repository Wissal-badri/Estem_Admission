/**
 * @file config/db.js
 * @description MongoDB database connection configuration.
 *
 * Establishes and manages the connection to MongoDB using Mongoose.
 * Called once at application startup in server.js.
 *
 * Connection options are set to avoid deprecation warnings and
 * ensure stable, performant connections in both dev and production.
 */

const mongoose = require('mongoose');
const logger = require('../utils/logger');
const { MongoMemoryServer } = require('mongodb-memory-server');

const seedAdmin = async () => {
  try {
    const User = require('../models/User');
    const adminEmail = 'admin@estem.ma';
    const adminExists = await User.findOne({ email: adminEmail });
    if (!adminExists) {
      await User.create({
        firstName: 'Admin',
        lastName: 'ESTEM',
        email: adminEmail,
        password: 'password123',
        role: 'admin',
        phone: '+212600000000',
        isActive: true,
        isEmailVerified: true
      });
      logger.info('👤 Default admin user seeded (admin@estem.ma / password123)');
    }
  } catch (error) {
    logger.error(`❌ Admin seeding failed: ${error.message}`);
  }
};

const seedCommercial = async () => {
  try {
    const User = require('../models/User');
    const commercialEmail = 'commercial@estem.ma';
    const commercialExists = await User.findOne({ email: commercialEmail });
    if (!commercialExists) {
      await User.create({
        firstName: 'Salma',
        lastName: 'Commerciale',
        email: commercialEmail,
        password: 'password123',
        role: 'commercial',
        phone: '+212611223344',
        isActive: true,
        isEmailVerified: true
      });
      logger.info('💼 Default commercial user seeded (commercial@estem.ma / password123)');
    }
  } catch (error) {
    logger.error(`❌ Commercial seeding failed: ${error.message}`);
  }
};

const seedMockData = async () => {
  try {
    const User = require('../models/User');
    const Prospect = require('../models/Prospect');
    const Application = require('../models/Application');
    const bcrypt = require('bcryptjs');

    const count = await Prospect.countDocuments();
    if (count > 0) return; // Already seeded

    logger.info('🌱 Seeding mock data for dashboard testing...');

    const firstNames = ['Ahmed', 'Sara', 'Omar', 'Fatima', 'Youssef', 'Nadia', 'Karim', 'Aya', 'Mehdi', 'Salma', 'Amine', 'Kenza'];
    const lastNames = ['Benali', 'Tazi', 'El Fassi', 'Bennis', 'Mansouri', 'Alaoui', 'Idrissi', 'Chraibi', 'Filali', 'Bennani'];
    const programs = ['BBA en Management', 'Licence en Informatique', 'Ingénierie Financière', 'Marketing Digital', 'MBA', 'Master en Data Science'];
    const cities = ['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir'];
    const statuses = ['new', 'contacted', 'in_progress', 'converted', 'lost'];
    const appStatuses = ['pending', 'in_review', 'validated', 'rejected', 'incomplete'];

    const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const randomPhone = () => `06${Math.floor(10000000 + Math.random() * 90000000)}`;

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('12345678', salt);

    for (let i = 0; i < 30; i++) {
      const firstName = randomItem(firstNames);
      const lastName = randomItem(lastNames);
      const email = `${firstName.toLowerCase().replace(/\s/g, '')}.${lastName.toLowerCase().replace(/\s/g, '')}${Math.floor(Math.random() * 1000)}@test.com`;

      const user = await User.create({
        firstName,
        lastName,
        email,
        password: passwordHash,
        phone: randomPhone(),
        role: 'prospect',
        isEmailVerified: true
      });

      const prospect = await Prospect.create({
        user: user._id,
        dateOfBirth: new Date(1998 + Math.floor(Math.random() * 7), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28)),
        gender: Math.random() > 0.5 ? 'male' : 'female',
        nationality: 'Marocaine',
        address: {
          street: `${Math.floor(Math.random() * 100)} Rue de Test`,
          city: randomItem(cities),
          zipCode: `2000${Math.floor(Math.random() * 9)}`,
          country: 'Maroc'
        },
        currentDiploma: Math.random() > 0.5 ? 'Baccalauréat' : 'Licence',
        desiredProgram: randomItem(programs),
        status: randomItem(statuses),
        notes: ''
      });

      if (Math.random() > 0.3) {
        await Application.create({
          applicant: user._id,
          prospect: prospect._id,
          referenceNumber: `APP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
          desiredProgram: prospect.desiredProgram,
          academicYear: '2026-2027',
          status: randomItem(appStatuses),
          history: [{ status: 'pending', note: 'Soumission initiale' }]
        });
      }
    }
    logger.info('✅ Mock Data Inserted Successfully!');
  } catch (err) {
    logger.error(`❌ Mock data seeding failed: ${err.message}`);
  }
};

/**
 * Connect to MongoDB using the MONGO_URI environment variable.
 * Automatically falls back to an in-memory MongoDB if the local service is not running.
 */
const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI;
    
    try {
      // Attempt standard connection first
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 2000, // Short timeout to quickly fail over
      });
      logger.info(`✅ MongoDB Connected: ${conn.connection.host} (DB: ${conn.connection.name})`);
      await seedAdmin();
      await seedCommercial();
      await seedMockData();
      return;
    } catch (localError) {
      logger.warn(`⚠️ Local MongoDB non détecté ou éteint sur ${uri}. Lancement de la base de données de secours en mémoire...`);
      
      // Fallback to in-memory database
      const mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      
      const conn = await mongoose.connect(memoryUri, {
        serverSelectionTimeoutMS: 5000,
      });
      logger.info(`✅ In-Memory MongoDB Connected: ${memoryUri}`);
      await seedAdmin();
      await seedCommercial();
      await seedMockData();
    }
  } catch (error) {
    logger.error(`❌ MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

// Listen to Mongoose connection events for observability
mongoose.connection.on('disconnected', () => {
  logger.warn('⚠️  MongoDB disconnected. Attempting to reconnect...');
});

mongoose.connection.on('reconnected', () => {
  logger.info('✅ MongoDB reconnected successfully.');
});

module.exports = connectDB;
