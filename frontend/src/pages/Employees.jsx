
import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import "../components/Sidebar.css";
import "./Employees.css";

const initialForm = {
    first_name: "",
    last_name: "",
    department_id: "",
    phone: "",
    job_title: "",
    salary: "",
    hire_date: ""
};

function Employees() {
    const [employees, setEmployees] = useState([]);
    const [message, setMessage] = useState("");
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [form, setForm] = useState(initialForm);

    const fetchEmployees = async () => {
        try {
            const response = await api.get("/v1/employees");
            setEmployees(response.data.employees || []);
        } catch (error) {
            setMessage("Unable to load employees. Please login first.");
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, []);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleEdit = (employee) => {
        setEditingId(employee.employee_id);

        setForm({
            first_name: employee.first_name || "",
            last_name: employee.last_name || "",
            department_id: employee.department_id || "",
            phone: employee.phone || "",
            job_title: employee.job_title || "",
            salary: employee.salary || "",
            hire_date: employee.hire_date
                ? employee.hire_date.substring(0, 10)
                : ""
        });

        setMessage("Editing employee. Update the fields below.");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const employeeData = {
            ...form,
            department_id: form.department_id || null,
            salary: form.salary || null
        };

        try {
            if (editingId) {
                await api.put(
                    `/v1/employees/${editingId}`,
                    employeeData
                );
                setMessage("Employee updated successfully!");
            } else {
                await api.post("/v1/employees", employeeData);
                setMessage("Employee added successfully!");
            }

            setEditingId(null);
            setForm(initialForm);
            await fetchEmployees();

        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to save employee."
            );
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this employee?")) {
            return;
        }

        try {
            await api.delete(`/v1/employees/${id}`);
            setMessage("Employee deleted successfully!");
            await fetchEmployees();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to delete employee."
            );
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(initialForm);
        setMessage("");
    };

    const filteredEmployees = employees.filter((employee) => {
        const fullName =
            `${employee.first_name} ${employee.last_name}`.toLowerCase();

        return (
            fullName.includes(search.toLowerCase()) ||
            (employee.job_title || "").toLowerCase().includes(search.toLowerCase()) ||
            (employee.department_name || "").toLowerCase().includes(search.toLowerCase())
        );
    });

    return (
        <div className="employee-layout">
            <Sidebar />

            <main className="employee-content">
                <div className="employee-header">
                    <div>
                        <span className="employee-eyebrow">
                            HUMAN RESOURCE MANAGEMENT
                        </span>
                        <h1>Employee Management</h1>
                        <p>Manage your employees and their information.</p>
                    </div>

                    <div className="employee-total">
                        <span>Total Employees</span>
                        <strong>{employees.length}</strong>
                    </div>
                </div>

                {message && (
                    <div className="employee-message">
                        {message}
                    </div>
                )}

                <section className="employee-form-card">
                    <div className="employee-section-heading">
                        <div>
                            <h2>{editingId ? "Update Employee" : "Add New Employee"}</h2>
                            <p>Enter the employee information below.</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="employee-form-grid">
                            <div className="employee-field">
                                <label>First Name</label>
                                <input
                                    name="first_name"
                                    placeholder="Enter first name"
                                    value={form.first_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="employee-field">
                                <label>Last Name</label>
                                <input
                                    name="last_name"
                                    placeholder="Enter last name"
                                    value={form.last_name}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="employee-field">
                                <label>Department</label>
                                <select
                                    name="department_id"
                                    value={form.department_id}
                                    onChange={handleChange}
                                >
                                    <option value="">Select Department</option>
                                    <option value="1">HR</option>
                                    <option value="2">Sales</option>
                                    <option value="3">IT</option>
                                    <option value="4">Finance</option>
                                    <option value="5">Inventory</option>
                                </select>
                            </div>

                            <div className="employee-field">
                                <label>Phone</label>
                                <input
                                    name="phone"
                                    placeholder="Enter phone number"
                                    value={form.phone}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="employee-field">
                                <label>Job Title</label>
                                <input
                                    name="job_title"
                                    placeholder="Enter job title"
                                    value={form.job_title}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="employee-field">
                                <label>Salary</label>
                                <input
                                    name="salary"
                                    type="number"
                                    min="0"
                                    placeholder="Enter salary"
                                    value={form.salary}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="employee-field">
                                <label>Hire Date</label>
                                <input
                                    name="hire_date"
                                    type="date"
                                    value={form.hire_date}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="employee-form-actions">
                            <button type="submit" className="employee-primary-btn">
                                {editingId ? "Update Employee" : "+ Add Employee"}
                            </button>

                            {editingId && (
                                <button
                                    type="button"
                                    className="employee-cancel-btn"
                                    onClick={cancelEdit}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section className="employee-records-card">
                    <div className="employee-records-header">
                        <div>
                            <h2>Employee Records</h2>
                            <p>View and manage your registered employees.</p>
                        </div>

                        <input
                            className="employee-search"
                            placeholder="Search employees..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    <div className="employee-table-wrapper">
                        <table className="employee-table">
                            <thead>
                                <tr>
                                    <th>Employee</th>
                                    <th>Department</th>
                                    <th>Job Title</th>
                                    <th>Phone</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredEmployees.map((employee) => (
                                    <tr key={employee.employee_id}>
                                        <td>
                                            <strong>
                                                {employee.first_name} {employee.last_name}
                                            </strong>
                                        </td>
                                        <td>{employee.department_name || "N/A"}</td>
                                        <td>{employee.job_title || "N/A"}</td>
                                        <td>{employee.phone || "N/A"}</td>
                                        <td>
                                            <div className="employee-actions">
                                                <button
                                                    className="employee-edit-btn"
                                                    onClick={() => handleEdit(employee)}
                                                >
                                                    Edit
                                                </button>

                                                <button
                                                    className="employee-delete-btn"
                                                    onClick={() => handleDelete(employee.employee_id)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredEmployees.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="employee-empty">
                                            No employees found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Employees;
