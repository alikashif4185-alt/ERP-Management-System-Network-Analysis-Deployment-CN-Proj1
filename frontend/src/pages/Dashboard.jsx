
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import "../components/Sidebar.css";
import "./Dashboard.css";

function Dashboard() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Statistics state must be inside the component
    const [stats, setStats] = useState({
        employees: 0,
        products: 0,
        customers: 0,
        orders: 0
    });

    const navigate = useNavigate();

    useEffect(() => {
        const getDashboard = async () => {
            try {
                const response = await api.get("/v1/dashboard");
                setUser(response.data.user);

                const statsResponse = await api.get("/v1/dashboard/stats");
                setStats(statsResponse.data.stats);

            } catch (error) {
                console.log("Dashboard loading failed:", error);
                navigate("/");
            } finally {
                setLoading(false);
            }
        };

        getDashboard();
    }, [navigate]);

    const handleLogout = async () => {
        try {
            await api.post("/v1/auth/logout")
            navigate("/");
        } catch (error) {
            console.log("Logout failed:", error);
        }
    };

    if (loading) {
        return <h2>Loading Dashboard...</h2>;
    }

    return (
        <div style={{ display: "flex", minHeight: "100vh" }}>
            <Sidebar />

            <main className="dashboard-content">

                <div className="dashboard-header">
                    <div>
                        <h1>ERP Management System</h1>
                        <p>Welcome to your business overview.</p>
                    </div>

                    <button onClick={handleLogout}>
                        Logout
                    </button>
                </div>

                <h2>Dashboard Overview</h2>

                <div className="dashboard-cards">

                    <div className="stat-card">
                        <h3>Total Employees</h3>
                        <h2>{stats.employees}</h2>
                    </div>

                    <div className="stat-card">
                        <h3>Total Products</h3>
                        <h2>{stats.products}</h2>
                    </div>

                    <div className="stat-card">
                        <h3>Total Customers</h3>
                        <h2>{stats.customers}</h2>
                    </div>

                    <div className="stat-card">
                        <h3>Total Orders</h3>
                        <h2>{stats.orders}</h2>
                    </div>

                </div>

                {user && (
                    <p style={{ marginTop: "30px" }}>
                        Logged-in User ID: {user.userId}
                    </p>
                )}

            </main>
        </div>
    );
}

export default Dashboard;
