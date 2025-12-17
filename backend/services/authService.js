import AdminUser from '../models/AdminUser.js';
import jwt from 'jsonwebtoken';

// Don't cache JWT_SECRET at module level - use process.env directly to ensure .env is loaded

/**
 * Admin Authentication Service
 */
class AuthService {
  /**
   * Login admin user
   * @param {String} email - Admin email
   * @param {String} password - Admin password
   * @returns {Promise<Object>} User data and token
   */
  async login(email, password) {
    // Find admin user (explicitly select password field)
    const admin = await AdminUser.findOne({ email, isActive: true }).select('+password');
    
    if (!admin) {
      throw new Error('Invalid email or password');
    }
    
    // Verify password
    const isPasswordValid = await admin.comparePassword(password);
    
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }
    
    // Update last login
    admin.lastLogin = new Date();
    await admin.save();
    
    // Generate JWT token
    const token = jwt.sign(
      { 
        id: admin._id, 
        email: admin.email, 
        role: admin.role 
      },
      process.env.JWT_SECRET || 'your-secret-key-change-in-production',
      { expiresIn: '24h' }
    );
    
    return {
      user: {
        id: admin._id,
        email: admin.email,
        name: admin.name,
        role: admin.role
      },
      token
    };
  }
  
  /**
   * Verify JWT token
   * @param {String} token - JWT token
   * @returns {Object} Decoded token data
   */
  verifyToken(token) {
    try {
      return jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key-change-in-production');
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }
  
  /**
   * Get admin user by ID
   * @param {String} userId - Admin user ID
   * @returns {Promise<Object>} Admin user data
   */
  async getAdminById(userId) {
    const admin = await AdminUser.findById(userId).select('-password');
    
    if (!admin || !admin.isActive) {
      throw new Error('Admin user not found');
    }
    
    return admin;
  }
}

export default new AuthService();
