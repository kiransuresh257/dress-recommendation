import authService from './services/authService.js';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

// Load env BEFORE importing authService
dotenv.config();

const token = process.argv[2];

console.log('JWT_SECRET from env:', process.env.JWT_SECRET);
console.log('Token:', token);

// Try with default value like in authService
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
console.log('JWT_SECRET used in authService:', JWT_SECRET);

try {
  const decoded = authService.verifyToken(token);
  console.log('Token verified successfully:', decoded);
} catch (error) {
  console.log('Token verification failed:', error.message);
  
  // Try with the actual JWT_SECRET constant from authService
  try {
    const decoded3 = jwt.verify(token, 'your-secret-key-change-in-production');
    console.log('Verification with hardcoded default successful:', decoded3);
  } catch (e3) {
    console.log('Verification with hardcoded default failed:', e3.message);
  }
}

// Try direct verification
try {
  const decoded2 = jwt.verify(token, process.env.JWT_SECRET);
  console.log('Direct verification successful:', decoded2);
} catch (error2) {
  console.log('Direct verification failed:', error2.message);
}
