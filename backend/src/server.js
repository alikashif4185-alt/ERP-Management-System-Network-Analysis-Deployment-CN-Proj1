const os = require("os");
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/authRoutes");
const authMiddleware = require("./middleware/authMiddleware");

const employeeRoutes = require("./routes/employeeRoutes");
const productRoutes = require("./routes/productRoutes");
const customerRoutes = require("./routes/customerRoutes");
const supplierRoutes = require("./routes/supplierRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const orderRoutes = require("./routes/orderRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const reportRoutes = require("./routes/reportRoutes");
const adminRoutes = require("./routes/adminRoutes");

const pool = require("./config/db");

const app = express();

// Security and middleware
app.use(helmet());

const allowedOrigins = (
    process.env.FRONTEND_URL || "http://localhost:5173"
).split(",").map(origin => origin.trim());

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

// API Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/employees", employeeRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/customers", customerRoutes);
app.use("/api/v1/suppliers", supplierRoutes);
app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/expenses", expenseRoutes);
app.use("/api/v1/reports", reportRoutes);
app.use("/api/v1/admin", adminRoutes);

// Home route
app.get("/", (req, res) => {
    res.status(200).send("ERP Management System API is running!");
});

// Health check
app.get("/api/v1/health", async (req, res) => {
    let databaseReachable = false;

    try {
        await pool.query("SELECT 1");
        databaseReachable = true;
    } catch (error) {
        console.error("Health check database error:", error.message);
    }

    const interfaces = os.networkInterfaces();

    let backendIP = "127.0.0.1";

    for (const interfaceName of Object.keys(interfaces)) {
        const addresses = interfaces[interfaceName] || [];

        const ipv4 = addresses.find(address =>
            address.family === "IPv4" && !address.internal
        );

        if (ipv4) {
            backendIP = ipv4.address;
            break;
        }
    }

res.status(databaseReachable ? 200 : 503).json({
    success: databaseReachable,
    backend_hostname: os.hostname(),
    backend_ip: backendIP,
    database_reachable: databaseReachable
});   
});

// Database connection test
app.get("/api/db-test", async (req, res) => {
    try {
        const [rows] = await pool.query("SHOW TABLES");

        res.status(200).json({
            success: true,
            message: "Database connected successfully!",
            tables: rows
        });

    } catch (error) {
        console.error("Database error:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed"
        });
    }
});

// Dashboard
app.get("/api/v1/dashboard", authMiddleware, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to ERP Dashboard!",
        user: {
            userId: req.user.userId,
            roleId: req.user.roleId
        }
    });
});

// Dashboard statistics
app.get("/api/v1/dashboard/stats", authMiddleware, async (req, res) => {
    try {
        const [employees] = await pool.query(
            "SELECT COUNT(*) AS total FROM employees"
        );

        const [products] = await pool.query(
            "SELECT COUNT(*) AS total FROM products"
        );

        const [customers] = await pool.query(
            "SELECT COUNT(*) AS total FROM customers"
        );

        const [orders] = await pool.query(
            "SELECT COUNT(*) AS total FROM orders"
        );

        res.status(200).json({
            success: true,
            stats: {
                employees: employees[0].total,
                products: products[0].total,
                customers: customers[0].total,
                orders: orders[0].total
            }
        });

    } catch (error) {
        console.error("Dashboard statistics error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to load dashboard statistics."
        });
    }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`ERP Server running on port ${PORT}`);
});







