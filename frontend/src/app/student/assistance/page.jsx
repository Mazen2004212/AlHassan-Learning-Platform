"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../lib/auth";
import { api } from "../../../lib/api";
import Sidebar from "../../../components/Sidebar";

export default function StudentAssistancePage() {
    const router = useRouter();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ topic: "", message: "" });
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "STUDENT") return router.replace("/login");
        fetchRequests();
    }, [router]);

    async function fetchRequests() {
        setLoading(true);
        try {
            const res = await api.get("/student/assistance-requests");
            setRequests(res.data.requests);
        } catch { }
        setLoading(false);
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setSaving(true);
        try {
            await api.post("/student/assistance-requests", form);
            setForm({ topic: "", message: "" });
            setShowForm(false);
            fetchRequests();
        } catch { }
        setSaving(false);
    }

    return (
        <div className="layout">
            <Sidebar role="STUDENT" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Get Help</h1>
                        <p className="page-subtitle">Request assistance from your teacher</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
                        {showForm ? "Cancel" : "+ New Request"}
                    </button>
                </div>

                {showForm && (
                    <div className="glass-card" style={{ marginBottom: 24 }}>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label className="form-label">Topic</label>
                                <input className="form-input" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} required placeholder="e.g. Algebra equations" />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Message</label>
                                <textarea className="form-textarea" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} required placeholder="Describe what you need help with..." />
                            </div>
                            <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Sending..." : "Send Request"}</button>
                        </form>
                    </div>
                )}

                {loading ? (
                    <div className="animate-pulse" style={{ height: 200 }} />
                ) : requests.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">🆘</div>
                        <p className="empty-state-text">No help requests yet</p>
                        <button className="btn btn-primary" onClick={() => setShowForm(true)}>Ask for Help</button>
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                        {requests.map((r) => (
                            <div key={r.id} className="glass-card">
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                    <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{r.topic}</h3>
                                    <span className={`badge ${r.status === "RESOLVED" ? "badge-success" : r.status === "IN_PROGRESS" ? "badge-warning" : "badge-info"}`}>
                                        {r.status}
                                    </span>
                                </div>
                                <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 8 }}>{r.message}</p>
                                {r.adminReply && (
                                    <div style={{ marginTop: 12, padding: 12, background: "var(--bg-input)", borderRadius: 8, borderLeft: "3px solid var(--primary)" }}>
                                        <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 4 }}>Teacher's Reply:</div>
                                        <p style={{ margin: 0, fontSize: 14, color: "var(--text-primary)" }}>{r.adminReply}</p>
                                    </div>
                                )}
                                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 8 }}>{new Date(r.createdAt).toLocaleString()}</div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
