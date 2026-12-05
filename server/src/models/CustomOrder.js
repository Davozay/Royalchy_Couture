import mongoose from 'mongoose';

const customOrderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    style: { type: String, required: true },
    fabric: { type: String, default: '' },
    fabricProvidedBy: { type: String, enum: ['client', 'atelier'], default: 'atelier' },
    occasion: { type: String, default: '' },
    neededBy: Date,
    inspirationUrl: { type: String, default: '' },
    notes: { type: String, default: '' },
    measurements: {
      bust: String,
      waist: String,
      hips: String,
      shoulder: String,
      topLength: String,
      skirtLength: String,
      gownLength: String,
      sleeve: String,
    },
    quotedPrice: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['requested', 'quoted', 'paid', 'in-progress', 'fitting', 'ready', 'delivered', 'cancelled'],
      default: 'requested',
    },
    paymentRef: { type: String, default: '' },
    paidAt: Date,
    attended: { type: Boolean, default: false },
    attendedAt: Date,
  },
  { timestamps: true }
);

export default mongoose.model('CustomOrder', customOrderSchema);
