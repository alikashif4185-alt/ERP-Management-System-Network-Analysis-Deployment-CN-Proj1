const pool = require("../config/db");

// GET: Retrieve all categories
const getCategories = async (req, res) => {
    try {
        const [categories] = await pool.query(
            "SELECT * FROM categories ORDER BY category_name ASC"
        );

        res.status(200).json({
            success: true,
            categories
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve categories."
        });
    }
};

// POST: Add a category
const addCategory = async (req, res) => {
    try {
        const { category_name, description } = req.body;

        if (!category_name || !category_name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required."
            });
        }

        const [result] = await pool.query(
            "INSERT INTO categories (category_name, description) VALUES (?, ?)",
            [category_name.trim(), description || null]
        );

        res.status(201).json({
            success: true,
            message: "Category added successfully.",
            category_id: result.insertId
        });
    } catch (error) {
        console.error(error);

        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                success: false,
                message: "This category already exists."
            });
        }

        res.status(500).json({
            success: false,
            message: "Unable to add category."
        });
    }
};

module.exports = {
    getCategories,
    addCategory
};
