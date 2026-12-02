import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import "../components/Sidebar.css";
import "./Employees.css";

const emptyForm = {
    expense_title: "",
    category: "",
    amount: "",
    expense_date: new Date().toISOString().slice(0, 10),
    description: ""
};

function Expenses() {
    const [expenses, setExpenses] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const loadExpenses = async () => {
        try {
            const response = await api.get("/v1/expenses");
            setExpenses(response.data.expenses || []);
        } catch (error) {
            setMessage(error.response?.data?.message || "Unable to load expenses.");
        }
    };

    useEffect(() => {
        loadExpenses();
    }, []);

    const handleChange = event => {
        const { name, value } = event.target;
        setForm(current => ({ ...current, [name]: value }));
    };

    const handleSubmit = async event => {
        event.preventDefault();
        setMessage("");

        if (!form.expense_title.trim() || Number(form.amount) <= 0 || !form.expense_date) {
            setMessage("Enter a title, a valid amount, and an expense date.");
            return;
        }

        setLoading(true);

        try {
            if (editingId) {
                await api.put(`/v1/expenses/${editingId}`, form);
                setMessage("Expense updated successfully.");
            } else {
                await api.post("/v1/expenses", form);
                setMessage("Expense added successfully.");
            }

            setForm(emptyForm);
            setEditingId(null);
            await loadExpenses();
        } catch (error) {
            setMessage(error.response?.data?.message || "Unable to save expense.");
        } finally {
            setLoading(false);
        }
    };

    const editExpense = expense => {
        setEditingId(expense.expense_id);
        setForm({
            expense_title: expense.expense_title || "",
            category: expense.category || "",
            amount: expense.amount || "",
            expense_date: expense.expense_date
                ? String(expense.expense_date).slice(0, 10)
                : "",
            description: expense.description || ""
        });
        setMessage("");
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const deleteExpense = async id => {
        if (!window.confirm("Are you sure you want to delete this expense?")) return;

        try {
            await api.delete(`/v1/expenses/${id}`);
            setMessage("Expense deleted successfully.");
            if (editingId === id) {
                setEditingId(null);
                setForm(emptyForm);
            }
            await loadExpenses();
        } catch (error) {
            setMessage(error.response?.data?.message || "Unable to delete expense.");
        }
    };

    const cancelEdit = () => {
        setEditingId(null);
        setForm(emptyForm);
        setMessage("");
    };

    const filteredExpenses = expenses.filter(expense =>
        (expense.expense_title || "").toLowerCase().includes(search.toLowerCase()) ||
        (expense.category || "").toLowerCase().includes(search.toLowerCase()) ||
        (expense.description || "").toLowerCase().includes(search.toLowerCase())
    );

    const totalExpenses = expenses.reduce(
        (sum, expense) => sum + Number(expense.amount || 0), 0
    );

    return (
        <div className="employee-layout">
            <Sidebar />

            <main className="employee-content">
                <header className="employee-header">
                    <div>
                        <p className="employee-eyebrow">ERP MANAGEMENT</p>
                        <h1>Expense Management</h1>
                        <p>Record and manage business expenses.</p>
                    </div>

                    <div className="employee-total">
                        <span>Total Expenses</span>
                        <h2>Rs. {totalExpenses.toFixed(2)}</h2>
                    </div>
                </header>

                {message && <p className="employee-message">{message}</p>}

                <section className="employee-form-card">
                    <div className="employee-section-heading">
                        <h2>{editingId ? "Edit Expense" : "Add New Expense"}</h2>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="employee-form-grid">
                            <div className="employee-field">
                                <label>Expense Title</label>
                                <input name="expense_title" value={form.expense_title}
                                    onChange={handleChange} placeholder="Enter expense title" required />
                            </div>

                            <div className="employee-field">
                                <label>Category</label>
                                <input name="category" value={form.category}
                                    onChange={handleChange} placeholder="e.g. Utilities, Rent, Travel" />
                            </div>

                            <div className="employee-field">
                                <label>Amount (Rs.)</label>
                                <input name="amount" type="number" min="0.01" step="0.01"
                                    value={form.amount} onChange={handleChange}
                                    placeholder="Enter amount" required />
                            </div>

                            <div className="employee-field">
                                <label>Expense Date</label>
                                <input name="expense_date" type="date"
                                    value={form.expense_date} onChange={handleChange} required />
                            </div>

                            <div className="employee-field">
                                <label>Description</label>
                                <input name="description" value={form.description}
                                    onChange={handleChange} placeholder="Optional details" />
                            </div>
                        </div>

                        <div className="employee-form-actions">
                            <button type="submit" className="employee-primary-btn" disabled={loading}>
                                {loading ? "Saving..." : editingId ? "Update Expense" : "Add Expense"}
                            </button>

                            {editingId && (
                                <button type="button" className="employee-cancel-btn"
                                    onClick={cancelEdit}>
                                    Cancel
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section className="employee-records-card">
                    <div className="employee-records-header">
                        <h2>Expense Records ({expenses.length})</h2>
                        <input className="employee-search"
                            placeholder="Search expenses..."
                            value={search}
                            onChange={event => setSearch(event.target.value)} />
                    </div>

                    <div className="employee-table-wrapper">
                        <table className="employee-table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Category</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                    <th>Description</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredExpenses.map(expense => (
                                    <tr key={expense.expense_id}>
                                        <td>{expense.expense_title}</td>
                                        <td>{expense.category || "-"}</td>
                                        <td>Rs. {Number(expense.amount).toFixed(2)}</td>
                                        <td>{String(expense.expense_date).slice(0, 10)}</td>
                                        <td>{expense.description || "-"}</td>
                                        <td>
                                            <div className="employee-actions">
                                                <button className="employee-edit-btn"
                                                    onClick={() => editExpense(expense)}>
                                                    Edit
                                                </button>
                                                <button className="employee-delete-btn"
                                                    onClick={() => deleteExpense(expense.expense_id)}>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {filteredExpenses.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="employee-empty">
                                            No expenses found.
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

export default Expenses;
