const pool = require("../config/db");

const getExpenses = async (req, res) => {
    try {
        const [expenses] = await pool.query(
            "SELECT * FROM expenses ORDER BY expense_date DESC, expense_id DESC"
        );

        res.status(200).json({
            success: true,
            expenses
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve expenses."
        });
    }
};

const addExpense = async (req, res) => {
    try {
        const {
            expense_title,
            category,
            amount,
            expense_date,
            description
        } = req.body;

        if (!expense_title || !amount || !expense_date || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Title, valid amount and expense date are required."
            });
        }

        const [result] = await pool.query(
            `INSERT INTO expenses
             (expense_title, category, amount, expense_date, description)
             VALUES (?, ?, ?, ?, ?)`,
            [
                expense_title.trim(),
                category || null,
                Number(amount),
                expense_date,
                description || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Expense added successfully.",
            expense_id: result.insertId
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to add expense."
        });
    }
};

const updateExpense = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            expense_title,
            category,
            amount,
            expense_date,
            description
        } = req.body;

        if (!expense_title || !amount || !expense_date || Number(amount) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Title, valid amount and expense date are required."
            });
        }

        const [result] = await pool.query(
            `UPDATE expenses
             SET expense_title = ?, category = ?, amount = ?,
                 expense_date = ?, description = ?
             WHERE expense_id = ?`,
            [
                expense_title.trim(),
                category || null,
                Number(amount),
                expense_date,
                description || null,
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Expense not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Expense updated successfully."
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to update expense."
        });
    }
};

const deleteExpense = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            "DELETE FROM expenses WHERE expense_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Expense not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Expense deleted successfully."
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to delete expense."
        });
    }
};

module.exports = {
    getExpenses,
    addExpense,
    updateExpense,
    deleteExpense
};
