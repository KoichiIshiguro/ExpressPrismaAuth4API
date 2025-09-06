import { getSession } from '@auth/express';
import { authConfig } from '../config/auth.js';

export const authenticate = async (req, res, next) => {
  try {
    const session = await getSession(req, authConfig);
    
    if (!session) {
      return res.status(401).json({
        success: false,
        error: { message: 'Authentication required' }
      });
    }
    
    req.user = session.user;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: { message: 'Invalid authentication' }
    });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { message: 'Authentication required' }
      });
    }
    
    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: { message: 'Insufficient permissions' }
      });
    }
    
    next();
  };
};