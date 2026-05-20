import { Request, Response } from 'express';
import { UserModel } from '../models/User';
import jwt, { SignOptions } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your_secret';
const JWT_EXPIRY: SignOptions['expiresIn'] = (process.env.JWT_EXPIRY || '24h') as SignOptions['expiresIn'];

export const login = async (req: Request, res: Response) => {
  try {
    const { email, username, password, room_code, role } = req.body;

    // Support both email and username login
    if ((!email && !username) || !password) {
      return res.status(400).json({ error: 'Email/username and password required' });
    }

    let user = null;

    // Try to find user by username first (for staff login)
    if (username) {
      user = await UserModel.findByUsername(username);
    }

    // If not found by username, try email
    if (!user && email) {
      user = await UserModel.findByEmail(email);
    }

    if (!user) {
      // Auto-create guest users only (staff must be pre-created)
      if (role === 'guest' && email) {
        user = await UserModel.create({
          email,
          password_hash: password,
          first_name: email.split('@')[0],
          last_name: '',
          role: 'guest',
          room_code,
        });
      } else {
        return res.status(401).json({ error: 'Invalid credentials' });
      }
    } else {
      const isPasswordValid = await UserModel.verifyPassword(password, user.password_hash);
      if (!isPasswordValid) {
        return res.status(401).json({ error: 'Invalid password' });
      }
    }

    const token = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRY }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role,
        department: user.department,
        room_code: user.room_code,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

export const changePassword = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters' });
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const isValid = await UserModel.verifyPassword(currentPassword, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    await UserModel.update(userId, { password_hash: newPassword });

    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
};

export const getProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const user = await UserModel.findById(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      first_name: user.first_name,
      last_name: user.last_name,
      role: user.role,
      department: user.department,
      room_code: user.room_code,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
};
