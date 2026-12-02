import { useEffect, useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import "../components/Sidebar.css";
import "./Employees.css";

function Reports() {
    const [report, setReport] = useState(null);
    const [message, setMessage] = useState("");

    useEffect(() => {
        const loadReports = async () => {
            try {
                const response = await api.get("/v1/reports");
                setReport(response.data);
            } catch (error) {
                setMessage(error.response?.data?.message || "Unable to load reports.");
            }
        };

        loadReports();
    }, []);

    const money = value =>
        `Rs. ${Number(value || 0).toLocaleString("en-PK", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;

    const summary = report?.summary;

    return (
        <div className="employee-layout">
            <Sidebar />

            <main className="employee-content">
                <header className="employee-header">
                    <div>
                        <p className="employee-eyebrow">ERP MANAGEMENT</p>
                        <h1>Reports & Analytics</h1>
                        <p>Business performance and financial overview.</p>
                    </div>
                </header>

                {message && <p className="employee-message">{message}</p>}

                {!report && !message && <p>Loading reports...</p>}

                {summary && (
                    <>
                        <section className="employee-form-card">
                            <div className="employee-section-heading">
                                <h2>Financial Overview</h2>
                            </div>

                            <div className="employee-form-grid">
                                <div className="employee-total">
                                    <span>Completed Orders</span>
                                    <h2>{summary.total_orders}</h2>
                                </div>
                                <div className="employee-total">
                                    <span>Total Revenue</span>
                                    <h2>{money(summary.total_revenue)}</h2>
                                </div>
                                <div className="employee-total">
                                    <span>Total Expenses</span>
                                    <h2>{money(summary.total_expenses)}</h2>
                                </div>
                                <div className="employee-total">
                                    <span>Cost of Goods Sold</span>
                                    <h2>{money(summary.total_cost)}</h2>
                                </div>
                                <div className="employee-total">
                                    <span>Gross Profit</span>
                                    <h2>{money(summary.gross_profit)}</h2>
                                </div>
                                <div className="employee-total">
                                    <span>Net Profit</span>
                                    <h2>{money(summary.net_profit)}</h2>
                                </div>
                            </div>
                        </section>

                        <section className="employee-records-card">
                            <div className="employee-records-header">
                                <h2>Monthly Sales (Last 12 Months)</h2>
                            </div>

                            <div className="employee-table-wrapper">
                                <table className="employee-table">
                                    <thead>
                                        <tr>
                                            <th>Month</th>
                                            <th>Completed Orders</th>
                                            <th>Revenue</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {report.monthly_sales.map(row => (
                                            <tr key={row.month}>
                                                <td>{row.month}</td>
                                                <td>{row.orders}</td>
                                                <td>{money(row.revenue)}</td>
                                            </tr>
                                        ))}
                                        {report.monthly_sales.length === 0 && (
                                            <tr>
                                                <td colSpan="3" className="employee-empty">
                                                    No completed sales yet.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section className="employee-records-card">
                            <div className="employee-records-header">
                                <h2>Expenses by Category</h2>
                            </div>

                            <div className="employee-table-wrapper">
                                <table className="employee-table">
                                    <thead>
                                        <tr>
                                            <th>Category</th>
                                            <th>Total Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {report.expense_categories.map((row, index) => (
                                            <tr key={index}>
                                                <td>{row.category}</td>
                                                <td>{money(row.total)}</td>
                                            </tr>
                                        ))}
                                        {report.expense_categories.length === 0 && (
                                            <tr>
                                                <td colSpan="2" className="employee-empty">
                                                    No expenses recorded.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section className="employee-records-card">
                            <div className="employee-records-header">
                                <h2>Order Status Summary</h2>
                            </div>

                            <div className="employee-table-wrapper">
                                <table className="employee-table">
                                    <thead>
                                        <tr>
                                            <th>Status</th>
                                            <th>Number of Orders</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {report.order_statuses.map(row => (
                                            <tr key={row.order_status}>
                                                <td>{row.order_status}</td>
                                                <td>{row.total}</td>
                                            </tr>
                                        ))}
                                        {report.order_statuses.length === 0 && (
                                            <tr>
                                                <td colSpan="2" className="employee-empty">
                                                    No orders recorded.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <section className="employee-records-card">
                            <div className="employee-records-header">
                                <h2>Low Stock Alerts ({summary.low_stock_count})</h2>
                            </div>

                            <div className="employee-table-wrapper">
                                <table className="employee-table">
                                    <thead>
                                        <tr>
                                            <th>Product</th>
                                            <th>SKU</th>
                                            <th>Current Stock</th>
                                            <th>Reorder Level</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {report.low_stock_products.map(product => (
                                            <tr key={product.product_id}>
                                                <td>{product.product_name}</td>
                                                <td>{product.sku}</td>
                                                <td>{product.stock_quantity}</td>
                                                <td>{product.reorder_level}</td>
                                            </tr>
                                        ))}
                                        {report.low_stock_products.length === 0 && (
                                            <tr>
                                                <td colSpan="4" className="employee-empty">
                                                    All products have sufficient stock.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    </>
                )}
            </main>
        </div>
    );
}

export default Reports;
