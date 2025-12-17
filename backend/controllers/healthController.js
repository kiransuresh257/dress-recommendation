import mongoose from 'mongoose';

/**
 * @desc    Basic health check
 * @route   GET /api/health
 * @access  Public
 */
export const healthCheck = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
  });
};

/**
 * @desc    Detailed health check with DB status
 * @route   GET /api/health/detailed
 * @access  Public
 */
export const detailedHealthCheck = (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    database: {
      status: dbStatus,
      name: mongoose.connection.name || 'not connected',
    },
    uptime: process.uptime(),
  });
};
