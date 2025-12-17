import mongoose from 'mongoose';

const ruleConfigSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Config name is required'],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    weights: {
      // Weight for measurement fit score (0-100)
      measurementFit: {
        type: Number,
        default: 40,
        min: [0, 'Weight cannot be negative'],
        max: [100, 'Weight cannot exceed 100'],
      },
      // Weight for style match score (0-100)
      styleMatch: {
        type: Number,
        default: 25,
        min: [0, 'Weight cannot be negative'],
        max: [100, 'Weight cannot exceed 100'],
      },
      // Weight for color match score (0-100)
      colorMatch: {
        type: Number,
        default: 15,
        min: [0, 'Weight cannot be negative'],
        max: [100, 'Weight cannot exceed 100'],
      },
      // Weight for occasion match score (0-100)
      occasionMatch: {
        type: Number,
        default: 20,
        min: [0, 'Weight cannot be negative'],
        max: [100, 'Weight cannot exceed 100'],
      },
    },
    tolerances: {
      // Measurement tolerance in cm
      measurement: {
        type: Number,
        default: 5,
        min: [0, 'Tolerance cannot be negative'],
        max: [20, 'Tolerance cannot exceed 20cm'],
      },
      // Price tolerance percentage
      priceBuffer: {
        type: Number,
        default: 10,
        min: [0, 'Price buffer cannot be negative'],
        max: [50, 'Price buffer cannot exceed 50%'],
      },
    },
    scoring: {
      // Perfect fit bonus points
      perfectFitBonus: {
        type: Number,
        default: 10,
        min: [0, 'Bonus cannot be negative'],
      },
      // Multiple style match bonus
      multipleStyleBonus: {
        type: Number,
        default: 5,
        min: [0, 'Bonus cannot be negative'],
      },
      // Multiple color match bonus
      multipleColorBonus: {
        type: Number,
        default: 3,
        min: [0, 'Bonus cannot be negative'],
      },
      // Exact occasion match bonus
      exactOccasionBonus: {
        type: Number,
        default: 15,
        min: [0, 'Bonus cannot be negative'],
      },
    },
    filters: {
      // Minimum products to return
      minResults: {
        type: Number,
        default: 5,
        min: [1, 'Must return at least 1 result'],
      },
      // Maximum products to return
      maxResults: {
        type: Number,
        default: 20,
        min: [5, 'Must return at least 5 results'],
        max: [100, 'Cannot exceed 100 results'],
      },
      // Minimum match score to include
      minMatchScore: {
        type: Number,
        default: 30,
        min: [0, 'Score cannot be negative'],
        max: [100, 'Score cannot exceed 100'],
      },
    },
  },
  {
    timestamps: true,
  }
);

// Validate that total weights equal 100
ruleConfigSchema.pre('save', function (next) {
  const totalWeight =
    this.weights.measurementFit +
    this.weights.styleMatch +
    this.weights.colorMatch +
    this.weights.occasionMatch;

  if (totalWeight !== 100) {
    return next(
      new Error(`Total weights must equal 100. Current total: ${totalWeight}`)
    );
  }

  next();
});

// Static method to get active config
ruleConfigSchema.statics.getActiveConfig = async function () {
  let config = await this.findOne({ isActive: true });
  
  // If no active config, create default
  if (!config) {
    config = await this.create({
      name: 'default',
      description: 'Default recommendation configuration',
      isActive: true,
    });
  }
  
  return config;
};

const RuleConfig = mongoose.model('RuleConfig', ruleConfigSchema);

export default RuleConfig;
