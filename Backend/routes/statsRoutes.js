/**
 * @file routes/statsRoutes.js
 */

const express = require('express');
const router = express.Router();

const { getOverview, getMonthlyStats, getProgramStats, getFunnelStats } = require('../controllers/statsController');
const { protect, restrictTo } = require('../middlewares/authMiddleware');

router.use(protect, restrictTo('admin', 'commercial'));

router.get('/overview', getOverview);
router.get('/monthly', getMonthlyStats);
router.get('/programs', getProgramStats);
router.get('/funnel', getFunnelStats);

router.get('/seed', async (req, res) => {
  try {
    const Prospect = require('../models/Prospect');
    const Application = require('../models/Application');
    const User = require('../models/User');
    const bcrypt = require('bcryptjs');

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
    res.json({ success: true, message: 'Seeded' });
  } catch(e) {
    res.json({ success: false, error: e.message, stack: e.stack });
  }
});

module.exports = router;
