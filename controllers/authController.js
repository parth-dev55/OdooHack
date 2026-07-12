import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User, { ROLES } from '../models/User.js';

const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });
const signToken = (user) => jwt.sign({ userId: user._id.toString(), role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '24h' });

export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password || !role) return res.status(400).json({ message: 'Name, email, password, and role are required.' });
    if (!ROLES.includes(role)) return res.status(400).json({ message: 'Invalid role.' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters.' });
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists.' });
    const user = await User.create({ name, email: normalizedEmail, password: await bcrypt.hash(password, 12), role });
    return res.status(201).json({ message: 'User registered successfully.', user: publicUser(user) });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required.' });
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user) return res.status(401).json({ message: 'Invalid email or password.' });
    if (user.isLocked()) return res.status(423).json({ message: 'Account is locked. Try again later.', lockUntil: user.lockUntil });
    if (user.lockUntil) { user.loginAttempts = 0; user.lockUntil = null; }
    if (!(await bcrypt.compare(password, user.password))) {
      user.loginAttempts += 1;
      if (user.loginAttempts >= MAX_LOGIN_ATTEMPTS) user.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
      await user.save();
      return res.status(user.lockUntil ? 423 : 401).json({ message: user.lockUntil ? 'Account locked for 15 minutes after too many failed attempts.' : 'Invalid email or password.', remainingAttempts: Math.max(MAX_LOGIN_ATTEMPTS - user.loginAttempts, 0) });
    }
    user.loginAttempts = 0; user.lockUntil = null; await user.save();
    return res.status(200).json({ message: 'Login successful.', token: signToken(user), user: publicUser(user) });
  } catch (error) { next(error); }
}
