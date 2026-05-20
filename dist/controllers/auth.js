"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProfile = exports.changePassword = exports.login = void 0;
const User_1 = require("../models/User");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'your_secret';
const JWT_EXPIRY = (process.env.JWT_EXPIRY || '24h');
const login = async (req, res) => {
    try {
        const { email, username, password, room_code, role } = req.body;
        // Support both email and username login
        if ((!email && !username) || !password) {
            return res.status(400).json({ error: 'Email/username and password required' });
        }
        let user = null;
        // Try to find user by username first (for staff login)
        if (username) {
            user = await User_1.UserModel.findByUsername(username);
        }
        // If not found by username, try email
        if (!user && email) {
            user = await User_1.UserModel.findByEmail(email);
        }
        if (!user) {
            // Auto-create guest users only (staff must be pre-created)
            if (role === 'guest' && email) {
                user = await User_1.UserModel.create({
                    email,
                    password_hash: password,
                    first_name: email.split('@')[0],
                    last_name: '',
                    role: 'guest',
                    room_code,
                });
            }
            else {
                return res.status(401).json({ error: 'Invalid credentials' });
            }
        }
        else {
            const isPasswordValid = await User_1.UserModel.verifyPassword(password, user.password_hash);
            if (!isPasswordValid) {
                return res.status(401).json({ error: 'Invalid password' });
            }
        }
        const token = jsonwebtoken_1.default.sign({ userId: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRY });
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
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
};
exports.login = login;
const changePassword = async (req, res) => {
    try {
        const userId = req.userId;
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword) {
            return res.status(400).json({ error: 'Current password and new password are required' });
        }
        if (newPassword.length < 8) {
            return res.status(400).json({ error: 'New password must be at least 8 characters' });
        }
        const user = await User_1.UserModel.findById(userId);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        const isValid = await User_1.UserModel.verifyPassword(currentPassword, user.password_hash);
        if (!isValid) {
            return res.status(401).json({ error: 'Current password is incorrect' });
        }
        await User_1.UserModel.update(userId, { password_hash: newPassword });
        res.json({ success: true, message: 'Password changed successfully' });
    }
    catch (error) {
        console.error('Change password error:', error);
        res.status(500).json({ error: 'Failed to change password' });
    }
};
exports.changePassword = changePassword;
const getProfile = async (req, res) => {
    try {
        const userId = req.userId;
        const user = await User_1.UserModel.findById(userId);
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
    }
    catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ error: 'Failed to get profile' });
    }
};
exports.getProfile = getProfile;
//# sourceMappingURL=auth.js.map