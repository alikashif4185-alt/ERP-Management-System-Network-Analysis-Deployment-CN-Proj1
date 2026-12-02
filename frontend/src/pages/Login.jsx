
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Login.css";

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const response = await api.post("/v1/auth/login", {
                email,
                password
            });

            if (response.data.success) {
                navigate("/dashboard");
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <section className="login-banner">
                <div className="brand">
                    <div className="brand-icon">E</div>
                    <span>ERP Suite</span>
                </div>

                <div className="banner-content">
                    <span className="eyebrow">BUSINESS MANAGEMENT PLATFORM</span>
                    <h1>Manage your business smarter.</h1>
                    <p>
                        One integrated platform to manage employees,
                        inventory, customers and business operations.
                    </p>
                </div>

                <div className="banner-footer">
                    <span>Smart management. Better decisions.</span>
                </div>
            </section>

            <section className="login-section">
                <div className="login-card">
                    <div className="mobile-brand">ERP Suite</div>

                    <span className="login-tag">WELCOME BACK</span>
                    <h2>Sign in to your account</h2>
                    <p className="login-subtitle">
                        Enter your details to access your dashboard.
                    </p>

                    {error && (
                        <div className="login-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleLogin}>
                        <div className="form-group">
                            <label htmlFor="email">Email address</label>
                            <input
                                id="email"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="login-button"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign In"}
                            {!loading && <span>→</span>}
                        </button>
                    </form>

                    <div className="register-text">
                        Don't have an account?
                        <Link to="/register"> Create an account</Link>
                    </div>

                    <div className="login-bottom">
                        ERP Management System
                    </div>
                </div>
            </section>
        </div>
    );
}

export default Login;
