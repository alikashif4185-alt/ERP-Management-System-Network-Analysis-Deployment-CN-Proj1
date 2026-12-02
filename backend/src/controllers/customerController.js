
const pool = require("../config/db");

// GET: Fetch all customers
const getCustomers = async (req, res) => {
  try {
    const [customers] = await pool.query(
      "SELECT * FROM customers ORDER BY customer_id DESC"
    );

    res.status(200).json({
      success: true,
      customers
    });
  } catch (error) {
    console.error("Get customers error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch customers"
    });
  }
};

// POST: Add a new customer
const addCustomer = async (req, res) => {
  try {
    const { customer_name, email, phone, address } = req.body;

    if (!customer_name || !customer_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required"
      });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address"
      });
    }

    const [result] = await pool.query(
      `INSERT INTO customers
       (customer_name, email, phone, address)
       VALUES (?, ?, ?, ?)`,
      [
        customer_name.trim(),
        email || null,
        phone || null,
        address || null
      ]
    );

    res.status(201).json({
      success: true,
      message: "Customer added successfully",
      customer_id: result.insertId
    });
  } catch (error) {
    console.error("Add customer error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This email is already registered"
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to add customer"
    });
  }
};

// PUT: Update a customer
const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { customer_name, email, phone, address } = req.body;

    if (!customer_name || !customer_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Customer name is required"
      });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address"
      });
    }

    const [existing] = await pool.query(
      "SELECT customer_id FROM customers WHERE customer_id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    await pool.query(
      `UPDATE customers
       SET customer_name = ?, email = ?, phone = ?, address = ?
       WHERE customer_id = ?`,
      [
        customer_name.trim(),
        email || null,
        phone || null,
        address || null,
        id
      ]
    );

    res.status(200).json({
      success: true,
      message: "Customer updated successfully"
    });
  } catch (error) {
    console.error("Update customer error:", error);

    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        success: false,
        message: "This email is already registered"
      });
    }

    res.status(500).json({
      success: false,
      message: "Failed to update customer"
    });
  }
};

// DELETE: Delete a customer
const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "DELETE FROM customers WHERE customer_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Customer not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Customer deleted successfully"
    });
  } catch (error) {
    console.error("Delete customer error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete customer"
    });
  }
};

module.exports = {
  getCustomers,
  addCustomer,
  updateCustomer,
  deleteCustomer
};
