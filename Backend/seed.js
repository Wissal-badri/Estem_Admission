const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Prospect = require('./models/Prospect');
const Application = require('./models/Application');
const Document = require('./models/Document');

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected for Seeding');
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const firstNames = ['Ahmed', 'Sara', 'Omar', 'Fatima', 'Youssef', 'Nadia', 'Karim', 'Aya', 'Mehdi', 'Salma', 'Amine', 'Kenza'];
const lastNames = ['Benali', 'Tazi', 'El Fassi', 'Bennis', 'Mansouri', 'Alaoui', 'Idrissi', 'Chraibi', 'Filali', 'Bennani'];
const programs = ['BBA en Management', 'Licence en Informatique', 'Ingénierie Financière', 'Marketing Digital', 'MBA', 'Master en Data Science'];
const cities = ['Casablanca', 'Rabat', 'Marrakech', 'Fès', 'Tanger', 'Agadir'];
const statuses = ['new', 'contacted', 'in_progress', 'converted', 'lost'];
const appStatuses = ['pending', 'in_review', 'validated', 'rejected', 'incomplete'];

const randomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomPhone = () => `06${Math.floor(10000000 + Math.random() * 90000000)}`;

const generateMockData = async () => {
  try {
    console.log('Generating 30 prospects and applications...');

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('12345678', salt);

    for (let i = 0; i < 30; i++) {
      const firstName = randomItem(firstNames);
      const lastName = randomItem(lastNames);
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(Math.random() * 1000)}@test.com`;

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
        notes: []
      });

      // 60% chance they have an application
      if (Math.random() > 0.4) {
        await Application.create({
          prospect: prospect._id,
          referenceNumber: `APP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
          desiredProgram: prospect.desiredProgram,
          academicYear: '2026-2027',
          status: randomItem(appStatuses),
          history: [{ status: 'pending', note: 'Soumission initiale' }]
        });
      }
    }

    console.log('Mock Data Inserted Successfully!');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

connectDB().then(generateMockData);
