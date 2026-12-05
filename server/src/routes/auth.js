import { Router } from 'express';
import User from '../models/User.js';
import { signToken, protect } from '../middleware/auth.js';
import { unmetRules } from '../utils/password.js';
import { sendWelcomeEmail } from '../utils/mailer.js';

const router = Router();

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }
    const missing = unmetRules(password);
    if (missing.length > 0) {
      return res.status(400).json({
        message: `Please choose a stronger password: ${missing.join(', ')}.`,
      });
    }
    const exists = await User.findOne({ email: email.toLowerCase().trim() });
    if (exists) return res.status(400).json({ message: 'An account with this email already exists.' });
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone || '',
    });
    // Fire-and-forget: a mail failure must never break signup.
    sendWelcomeEmail({ to: user.email, name: user.name }).catch(() => {});
    res.status(201).json({ token: signToken(user), user: user.toSafeJSON() });
  } catch (err) {
    res.status(500).json({ message: 'Could not create your account. Please try again.' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase().trim() });
    if (!user || !(await user.comparePassword(password || ''))) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }
    res.json({ token: signToken(user), user: user.toSafeJSON() });
  } catch {
    res.status(500).json({ message: 'Could not log you in. Please try again.' });
  }
});

router.get('/me', protect, (req, res) => {
  res.json({ user: req.user.toSafeJSON() });
});

router.put('/me', protect, async (req, res) => {
  const { name, phone, address, measurements } = req.body;
  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  if (address) req.user.address = { ...req.user.address.toObject(), ...address };
  if (measurements) req.user.measurements = { ...req.user.measurements.toObject(), ...measurements };
  await req.user.save();
  res.json({ user: req.user.toSafeJSON() });
});

export default router;
