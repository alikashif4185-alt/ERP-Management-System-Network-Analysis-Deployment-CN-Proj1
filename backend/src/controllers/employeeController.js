
const pool = require("../config/db");
const { encrypt, decrypt } = require("../utils/encryption");

// GET: Retrieve all employees
const getEmployees = async (req, res) => {
    try {
        const [employees] = await pool.query(`
            SELECT
                e.employee_id,
                e.first_name,
                e.last_name,
                e.phone,
                e.job_title,
                e.salary,
                e.hire_date,
                e.employment_status,
                e.department_id,
                d.department_name
            FROM employees e
            LEFT JOIN departments d
            ON e.department_id = d.department_id
            ORDER BY e.employee_id DESC
        `);

        const decryptedEmployees = employees.map(employee => ({
            ...employee,
            phone: decrypt(employee.phone)
        }));

        res.status(200).json({
            success: true,
            employees: decryptedEmployees
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to retrieve employees."
        });
    }
};


// POST: Add a new employee
const addEmployee = async (req, res) => {
    try {
        const {
            first_name,
            last_name,
            department_id,
            phone,
            job_title,
            salary,
            hire_date
        } = req.body;

        if (!first_name || !last_name) {
            return res.status(400).json({
                success: false,
                message: "First name and last name are required."
            });
        }

        const encryptedPhone = phone ? encrypt(phone) : null;
        const [result] = await pool.query(
            `INSERT INTO employees
            (first_name, last_name, department_id, phone,
             job_title, salary, hire_date)
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                first_name,
                last_name,
                department_id || null,
                encryptedPhone,
                job_title || null,
                salary || null,
                hire_date || null
            ]
        );

        res.status(201).json({
            success: true,
            message: "Employee added successfully.",
            employee_id: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to add employee."
        });
    }
};


// PUT: Update employee information
const updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            first_name,
            last_name,
            department_id,
            phone,
            job_title,
            salary,
            hire_date,
            employment_status
        } = req.body;

        if (!first_name || !last_name) {
            return res.status(400).json({
                success: false,
                message: "First name and last name are required."
            });
        }

        const phoneProvided = Object.prototype.hasOwnProperty.call(req.body, "phone");
const encryptedPhone = phone ? encrypt(phone) : null;

        const [result] = await pool.query(
            `UPDATE employees SET
                first_name = ?,
                last_name = ?,
                department_id = ?,
                phone = IF(?, ?, phone),
                job_title = ?,
                salary = ?,
                hire_date = ?,
                employment_status = ?
             WHERE employee_id = ?`,
            [
                first_name,
                last_name,
                department_id || null,
                phoneProvided,
                encryptedPhone,
                job_title || null,
                salary || null,
                hire_date || null,
                employment_status || "Active",
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Employee not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Employee updated successfully."
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to update employee."
        });
    }
};


// DELETE: Remove an employee
const deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await pool.query(
            "DELETE FROM employees WHERE employee_id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Employee not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Employee deleted successfully."
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to delete employee."
        });
    }
};


module.exports = {
    getEmployees,
    addEmployee,
    updateEmployee,
    deleteEmployee
};
