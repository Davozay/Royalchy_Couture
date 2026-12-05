import mongoose from 'mongoose';

const promoSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, default: '' },
    badge: { type: String, default: '', trim: true },
    // Optional: without a code the promo is an announcement only.
    code: { type: String, default: '', uppercase: true, trim: true },
    discountType: {
      type: String,
      enum: ['none', 'percent', 'fixed', 'free-delivery'],
      default: 'none',
    },
    // percent: 1–100. fixed: NGN amount. free-delivery/none: ignored.
    discountValue: { type: Number, default: 0, min: 0 },
    minSubtotal: { type: Number, default: 0, min: 0 },
    link: { type: String, default: '/shop' },
    active: { type: Boolean, default: true },
    startsAt: Date,
    endsAt: Date,
  },
  { timestamps: true }
);

promoSchema.index(
  { code: 1 },
  { unique: true, partialFilterExpression: { code: { $type: 'string', $ne: '' } } }
);

promoSchema.methods.isLive = function (at = new Date()) {
  if (!this.active) return false;
  if (this.startsAt && at < this.startsAt) return false;
  if (this.endsAt && at > this.endsAt) return false;
  return true;
};

export default mongoose.model('Promo', promoSchema);
