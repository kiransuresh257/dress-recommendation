import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';

/**
 * User Authentication Service
 */
class UserAuthService {
  /**
   * Generate JWT token
   */
  generateToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    });
  }

  /**
   * Register new user
   */
  async register(userData) {
    try {
      // Check if user already exists
      const existingUser = await User.findOne({ email: userData.email });
      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Create user
      const user = await User.create({
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        password: userData.password,
        phone: userData.phone,
        gender: userData.gender,
      });

      // Generate token
      const token = this.generateToken(user._id);

      // Remove password from response
      const userResponse = user.toObject();
      delete userResponse.password;

      return {
        success: true,
        data: {
          user: userResponse,
          token,
        },
        message: 'User registered successfully',
      };
    } catch (error) {
      throw new Error(`Registration failed: ${error.message}`);
    }
  }

  /**
   * Login user
   */
  async login(email, password) {
    try {
      // Find user with password
      const user = await User.findOne({ email, isActive: true }).select('+password');

      if (!user) {
        throw new Error('Invalid email or password');
      }

      // Check password
      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        throw new Error('Invalid email or password');
      }

      // Generate token
      const token = this.generateToken(user._id);

      // Remove password from response
      const userResponse = user.toObject();
      delete userResponse.password;

      return {
        success: true,
        data: {
          user: userResponse,
          token,
        },
        message: 'Login successful',
      };
    } catch (error) {
      throw new Error(`Login failed: ${error.message}`);
    }
  }

  /**
   * Get user by ID
   */
  async getUserById(userId) {
    try {
      const user = await User.findById(userId).select('-password');

      if (!user) {
        throw new Error('User not found');
      }

      return {
        success: true,
        data: user,
      };
    } catch (error) {
      throw new Error(`Failed to get user: ${error.message}`);
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(userId, updateData) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { $set: updateData },
        { new: true, runValidators: true }
      ).select('-password');

      if (!user) {
        throw new Error('User not found');
      }

      return {
        success: true,
        data: user,
        message: 'Profile updated successfully',
      };
    } catch (error) {
      throw new Error(`Failed to update profile: ${error.message}`);
    }
  }

  /**
   * Update user measurements
   */
  async updateMeasurements(userId, measurements) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { $set: { 'profile.measurements': measurements } },
        { new: true, runValidators: true }
      ).select('-password');

      if (!user) {
        throw new Error('User not found');
      }

      return {
        success: true,
        data: user.profile.measurements,
        message: 'Measurements updated successfully',
      };
    } catch (error) {
      throw new Error(`Failed to update measurements: ${error.message}`);
    }
  }

  /**
   * Update user preferences
   */
  async updatePreferences(userId, preferences) {
    try {
      const updateFields = {};
      if (preferences.skinTone) updateFields['profile.skinTone'] = preferences.skinTone;
      if (preferences.preferredStyles) updateFields['profile.preferredStyles'] = preferences.preferredStyles;
      if (preferences.preferredColors) updateFields['profile.preferredColors'] = preferences.preferredColors;
      if (preferences.preferredOccasions) updateFields['profile.preferredOccasions'] = preferences.preferredOccasions;
      if (preferences.budgetRange) updateFields['profile.budgetRange'] = preferences.budgetRange;

      const user = await User.findByIdAndUpdate(
        userId,
        { $set: updateFields },
        { new: true, runValidators: true }
      ).select('-password');

      if (!user) {
        throw new Error('User not found');
      }

      return {
        success: true,
        data: user.profile,
        message: 'Preferences updated successfully',
      };
    } catch (error) {
      throw new Error(`Failed to update preferences: ${error.message}`);
    }
  }

  /**
   * Add address
   */
  async addAddress(userId, addressData) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      // If this is the first address or marked as default, set as default
      if (user.addresses.length === 0 || addressData.isDefault) {
        // Remove default from other addresses
        user.addresses.forEach((addr) => (addr.isDefault = false));
        addressData.isDefault = true;
      }

      user.addresses.push(addressData);
      await user.save();

      return {
        success: true,
        data: user.addresses,
        message: 'Address added successfully',
      };
    } catch (error) {
      throw new Error(`Failed to add address: ${error.message}`);
    }
  }

  /**
   * Update address
   */
  async updateAddress(userId, addressId, addressData) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      const address = user.addresses.id(addressId);
      if (!address) {
        throw new Error('Address not found');
      }

      // If setting as default, remove default from others
      if (addressData.isDefault) {
        user.addresses.forEach((addr) => (addr.isDefault = false));
      }

      Object.assign(address, addressData);
      await user.save();

      return {
        success: true,
        data: user.addresses,
        message: 'Address updated successfully',
      };
    } catch (error) {
      throw new Error(`Failed to update address: ${error.message}`);
    }
  }

  /**
   * Delete address
   */
  async deleteAddress(userId, addressId) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      user.addresses.pull(addressId);
      await user.save();

      return {
        success: true,
        data: user.addresses,
        message: 'Address deleted successfully',
      };
    } catch (error) {
      throw new Error(`Failed to delete address: ${error.message}`);
    }
  }

  /**
   * Change password
   */
  async changePassword(userId, currentPassword, newPassword) {
    try {
      const user = await User.findById(userId).select('+password');

      if (!user) {
        throw new Error('User not found');
      }

      // Verify current password
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        throw new Error('Current password is incorrect');
      }

      // Update password
      user.password = newPassword;
      await user.save();

      return {
        success: true,
        message: 'Password changed successfully',
      };
    } catch (error) {
      throw new Error(`Failed to change password: ${error.message}`);
    }
  }

  /**
   * Generate password reset token
   */
  async forgotPassword(email) {
    try {
      const user = await User.findOne({ email, isActive: true });

      if (!user) {
        throw new Error('User not found');
      }

      // Generate reset token
      const resetToken = crypto.randomBytes(32).toString('hex');
      user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
      user.resetPasswordExpire = Date.now() + 30 * 60 * 1000; // 30 minutes

      await user.save();

      // In a real app, send email here
      // For now, return token (should be sent via email)

      return {
        success: true,
        data: {
          resetToken, // Only for development, remove in production
        },
        message: 'Password reset token generated. Check your email.',
      };
    } catch (error) {
      throw new Error(`Failed to generate reset token: ${error.message}`);
    }
  }

  /**
   * Reset password
   */
  async resetPassword(resetToken, newPassword) {
    try {
      // Hash token and find user
      const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

      const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpire: { $gt: Date.now() },
      });

      if (!user) {
        throw new Error('Invalid or expired reset token');
      }

      // Update password
      user.password = newPassword;
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save();

      return {
        success: true,
        message: 'Password reset successful',
      };
    } catch (error) {
      throw new Error(`Failed to reset password: ${error.message}`);
    }
  }

  /**
   * Get user with populated wishlist
   */
  async getUserWithWishlist(userId) {
    try {
      const user = await User.findById(userId)
        .select('-password')
        .populate('wishlist', 'name price images category inStock');

      if (!user) {
        throw new Error('User not found');
      }

      return user;
    } catch (error) {
      throw new Error(`Failed to get wishlist: ${error.message}`);
    }
  }

  /**
   * Add product to wishlist
   */
  async addToWishlist(userId, productId) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      // Check if already in wishlist
      if (user.wishlist.includes(productId)) {
        return {
          success: false,
          message: 'Product already in wishlist',
        };
      }

      user.wishlist.push(productId);
      await user.save();

      return {
        success: true,
        data: { wishlist: user.wishlist },
        message: 'Product added to wishlist',
      };
    } catch (error) {
      throw new Error(`Failed to add to wishlist: ${error.message}`);
    }
  }

  /**
   * Remove product from wishlist
   */
  async removeFromWishlist(userId, productId) {
    try {
      const user = await User.findById(userId);

      if (!user) {
        throw new Error('User not found');
      }

      user.wishlist = user.wishlist.filter(
        (id) => id.toString() !== productId
      );
      await user.save();

      return {
        success: true,
        data: { wishlist: user.wishlist },
        message: 'Product removed from wishlist',
      };
    } catch (error) {
      throw new Error(`Failed to remove from wishlist: ${error.message}`);
    }
  }
}

export default new UserAuthService();
