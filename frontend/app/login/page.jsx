"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../src/lib/api";
import { saveAuth } from "../../src/lib/auth";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [err, setErr] = useState("");

    async function onSubmit(e) {
        e.preventDefault();
        setErr("");
        setLoading(true);

        try {
            const res = await api.post("/auth/login", { email, password });
            const { token, user } = res.data;

            saveAuth(token, user);

            if (user.role === "ADMIN") router.push("/admin/dashboard");
            else if (user.role === "STUDENT") router.push("/student/dashboard");
            else if (user.role === "PARENT") router.push("/parent/dashboard");
            else router.push("/login");
        } catch (e) {
            setErr(e?.response?.data?.message || "Login failed");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(135deg, #0F0F1A 0%, #1A1A2E 40%, #16213E 100%)",
                position: "relative",
                overflow: "hidden",
            }}
        >
            <div
                style={{
                    position: "absolute",
                    width: 400,
                    height: 400,
                    borderRadius: "50%",
                    background: "rgba(108, 92, 231, 0.08)",
                    top: -100,
                    right: -100,
                    filter: "blur(60px)",
                }}
            />
            <div
                style={{
                    position: "absolute",
                    width: 300,
                    height: 300,
                    borderRadius: "50%",
                    background: "rgba(253, 121, 168, 0.06)",
                    bottom: -80,
                    left: -80,
                    filter: "blur(60px)",
                }}
            />

            <form
                onSubmit={onSubmit}
                style={{
                    width: 420,
                    padding: 40,
                    background: "rgba(26, 26, 46, 0.85)",
                    backdropFilter: "blur(20px)",
                    border: "1px solid var(--border)",
                    borderRadius: 20,
                    boxShadow: "0 8px 40px rgba(0, 0, 0, 0.4)",
                    position: "relative",
                    zIndex: 1,
                    animation: "slideUp 0.5s ease",
                }}
            >
                <div style={{ textAlign: "center", marginBottom: 32 }}>
                    <div
                        style={{
                            fontSize: 32,
                            fontWeight: 800,
                            background: "linear-gradient(135deg, #6C5CE7, #A29BFE)",
                            WebkitBackgroundClip: "text",
                            WebkitTextFillColor: "transparent",
                            marginBottom: 8,
                        }}
                    >
                        🎓 MathHub
                    </div>
                    <p style={{ color: "var(--text-secondary)", fontSize: 14 }}>
                        Sign in to your learning platform
                    </p>
                </div>

                <div className="form-group">
                    <label className="form-label">Email Address</label>
                    <input
                        className="form-input"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                    />
                </div>

                <div className="form-group">
                    <label className="form-label">Password</label>
                    <input
                        className="form-input"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                    />
                </div>

                {err && <div className="alert alert-error">{err}</div>}

                <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary"
                    style={{
                        width: "100%",
                        padding: "14px",
                        fontSize: 16,
                        marginTop: 8,
                        borderRadius: 12,
                    }}
                >
                    {loading ? "Signing in..." : "Sign In"}
                </button>
            </form>
        </div>
    );
}
