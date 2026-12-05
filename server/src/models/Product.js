import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: 0 },
    category: {
      type: String,
      required: true,
      enum: ['Bubu', 'Two-Piece', 'Gown', 'Corset', 'Palazzo', 'Casual', 'Bridal', 'Aso-Ebi'],
    },
    description: { type: String, default: '' },
    fabric: { type: String, default: '' },
    images: { type: [String], default: [] },
    sizes: { type: [String], default: ['S', 'M', 'L', 'XL'] },
    colors: { type: [String], default: [] },
    stock: { type: Number, default: 10 },
    featured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    rating: { type: Number, default: 5 },
    reviews: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Product', productSchema);
