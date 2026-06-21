"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "../../src/lib/api";

const inputStyle = { minHeight: 56, paddingLeft: 46, borderRadius: 12 };
const selectStyle = { minHeight: 56, borderRadius: 12 };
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

export default function SignupPage() {
    const router = useRouter();
    const [form, setForm] = useState({ name: "", email: "", password: "", role: "STUDENT" });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [err, setErr] = useState("");

    async function onSubmit(e) {
        e.preventDefault();
        setLoading(true);
        setMessage("");
        setErr("");

        try {
            await api.post("/auth/register", form);
            setMessage("Account created. You can sign in now.");
            setTimeout(() => router.push("/login"), 900);
        } catch (e) {
            setErr(e?.response?.data?.message || "Signup failed");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 48, background: "var(--bg-dark)" }}>
            <div style={{ width: "min(1180px, 100%)", minHeight: 760, display: "grid", gridTemplateColumns: "1fr 1fr", background: "#fff", boxShadow: "0 28px 80px rgba(40, 84, 116, 0.18)", overflow: "hidden", border: "1px solid rgba(40, 84, 116, 0.12)" }}>
                <section style={{ padding: "48px 72px", display: "flex", flexDirection: "column", justifyContent: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 48 }}>
                        <div style={{ width: 48, height: 48, borderRadius: 12, background: "rgba(40, 84, 116, 0.08)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <Image src="/alhassan-logo.png" alt="Al-Hassan Team" width={42} height={42} style={{ objectFit: "contain" }} />
                        </div>
                        <div style={{ fontSize: 24, fontWeight: 800, color: "var(--primary)" }}>Al-Hassan Team</div>
                    </div>

                    <h1 style={{ fontSize: 34, fontWeight: 800, color: "#0D1117", margin: "0 0 12px" }}>Create Account.</h1>
                    <p style={{ fontSize: 16, lineHeight: 1.75, color: "#38464F", margin: "0 0 28px" }}>Join the platform as a student or parent and start following the learning journey.</p>

                    <form onSubmit={onSubmit}>
                        <div className="form-group">
                            <label className="form-label">Full Name</label>
                            <div style={{ position: "relative" }}>
                                <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--primary)", fontWeight: 800 }}>N</span>
                                <input className="form-input" style={inputStyle} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter your name" required />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Email</label>
                            <div style={{ position: "relative" }}>
                                <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--primary)", fontWeight: 800 }}>@</span>
                                <input className="form-input" style={inputStyle} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Enter your email" required />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Password</label>
                            <div style={{ position: "relative" }}>
                                <span style={{ position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: "var(--primary)", fontWeight: 800 }}>*</span>
                                <input className="form-input" style={inputStyle} type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Create a password" minLength={6} required />
                            </div>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Account Type</label>
                            <select className="form-select" style={selectStyle} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                                <option value="STUDENT">Student</option>
                                <option value="PARENT">Parent</option>
                            </select>
                        </div>

                        {message && <div className="alert alert-success">{message}</div>}
                        {err && <div className="alert alert-error">{err}</div>}

                        <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: "100%", minHeight: 56, borderRadius: 12, background: "linear-gradient(135deg, #285474, #903311)" }}>
                            {loading ? "Creating..." : "Sign Up"}
                        </button>
                    </form>

                    <div style={{ marginTop: 24, textAlign: "center", color: "#38464F", fontSize: 14 }}>
                        Already have an account? <Link className="auth-link" href="/login">Sign In</Link>
                    </div>
                </section>

                <section style={{ position: "relative", padding: 72, background: "linear-gradient(145deg, #063F47 0%, #0A4E59 52%, #285474 100%)", color: "#fff", display: "flex", flexDirection: "column", justifyContent: "center", overflow: "hidden" }}>
                    <div style={{ position: "absolute", inset: 0, backgroundImage: "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)", backgroundSize: "54px 54px", opacity: 0.35 }} />
                    <div style={{ position: "relative", zIndex: 1 }}>
                        <h2 style={{ maxWidth: 560, fontSize: 46, lineHeight: 1.25, fontWeight: 800, margin: "0 0 26px", letterSpacing: "-0.02em" }}>Build a Measurable Math Learning Path</h2>
                        <p style={{ maxWidth: 520, fontSize: 20, lineHeight: 1.7, color: "rgba(255,255,255,0.84)" }}>Courses, assignments, progress tracking, parent reports, and payments in one focused system.</p>
                        <div style={{ marginTop: 34, display: "grid", gap: 14 }}>
                            <div style={chipStyle}>progress + practice = mastery</div>
                            <div style={chipStyle}>weekly reports - clearer goals</div>
                            <div style={chipStyle}>paid access protects course content</div>
                        </div>
                    </div>
                    <div style={{ position: "relative", zIndex: 1, marginTop: 80, display: "flex", gap: 18, flexWrap: "wrap", color: "rgba(255,255,255,0.74)", fontSize: 13, letterSpacing: 1.2, textTransform: "uppercase" }}>
                        <span>Lessons</span>
                        <span>Assignments</span>
                        <span>Reports</span>
                        <span>Payments</span>
                    </div>
                </section>
            </div>
        </div>
    );
}
