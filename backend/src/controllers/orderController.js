const pool = require("../config/db");

const getOrders = async (req, res) => {
    try {
        const [orders] = await pool.query(`
            SELECT o.*, c.customer_name
            FROM orders o
            JOIN customers c ON o.customer_id = c.customer_id
            ORDER BY o.order_id DESC
        `);

        for (const order of orders) {
            const [items] = await pool.query(`
                SELECT oi.*, p.product_name, p.sku
                FROM order_items oi
                JOIN products p ON oi.product_id = p.product_id
                WHERE oi.order_id = ?
            `, [order.order_id]);

            order.items = items;
        }

        res.status(200).json({ success: true, orders });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve orders."
        });
    }
};

const addOrder = async (req, res) => {
    const { customer_id, items } = req.body;

    if (!customer_id || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({
            success: false,
            message: "Customer and at least one product are required."
        });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        const [customers] = await connection.query(
            "SELECT customer_id FROM customers WHERE customer_id = ?",
            [customer_id]
        );

        if (customers.length === 0) {
            await connection.rollback();
            return res.status(404).json({
                success: false,
                message: "Customer not found."
            });
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const quantity = Number(item.quantity);

            if (!Number.isInteger(quantity) || quantity <= 0) {
                throw new Error("Product quantities must be positive whole numbers.");
            }

            const [products] = await connection.query(
                `SELECT product_id, product_name, selling_price, stock_quantity
                 FROM products WHERE product_id = ? FOR UPDATE`,
                [item.product_id]
            );

            if (products.length === 0) {
                throw new Error("A selected product was not found.");
            }

            const product = products[0];

            if (Number(product.stock_quantity) < quantity) {
                throw new Error(
                    `Insufficient stock for ${product.product_name}. Available: ${product.stock_quantity}.`
                );
            }

            const unitPrice = Number(product.selling_price);
            const subtotal = unitPrice * quantity;

            totalAmount += subtotal;

            orderItems.push({
                product_id: product.product_id,
                quantity,
                unit_price: unitPrice,
                subtotal
            });
        }

        const [orderResult] = await connection.query(
            `INSERT INTO orders (customer_id, total_amount, order_status)
             VALUES (?, ?, 'Pending')`,
            [customer_id, totalAmount]
        );

        const orderId = orderResult.insertId;

        for (const item of orderItems) {
            await connection.query(
                `INSERT INTO order_items
                 (order_id, product_id, quantity, unit_price, subtotal)
                 VALUES (?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.quantity,
                    item.unit_price,
                    item.subtotal
                ]
            );

            await connection.query(
                `UPDATE products
                 SET stock_quantity = stock_quantity - ?
                 WHERE product_id = ?`,
                [item.quantity, item.product_id]
            );
        }

        await connection.commit();

        res.status(201).json({
            success: true,
            message: "Order created successfully.",
            order_id: orderId,
            total_amount: totalAmount
        });
    } catch (error) {
        await connection.rollback();
        console.error(error);

        res.status(400).json({
            success: false,
            message: error.message || "Unable to create order."
        });
    } finally {
        connection.release();
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { order_status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Completed",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(order_status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status."
            });
        }

        const [result] = await pool.query(
            "UPDATE orders SET order_status = ? WHERE order_id = ?",
            [order_status, id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Order not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Order status updated successfully."
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to update order status."
        });
    }
};

module.exports = {
    getOrders,
    addOrder,
    updateOrderStatus
};
