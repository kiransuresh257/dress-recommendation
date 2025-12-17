import mongoose from 'mongoose';

const cartItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
    min: [1, 'Quantity must be at least 1'],
    default: 1,
  },
  size: {
    type: String,
    required: true,
    enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
  },
  price: {
    type: Number,
    required: true,
  },
});

const cartSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    items: [cartItemSchema],
    subtotal: {
      type: Number,
      default: 0,
    },
    tax: {
      type: Number,
      default: 0,
    },
    shippingCost: {
      type: Number,
      default: 0,
    },
    total: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Calculate totals before saving
cartSchema.pre('save', function (next) {
  // Calculate subtotal
  this.subtotal = this.items.reduce((sum, item) => {
    return sum + item.price * item.quantity;
  }, 0);

  // Calculate tax (18% GST)
  this.tax = Math.round(this.subtotal * 0.18);

  // Free shipping above 2000, otherwise 100
  this.shippingCost = this.subtotal >= 2000 ? 0 : 100;

  // Calculate total
  this.total = this.subtotal + this.tax + this.shippingCost;

  next();
});

// Method to add item to cart
cartSchema.methods.addItem = function (product, quantity, size) {
  const existingItem = this.items.find(
    (item) => item.product.toString() === product._id.toString() && item.size === size
  );

  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    this.items.push({
      product: product._id,
      quantity,
      size,
      price: product.price,
    });
  }

  return this.save();
};

// Method to remove item from cart
cartSchema.methods.removeItem = function (productId, size) {
  this.items = this.items.filter(
    (item) => !(item.product.toString() === productId.toString() && item.size === size)
  );
  return this.save();
};

// Method to update item quantity
cartSchema.methods.updateQuantity = function (productId, size, quantity) {
  const item = this.items.find(
    (item) => item.product.toString() === productId.toString() && item.size === size
  );

  if (item) {
    if (quantity <= 0) {
      return this.removeItem(productId, size);
    }
    item.quantity = quantity;
    return this.save();
  }

  throw new Error('Item not found in cart');
};

// Method to clear cart
cartSchema.methods.clearCart = function () {
  this.items = [];
  return this.save();
};

const Cart = mongoose.model('Cart', cartSchema);

export default Cart;
