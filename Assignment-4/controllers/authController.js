const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const appEvents = require('../events/appEvents');

const SALT_ROUNDS = 10;
const ALLOWED_ROLES = ['user', 'admin'];

function signUserToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw Object.assign(new Error('Server authentication is not configured'), { statusCode: 500 });
  }

  return jwt.sign(
    {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
    },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

async function signup(req, res, next) {
  try {
    const { username, email, password, role } = req.body || {};

    if (!username || !email || !password) {
      return res.status(400).json({ message: 'username, email, and password are required' });
    }

    if (typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const assignedRole = role || 'user';
    if (!ALLOWED_ROLES.includes(assignedRole)) {
      return res.status(400).json({ message: 'Invalid role. Allowed roles: user, admin' });
    }

    const trimmedUsername = String(username).trim();
    const normalizedEmail = String(email).trim().toLowerCase();

    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { username: trimmedUsername }],
    });

    if (existingUser) {
      return res.status(409).json({ message: 'User with that username or email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      username: trimmedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      role: assignedRole,
    });

    appEvents.emit('user:registered', {
      userId: user._id.toString(),
      username: user.username,
      role: user.role,
    });

    return res.status(201).json({
      message: 'User registered',
      id: user._id,
      username: user.username,
      email: user.email,
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, username, password } = req.body || {};
    const loginKey = email || username;

    if (!loginKey || !password) {
      return res.status(400).json({ message: 'email (or username) and password are required' });
    }

    const normalized = String(loginKey).trim();
    const user = await User.findOne({
      $or: [{ email: normalized.toLowerCase() }, { username: normalized }],
    }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(String(password), user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signUserToken(user);

    res.cookie('token', token, {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000,
    });

    appEvents.emit('user:login', {
      userId: user._id.toString(),
      username: user.username,
      role: user.role,
    });

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  signup,
  login,
};
