import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: [200, 'Product name cannot exceed 200 characters'],
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      enum: ['male', 'female', 'unisex'],
      lowercase: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        // Women's categories
        'dress', 'gown', 'maxi', 'midi', 'mini', 'cocktail', 'evening-gown', 'sundress',
        // Men's categories
        'shirt', 'formal-shirt', 'casual-shirt', 'polo', 't-shirt',
        'pants', 'jeans', 'chinos', 'trousers',
        'suit', 'blazer', 'jacket',
        'kurta', 'sherwani',
        // Unisex
        'casual', 'formal'
      ],
      lowercase: true,
    },
    styleTags: {
      type: [String],
      required: true,
      validate: {
        validator: function (v) {
          return v && v.length > 0;
        },
        message: 'At least one style tag is required',
      },
    },
    colors: {
      type: [String],
      required: true,
      validate: {
        validator: function (v) {
          return v && v.length > 0;
        },
        message: 'At least one color is required',
      },
    },
    sizes: {
      type: [String],
      required: true,
      enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      validate: {
        validator: function (v) {
          return v && v.length > 0;
        },
        message: 'At least one size is required',
      },
    },
    fabric: {
      type: String,
      required: [true, 'Fabric type is required'],
      enum: [
        'cotton', 'silk', 'polyester', 'linen', 'chiffon', 
        'georgette', 'velvet', 'satin', 'wool', 'denim',
        'rayon', 'jersey', 'lace', 'net', 'organza'
      ],
      lowercase: true,
    },
    measurements: {
      bust: {
        min: {
          type: Number,
          required: [true, 'Minimum bust measurement is required'],
          min: [60, 'Bust cannot be less than 60cm'],
        },
        max: {
          type: Number,
          required: [true, 'Maximum bust measurement is required'],
          max: [150, 'Bust cannot exceed 150cm'],
        },
      },
      waist: {
        min: {
          type: Number,
          required: [true, 'Minimum waist measurement is required'],
          min: [50, 'Waist cannot be less than 50cm'],
        },
        max: {
          type: Number,
          required: [true, 'Maximum waist measurement is required'],
          max: [130, 'Waist cannot exceed 130cm'],
        },
      },
      hip: {
        min: {
          type: Number,
          required: [true, 'Minimum hip measurement is required'],
          min: [70, 'Hip cannot be less than 70cm'],
        },
        max: {
          type: Number,
          required: [true, 'Maximum hip measurement is required'],
          max: [160, 'Hip cannot exceed 160cm'],
        },
      },
      length: {
        type: Number,
        required: [true, 'Dress length is required'],
        min: [60, 'Length cannot be less than 60cm'],
        max: [180, 'Length cannot exceed 180cm'],
      },
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [0, 'Price cannot be negative'],
    },
    occasions: {
      type: [String],
      required: true,
      enum: ['casual', 'party', 'formal', 'festive', 'wedding', 'cocktail', 'office', 'date-night'],
      validate: {
        validator: function (v) {
          return v && v.length > 0;
        },
        message: 'At least one occasion is required',
      },
    },
    images: {
      type: [String],
      required: true,
      validate: {
        validator: function (v) {
          return v && v.length > 0;
        },
        message: 'At least one image URL is required',
      },
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    inStock: {
      type: Boolean,
      default: true,
    },
    featured: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes for better query performance
productSchema.index({ gender: 1, category: 1, price: 1 });
productSchema.index({ gender: 1, occasions: 1 });
productSchema.index({ styleTags: 1 });
productSchema.index({ colors: 1 });
productSchema.index({ inStock: 1 });

// Virtual for price range category
productSchema.virtual('priceRange').get(function () {
  if (this.price < 1000) return 'budget';
  if (this.price < 3000) return 'mid-range';
  if (this.price < 5000) return 'premium';
  return 'luxury';
});

// Method to check if product fits user measurements
productSchema.methods.fitsUser = function (userMeasurements, tolerance = 5) {
  const { bust, waist, hip } = userMeasurements;
  
  return (
    bust >= this.measurements.bust.min - tolerance &&
    bust <= this.measurements.bust.max + tolerance &&
    waist >= this.measurements.waist.min - tolerance &&
    waist <= this.measurements.waist.max + tolerance &&
    hip >= this.measurements.hip.min - tolerance &&
    hip <= this.measurements.hip.max + tolerance
  );
};

// Static method to find products by occasion
productSchema.statics.findByOccasion = function (occasion) {
  return this.find({ occasions: occasion, inStock: true });
};

const Product = mongoose.model('Product', productSchema);

export default Product;
