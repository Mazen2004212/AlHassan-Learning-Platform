"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../src/lib/auth";
import { api } from "../../../src/lib/api";
import Sidebar from "../../../src/components/Sidebar";
import Modal from "../../../src/components/Modal";

export default function AdminLiveSessionsPage() {
    const router = useRouter();
    const [sessions, setSessions] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState("");
    const [form, setForm] = useState({ courseId: "", title: "", scheduledAt: "", meetingUrl: "" });

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "ADMIN") return router.replace("/login");
        fetchData();
    }, [router]);

    async function fetchData() {
        setLoading(true);
        try {
            const [liveRes, courseRes] = await Promise.all([api.get("/admin/live-sessions"), api.get("/admin/courses")]);
            setSessions(liveRes.data.sessions);
            setCourses(courseRes.data.courses);
        } catch { }
        setLoading(false);
    }

    async function createSession(e) {
        e.preventDefault();
        setErr("");
        setSaving(true);
        try {
            await api.post("/admin/live-sessions", {
                courseId: form.courseId,
                title: form.title,
                scheduledAt: new Date(form.scheduledAt).toISOString(),
                meetingUrl: form.meetingUrl || undefined,
            });
            setShowModal(false);
            setForm({ courseId: "", title: "", scheduledAt: "", meetingUrl: "" });
            fetchData();
        } catch (e) {
            setErr(e?.response?.data?.message || "Failed to create live session");
        }
        setSaving(false);
    }

    async function setStatus(id, status) {
        try {
            await api.put(`/admin/live-sessions/${id}`, { status });
            fetchData();
        } catch { }
    }

    async function deleteSession(id) {
        if (!confirm("Delete this live session?")) return;
        try {
            await api.delete(`/admin/live-sessions/${id}`);
            fetchData();
        } catch { }
    }

    return (
        <div className="layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header">
                    <div><h1 className="page-title">Live Sessions</h1><p className="page-subtitle">Schedule online classes and update class status</p></div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Schedule Session</button>
                </div>

                <div className="data-table-wrapper">
                    <table className="data-table">
                        <thead><tr><th>Title</th><th>Course</th><th>Scheduled</th><th>Meeting</th><th>Status</th><th>Actions</th></tr></thead>
                        <tbody>
                            {loading ? <tr><td colSpan={6} style={{ textAlign: "center", padding: 40 }}>Loading...</td></tr>
                                : sessions.length === 0 ? <tr><td colSpan={6} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No live sessions scheduled</td></tr>
                                    : sessions.map((s) => (
                                        <tr key={s.id}>
                                            <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>{s.title}</td>
                                            <td>{s.course?.title}</td>
                                            <td>{new Date(s.scheduledAt).toLocaleString()}</td>
                                            <td>{s.meetingUrl ? <a href={s.meetingUrl} target="_blank" rel="noopener">Open link</a> : "None"}</td>
                                            <td><span className={`badge ${s.status === "LIVE" ? "badge-success" : s.status === "COMPLETED" ? "badge-info" : "badge-warning"}`}>{s.status}</span></td>
                                            <td>
                                                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                                    <button className="btn btn-secondary btn-sm" onClick={() => setStatus(s.id, "LIVE")}>Live</button>
                                                    <button className="btn btn-secondary btn-sm" onClick={() => setStatus(s.id, "COMPLETED")}>Done</button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => deleteSession(s.id)}>Delete</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                        </tbody>
                    </table>
                </div>

                {showModal && (
                    <Modal title="Schedule Live Session" onClose={() => setShowModal(false)}>
                        <form onSubmit={createSession}>
                            <div className="form-group"><label className="form-label">Course</label><select className="form-select" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} required><option value="">Select course...</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
                            <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
                            <div className="form-group"><label className="form-label">Scheduled At</label><input className="form-input" type="datetime-local" value={form.scheduledAt} onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })} required /></div>
                            <div className="form-group"><label className="form-label">Meeting URL</label><input className="form-input" type="url" value={form.meetingUrl} onChange={(e) => setForm({ ...form, meetingUrl: e.target.value })} placeholder="https://..." /></div>
                            {err && <div className="alert alert-error">{err}</div>}
                            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}><button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Schedule"}</button></div>
                        </form>
                    </Modal>
                )}
            </main>
        </div>
    );
}
