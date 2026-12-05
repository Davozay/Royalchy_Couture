import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const measurementSchema = new mongoose.Schema(
  {
    bust: String,
    waist: String,
    hips: String,
    shoulder: String,
    topLength: String,
    skirtLength: String,
    gownLength: String,
    sleeve: String,
    notes: String,
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    phone: { type: String, default: '' },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
    },
    measurements: { type: measurementSchema, default: {} },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeJSON = function () {
  const { _id, name, email, phone, role, address, measurements, createdAt } = this;
  return { _id, name, email, phone, role, address, measurements, createdAt };
};

export default mongoose.model('User', userSchema);
