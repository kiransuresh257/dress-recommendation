import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      maxlength: [50, 'First name cannot exceed 50 characters'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      maxlength: [50, 'Last name cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't include password in queries by default
    },
    phone: {
      type: String,
      trim: true,
      match: [/^[0-9]{10}$/, 'Please provide a valid 10-digit phone number'],
    },
    gender: {
      type: String,
      enum: ['male', 'female', 'other'],
      lowercase: true,
    },
    dateOfBirth: {
      type: Date,
    },
    // User profile for recommendations
    profile: {
      measurements: {
        bust: {
          type: Number,
          min: [60, 'Bust measurement cannot be less than 60cm'],
          max: [150, 'Bust measurement cannot exceed 150cm'],
        },
        waist: {
          type: Number,
          min: [50, 'Waist measurement cannot be less than 50cm'],
          max: [130, 'Waist measurement cannot exceed 130cm'],
        },
        hip: {
          type: Number,
          min: [70, 'Hip measurement cannot be less than 70cm'],
          max: [160, 'Hip measurement cannot exceed 160cm'],
        },
        height: {
          type: Number,
          min: [120, 'Height cannot be less than 120cm'],
          max: [220, 'Height cannot exceed 220cm'],
        },
      },
      skinTone: {
        type: String,
        enum: ['fair', 'light', 'medium', 'olive', 'tan', 'dark', 'deep'],
        lowercase: true,
      },
      preferredStyles: {
        type: [String],
        default: [],
      },
      preferredColors: {
        type: [String],
        default: [],
      },
      preferredOccasions: {
        type: [String],
        default: [],
      },
      budgetRange: {
        min: {
          type: Number,
          default: 1000,
        },
        max: {
          type: Number,
          default: 5000,
        },
      },
    },
    // Shipping addresses
    addresses: [
      {
        label: {
          type: String,
          enum: ['home', 'work', 'other'],
          default: 'home',
        },
        addressLine1: {
          type: String,
          required: true,
        },
        addressLine2: String,
        city: {
          type: String,
          required: true,
        },
        state: {
          type: String,
          required: true,
        },
        pincode: {
          type: String,
          required: true,
          match: [/^[0-9]{6}$/, 'Please provide a valid 6-digit pincode'],
        },
        country: {
          type: String,
          default: 'India',
        },
        isDefault: {
          type: Boolean,
          default: false,
        },
      },
    ],
    // Wishlist (reference to products)
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],
    // Account status
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    // Password reset
    resetPasswordToken: String,
    resetPasswordExpire: Date,
    // Email verification
    verificationToken: String,
    verificationTokenExpire: Date,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  // Only hash if password is modified
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    console.error('Password comparison error:', error);
    return false;
  }
};

// Get user's full name
userSchema.virtual('fullName').get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Get default address
userSchema.virtual('defaultAddress').get(function () {
  if (!this.addresses || this.addresses.length === 0) return null;
  return this.addresses.find((addr) => addr.isDefault) || this.addresses[0];
});

// Index for faster queries
userSchema.index({ email: 1 });
userSchema.index({ role: 1, isActive: 1 });

const User = mongoose.model('User', userSchema);

export default User;
