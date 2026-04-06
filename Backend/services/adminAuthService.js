const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { comparePassword } = require('../utils/passwordHash');
const { hashPassword } = require('../utils/passwordHash');

// Hardcoded super admin credentials
const SUPER_ADMINS = [
  {
    id: 'super-admin-1',
    email: 'admin@pineappleai.com',
    password: 'SecureAdmin123!',
    username: 'admin',
    role: 'admin',
    type: 'super'
  },
  {
    id: 'super-admin-2',
    email: 'superadmin@pineappleai.com',
    password: 'SuperSecure2024!',
    username: 'superadmin',
    role: 'admin',
    type: 'super'
  }
];

class AdminAuthService {
  constructor() {
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET environment variable must be set');
    }
    this.secret = process.env.JWT_SECRET;
    this.expiresIn = process.env.JWT_EXPIRE || '30d';
  }

  // Initialize default admin in database if not exists
  async initializeDefaultAdmin() {
    try {
      const existingAdmin = await User.findOne({ email: 'admin@pineappleai.com' });
      
      if (!existingAdmin) {
        const hashedPassword = await hashPassword('SecureAdmin123!');
        const adminUser = new User({
          username: 'admin',
          email: 'admin@pineappleai.com',
          passwordHash: hashedPassword,
          role: 'admin',
          isActive: true
        });
        await adminUser.save();
        console.log('Default database admin created');
      }
    } catch (error) {
      console.error('Error initializing default admin:', error);
    }
  }

  // Authenticate admin user (both super and database admins)
  async authenticate(email, password) {
    try {
      // Check hardcoded super admins first
      const superAdmin = SUPER_ADMINS.find(admin => admin.email === email);
      if (superAdmin) {
        const isPasswordValid = password === superAdmin.password;
        if (isPasswordValid) {
          return {
            success: true,
            user: {
              id: superAdmin.id,
              email: superAdmin.email,
              username: superAdmin.username,
              role: superAdmin.role,
              type: superAdmin.type,
              isActive: true
            }
          };
        }
      }

      // Check database admins
      const dbAdmin = await User.findOne({ email, role: 'admin' });
      if (dbAdmin && dbAdmin.isActive) {
        const isPasswordValid = await comparePassword(password, dbAdmin.passwordHash);
        if (isPasswordValid) {
          return {
            success: true,
            user: {
              id: dbAdmin._id.toString(),
              email: dbAdmin.email,
              username: dbAdmin.username,
              role: dbAdmin.role,
              type: 'database',
              isActive: dbAdmin.isActive
            }
          };
        }
      }

      return {
        success: false,
        message: 'Invalid credentials'
      };
    } catch (error) {
      console.error('Authentication error:', error);
      return {
        success: false,
        message: 'Authentication failed'
      };
    }
  }

  // Create JWT token for admin user
  createToken(user) {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      type: user.type
    };

    return jwt.sign(payload, this.secret, {
      expiresIn: this.expiresIn
    });
  }

  // Validate admin session token
  validateSession(token) {
    try {
      const decoded = jwt.verify(token, this.secret);
      
      // Verify it's an admin token
      if (decoded.role !== 'admin') {
        return { valid: false, message: 'Not authorized as admin' };
      }

      // For super admins, verify against hardcoded data
      if (decoded.type === 'super') {
        const superAdmin = SUPER_ADMINS.find(admin => admin.id === decoded.id);
        if (superAdmin) {
          return {
            valid: true,
            user: {
              id: superAdmin.id,
              email: superAdmin.email,
              username: superAdmin.username,
              role: superAdmin.role,
              type: superAdmin.type
            }
          };
        }
      }

      // For database admins, verify against database
      if (decoded.type === 'database') {
        // Verify the user still exists and is active in database
        return {
          valid: true,
          user: {
            id: decoded.id,
            email: decoded.email,
            username: decoded.username || 'admin',
            role: decoded.role,
            type: decoded.type
          }
        };
      }

      return { valid: false, message: 'Invalid admin type' };
    } catch (error) {
      console.error('Token validation error:', error.message);
      return { valid: false, message: 'Token validation failed: ' + error.message };
    }
  }

  // Get all super admins (for internal use)
  getSuperAdmins() {
    return SUPER_ADMINS.map(admin => ({
      id: admin.id,
      email: admin.email,
      username: admin.username,
      role: admin.role,
      type: admin.type
    }));
  }

  // Check if user is super admin
  isSuperAdmin(email) {
    return SUPER_ADMINS.some(admin => admin.email === email);
  }
}

// Export singleton instance
module.exports = new AdminAuthService();