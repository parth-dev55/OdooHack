import mongoose from 'mongoose';

export const ROLES = ['Fleet Manager', 'Dispatcher', 'Safety Officer', 'Financial Analyst'];

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required.'], trim: true, maxlength: 100 },
  email: { type: String, required: [true, 'Email is required.'], unique: true, lowercase: true, trim: true, match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address.'] },
  password: { type: String, required: [true, 'Password is required.'], minlength: 8, select: false },
  role: { type: String, required: [true, 'Role is required.'], enum: { values: ROLES, message: 'Invalid role.' } },
  loginAttempts: { type: Number, default: 0 },
  lockUntil: { type: Date, default: null },
}, { timestamps: true });

userSchema.methods.isLocked = function isLocked() {
  return this.lockUntil && this.lockUntil > new Date();
};

export default mongoose.model('User', userSchema);
