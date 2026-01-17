const authService = require('../services/authService');

const register = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        const userData = await authService.registerUser({ username, email, password });
        res.status(201).json(userData);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        const userData = await authService.loginUser(email, password);
        res.json(userData);
    } catch (error) {
        res.status(401).json({ message: error.message });
    }
};

const getProfile = async (req, res) => {
    try {
        const userId = req.user.id;
        const userData = await authService.getUserProfile(userId);
        res.json(userData);
    } catch (error) {
        res.status(404).json({ message: error.message });
    }
};

module.exports = {
    register,
    login,
    getProfile
};