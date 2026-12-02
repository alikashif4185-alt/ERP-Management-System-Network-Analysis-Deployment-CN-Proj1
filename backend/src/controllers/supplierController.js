const pool = require("../config/db");

// GET: Fetch all suppliers
const getSuppliers = async (req, res) => {
  try {
    const [suppliers] = await pool.query(
      "SELECT * FROM suppliers ORDER BY supplier_id DESC"
    );

    res.status(200).json({ success: true, suppliers });
  } catch (error) {
    console.error("Get suppliers error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch suppliers"
    });
  }
};

// POST: Add a new supplier
const addSupplier = async (req, res) => {
  try {
    const { supplier_name, email, phone, address } = req.body;

    if (!supplier_name || !supplier_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Supplier name is required"
      });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address"
      });
    }

    const [result] = await pool.query(
      `INSERT INTO suppliers
       (supplier_name, email, phone, address)
       VALUES (?, ?, ?, ?)`,
      [supplier_name.trim(), email || null, phone || null, address || null]
    );

    res.status(201).json({
      success: true,
      message: "Supplier added successfully",
      supplier_id: result.insertId
    });
  } catch (error) {
    console.error("Add supplier error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add supplier"
    });
  }
};

// PUT: Update a supplier
const updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;
    const { supplier_name, email, phone, address } = req.body;

    if (!supplier_name || !supplier_name.trim()) {
      return res.status(400).json({
        success: false,
        message: "Supplier name is required"
      });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address"
      });
    }

    const [existing] = await pool.query(
      "SELECT supplier_id FROM suppliers WHERE supplier_id = ?",
      [id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found"
      });
    }

    await pool.query(
      `UPDATE suppliers
       SET supplier_name = ?, email = ?, phone = ?, address = ?
       WHERE supplier_id = ?`,
      [supplier_name.trim(), email || null, phone || null, address || null, id]
    );

    res.status(200).json({
      success: true,
      message: "Supplier updated successfully"
    });
  } catch (error) {
    console.error("Update supplier error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update supplier"
    });
  }
};

// DELETE: Delete a supplier
const deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      "DELETE FROM suppliers WHERE supplier_id = ?",
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Supplier deleted successfully"
    });
  } catch (error) {
    console.error("Delete supplier error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete supplier"
    });
  }
};

module.exports = {
  getSuppliers,
  addSupplier,
  updateSupplier,
  deleteSupplier
};
