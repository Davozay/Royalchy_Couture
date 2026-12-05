import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    name: String,
    image: String,
    price: Number,
    size: String,
    qty: Number,
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: { type: [itemSchema], required: true },
    delivery: {
      name: String,
      phone: String,
      street: String,
      city: String,
      state: String,
      note: String,
    },
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    promoCode: { type: String, default: '' },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'paid', 'tailoring', 'ready', 'shipped', 'delivered', 'cancelled'],
      default: 'pending',
    },
    paymentRef: { type: String, default: '' },
    paymentChannel: { type: String, default: '' },
    paidAt: Date,
    attended: { type: Boolean, default: false },
    attendedAt: Date,
    timeline: {
      type: [{ label: String, at: { type: Date, default: Date.now } }],
      default: [],
    },
  },
  { timestamps: true }
);

orderSchema.methods.pushTimeline = function (label) {
  this.timeline.push({ label, at: new Date() });
};

export default mongoose.model('Order', orderSchema);
