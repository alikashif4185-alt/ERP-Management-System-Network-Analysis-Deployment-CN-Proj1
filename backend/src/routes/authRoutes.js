
const express = require("express");
const router = express.Router();

const {
    register,
    login,
    logout,
    getMe,
    changePassword
} = require("../controllers/authController");

const authMiddleware = require("../middleware/authMiddleware");
const authLimiter = require("../middleware/rateLimitMiddleware");

// Public routes with rate limiting
router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);

// Public logout route
router.post("/logout", logout);

// Protected routes
router.get("/me", authMiddleware, getMe);
router.post("/change-password", authMiddleware, changePassword);

module.exports = router;
