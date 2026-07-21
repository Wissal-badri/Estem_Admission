/**
 * @file routes/userRoutes.js
 */
const express = require('express');
const router = express.Router();
const { protect, restrictTo } = require('../middlewares/authMiddleware');
const asyncWrapper = require('../utils/asyncWrapper');
const User = require('../models/User');

// Get all users (admin only)
router.get('/', protect, restrictTo('admin'), asyncWrapper(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: users });
}));

// Create user (admin only)
router.post('/', protect, restrictTo('admin'), asyncWrapper(async (req, res, next) => {
  const { firstName, lastName, email, phone, role, password } = req.body;

  if (!firstName || !lastName || !email || !role || !password) {
    return next(new (require('../utils/AppError'))('Veuillez remplir tous les champs obligatoires.', 400));
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return next(new (require('../utils/AppError'))('Un utilisateur avec cet email existe déjà.', 400));
  }

  const user = await User.create({
    firstName,
    lastName,
    email,
    phone,
    role,
    password,
    mustChangePassword: true, // Force change on first login
    isActive: true,
    isEmailVerified: true
  });

  res.status(201).json({
    success: true,
    message: 'Utilisateur créé avec succès.',
    data: {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      mustChangePassword: user.mustChangePassword
    }
  });
}));

// Delete user (admin only)
router.delete('/:id', protect, restrictTo('admin'), asyncWrapper(async (req, res, next) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return next(new (require('../utils/AppError'))('User not found', 404));
  res.status(200).json({ success: true, message: 'User deleted successfully.' });
}));

module.exports = router;
