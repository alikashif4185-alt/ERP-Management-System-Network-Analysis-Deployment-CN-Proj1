import { useState } from "react";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import "../components/Sidebar.css";
import "./ChangePassword.css";

function ChangePassword() {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setMessage("");
        setError("");

        if (newPassword.length < 8) {
            setError("New password must contain at least 8 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            setError("New password and confirmation do not match.");
            return;
        }

        if (currentPassword === newPassword) {
            setError("New password must be different from your current password.");
            return;
        }

        setLoading(true);

        try {
            const response = await api.post("/v1/auth/change-password", {
                currentPassword,
                newPassword
            });

            if (response.data.success) {
                setMessage("Your password has been changed successfully.");
                setCurrentPassword("");
                setNewPassword("");
                setConfirmPassword("");
            }
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to change password."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="employee-layout">
            <Sidebar />

            <main className="employee-content password-content">
                <header className="employee-header">
                    <div>
                        <p className="employee-eyebrow">ACCOUNT SETTINGS</p>
                        <h1>Change Password</h1>
                        <p>Update your account password to keep your account secure.</p>
                    </div>
                </header>

                <section className="password-card">
                    <div className="password-card-heading">
                        <div className="password-icon">??</div>
                        <div>
                            <h2>Security Settings</h2>
                            <p>Choose a strong password for your account.</p>
                        </div>
                    </div>

                    {message && (
                        <div className="password-alert password-success">
                            {message}
                        </div>
                    )}

                    {error && (
                        <div className="password-alert password-error">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleChangePassword}>
                        <div className="password-field">
                            <label>Current Password</label>
                            <input
                                type={showPasswords ? "text" : "password"}
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="Enter your current password"
                                required
                            />
                        </div>

                        <div className="password-field">
                            <label>New Password</label>
                            <input
                                type={showPasswords ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter your new password"
                                minLength={8}
                                required
                            />
                            <small>Password must be at least 8 characters long.</small>
                        </div>

                        <div className="password-field">
                            <label>Confirm New Password</label>
                            <input
                                type={showPasswords ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Re-enter your new password"
                                minLength={8}
                                required
                            />
                        </div>

                        <label className="password-show">
                            <input
                                type="checkbox"
                                checked={showPasswords}
                                onChange={(e) => setShowPasswords(e.target.checked)}
                            />
                            Show passwords
                        </label>

                        <button
                            type="submit"
                            className="password-submit"
                            disabled={loading}
                        >
                            {loading ? "Updating Password..." : "Update Password"}
                        </button>
                    </form>

                    <div className="password-security-note">
                        <strong>Security tip</strong>
                        <p>Use a unique password that you do not use on other websites.</p>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default ChangePassword;
