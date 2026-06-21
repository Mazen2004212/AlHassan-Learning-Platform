"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../src/lib/api";
import { saveAuth } from "../../src/lib/auth";

const inputStyle = { minHeight: 56, paddingLeft: 46, borderRadius: 12 };
const chipStyle = {
    width: "fit-content",
    padding: "14px 18px",
    borderRadius: 16,
    background: "rgba(255,255,255,0.1)",
    borderLeft: "3px solid #903311",
    color: "rgba(255,255,255,0.9)",
    fontSize: 18,
    fontFamily: "Georgia, 'Times New Roman', serif",
};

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
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 48, background: "var(--bg-dark)" }}>
            <div style={{ width: "min(1180px, 100%)", minHeight: 720, display: "grid", gridTemplateColumns: "1fr 1fr", background: "#fff", boxShadow: "0 28px 80px rgba(40, 84, 116, 0.18)", overflow: "hidden", border: "1px solid rgba(40, 84, 116, 0.12)" }}>
                <section style={{ padding: "56px 72px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 84 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(40, 84, 116, 0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <Image src="/alhassan-logo.png" alt="Al-Hassan Team" width={42} height={42} style={{ objectFit: "contain" }} />
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 800, color: "var(--primary)" }}>Al-Hassan Team</div>
                    </div>

                    <h1 style={{ fontSize: 34, fontWeight: 800, color: "#0D1117", margin: "0 0 12px" }}>Welcome Back.</h1>
                    <p style={{ fontSize: 16, lineHeight: 1.75, color: "#38464F", margin: "0 0 30px" }}>Sign in to continue your math learning dashboard, track progress, and manage every lesson with confidence.</p>

                    <form onSubmit={onSubmit}>
                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <div style={{ position: "relative" }}>
                                <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--primary)", fontWeight: 800 }}>@</span>
                                <input className="form-input" style={inputStyle} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" required />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <div style={{ position: "relative" }}>
                                <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--primary)", fontWeight: 800 }}>*</span>
                                <input className="form-input" style={inputStyle} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
                            </div>
                        </div>

                        <div style={{ display: "flex", justifyContent: "flex-end", margin: "-4px 0 24px" }}>
                            <Link className="auth-link" href="/forgot-password">Forgot Password?</Link>
                        </div>

                        {err && <div className="alert alert-error">{err}</div>}

                        <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: "100%", minHeight: 56, borderRadius: 12, background: "#0B4E59" }}>
                            {loading ? "Signing in..." : "Sign In"}
                        </button>
                    </form>

                    <div style={{ marginTop: 28, textAlign: "center", color: "#38464F", fontSize: 14 }}>
                        Don&apos;t have an account? <Link className="auth-link" href="/signup">Sign Up</Link>
                    </div>
                </section>

                <section style={{ position: "relative", padding: 72, background: "linear-gradient(145deg, #063F47 0%, #0A4E59 52%, #285474 100%)", color: "#fff", display: "flex", flexDirection: "column", justifyContent: "center", overflow: "hidden" }}>
                    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "54px 54px", opacity: 0.35 }} />
                    <div style={{ position: "relative", zIndex: 1 }}>
                        <h2 style={{ maxWidth: 560, fontSize: 46, lineHeight: 1.25, fontWeight: 800, margin: "0 0 26px", letterSpacing: "-0.02em" }}>Master Mathematics with Structured Digital Learning</h2>
                        <p style={{ maxWidth: 520, fontSize: 20, lineHeight: 1.7, color: "rgba(255,255,255,0.84)" }}>A focused platform for lessons, assignments, payments, reports, and parent follow-up.</p>
                        <div style={{ marginTop: 34, display: "grid", gap: 14 }}>
                            <div style={chipStyle}>f(x) = ax^2 + bx + c</div>
                            <div style={chipStyle}>Integral velocity dt = distance</div>
                            <div style={chipStyle}>sin^2 theta + cos^2 theta = 1</div>
                        </div>
                    </div>
                    <div style={{ position: "relative", zIndex: 1, marginTop: 80, display: "flex", gap: 18, flexWrap: "wrap", color: "rgba(255,255,255,0.74)", fontSize: 13, letterSpacing: 1.2, textTransform: "uppercase" }}>
                        <span>Algebra</span>
                        <span>Calculus</span>
                        <span>Geometry</span>
                        <span>Statistics</span>
                    </div>
                </section>
            </div>
        </div>
    );
}
