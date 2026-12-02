
const pool = require("../config/db");

// GET: Retrieve all products
const getProducts = async (req, res) => {
    try {
        const [products] = await pool.query(`
            SELECT
                p.product_id,
                p.category_id,
                p.product_name,
                p.sku,
                p.description,
                p.purchase_price,
                p.selling_price,
                p.stock_quantity,
                p.reorder_level,
                c.category_name
            FROM products p
            LEFT JOIN categories c
            ON p.category_id = c.category_id
            ORDER BY p.product_id DESC
        `);

        res.status(200).json({
            success: true,
            products
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve products."
        });
    }
};


// POST: Add a product
const addProduct = async (req, res) => {
    try {
        const {
            category_id,
            product_name,
            sku,
            description,
            purchase_price,
            selling_price,
            stock_quantity,
            reorder_level
        } = req.body;

        if (!product_name || !sku || selling_price === undefined ||
            selling_price === "") {
            return res.status(400).json({
                success: false,
                message: "Product name, SKU and selling price are required."
            });
        }

        const [result] = await pool.query(
            `INSERT INTO products
            (category_id, product_name, sku, description,
             purchase_price, selling_price, stock_quantity, reorder_level)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                category_id || null,
                product_name,
                sku,
                description || null,
                purchase_price || 0,
                selling_price,
                stock_quantity ?? 0,
                reorder_level ?? 5
            ]
        );

        res.status(201).json({
            success: true,
            message: "Product added successfully.",
            product_id: result.insertId
        });

    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "This SKU already exists."
            });
        }

        res.status(500).json({
            success: false,
            message: "Unable to add product."
        });
    }
};


// PUT: Update a product
const updateProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            category_id,
            product_name,
            sku,
            description,
            purchase_price,
            selling_price,
            stock_quantity,
            reorder_level
        } = req.body;

        if (!product_name || !sku || selling_price === undefined ||
            selling_price === "") {
            return res.status(400).json({
                success: false,
                message: "Product name, SKU and selling price are required."
            });
        }

        const [result] = await pool.query(
            `UPDATE products SET
                category_id = ?,
                product_name = ?,
                sku = ?,
                description = ?,
                purchase_price = ?,
                selling_price = ?,
                stock_quantity = ?,
                reorder_level = ?
             WHERE product_id = ?`,
            [
                category_id || null,
                product_name,
                sku,
                description || null,
                purchase_price || 0,
                selling_price,
                stock_quantity ?? 0,
                reorder_level ?? 5,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully."
        });

    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "This SKU already exists."
            });
        }

        res.status(500).json({
            success: false,
            message: "Unable to update product."
        });
    }
};


// DELETE: Remove a product
const deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            "DELETE FROM products WHERE product_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deleted successfully."
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to delete product."
        });
    }
};

module.exports = {
    getProducts,
    addProduct,
    updateProduct,
    deleteProduct
};
