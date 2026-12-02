const express = require("express");
const router = express.Router();

const {
    getOrders,
    addOrder,
    updateOrderStatus
} = require("../controllers/orderController");

const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authMiddleware, getOrders);
router.post("/", authMiddleware, addOrder);
router.put("/:id/status", authMiddleware, updateOrderStatus);

module.exports = router;
