import jwt from 'jsonwebtoken';
import { getDatabase } from '../config/db.js';

// ==========================================
// JWT AUTHENTICATION MIDDLEWARE
// ==========================================

// Verify JWT Token and User's current role
// from the SQLite Database.

export async function verifyToken(req, res, next) {
  const header = req.get('Authorization') || '';
  const match = /^Bearer\s+(\S+)$/i.exec(header);

  // Check Authorization Header
  if (!match) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. A Bearer token is required.',
    });
  }

  // JWT Secret must be configured in .env
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    console.error('JWT_SECRET is not configured.');

    return res.status(503).json({
      success: false,
      message: 'Authentication service is unavailable.',
    });
  }

  // ==========================================
  // VERIFY JWT TOKEN
  // ==========================================

  let payload;

  try {
    payload = jwt.verify(match[1], secret, {
      algorithms: ['HS256'],
    });
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired JWT token. Please sign in again.',
    });
  }

  // Extract User ID
  const userId =
    payload && typeof payload === 'object'
      ? payload.userId
      : null;

  if (!Number.isSafeInteger(userId) || userId < 1) {
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication session.',
    });
  }

  // ==========================================
  // VERIFY USER FROM SQLITE DATABASE
  // ==========================================

  try {
    const db = await getDatabase();

    const account = await db.get(
      `SELECT
         u.user_id,
         u.is_active,
         r.role_name

       FROM users AS u

       JOIN roles AS r
         ON r.role_id = u.role_id

       WHERE u.user_id = ?

       LIMIT 1`,
      [userId]
    );

    // Check whether the User exists and is active
    if (!account || Number(account.is_active) !== 1) {
      return res.status(401).json({
        success: false,
        message: 'Account is inactive or no longer exists.',
      });
    }

    // Verify that the Role has not changed
    if (payload.role !== account.role_name) {
      return res.status(401).json({
        success: false,
        message: 'Your permissions changed. Please sign in again.',
      });
    }

    // Store verified User Information
    // Preserves compatibility with existing routes.

    req.user = {
      ...payload,
      userId: account.user_id,
      role: account.role_name,
    };

    req.auth = {
      userId: account.user_id,
      role: account.role_name,
    };

    return next();

  } catch (error) {
    console.error('JWT verification database error:', error);

    return res.status(500).json({
      success: false,
      message: 'Could not verify the session.',
    });
  }
}

// ==========================================
// ROLE-BASED AUTHORIZATION MIDDLEWARE
// ==========================================

// Example:
// requireRoles(['Super Admin', 'College Admin'])

export function requireRoles(allowedRoles = []) {
  const allowed = new Set(
    Array.isArray(allowedRoles) ? allowedRoles : []
  );

  return (req, res, next) => {

    // Check Authentication
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Please sign in first.',
      });
    }

    // Check User Role
    if (!allowed.has(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to access this resource.',
      });
    }

    // Authorized User
    return next();
  };
}