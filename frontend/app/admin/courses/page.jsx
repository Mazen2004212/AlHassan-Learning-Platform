"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../src/lib/auth";
import { api } from "../../../src/lib/api";
import Sidebar from "../../../src/components/Sidebar";
import Modal from "../../../src/components/Modal";

export default function AdminCoursesPage() {
    const router = useRouter();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showSessionModal, setShowSessionModal] = useState(null);
    const [form, setForm] = useState({ title: "", description: "", price: "" });
    const [sessionForm, setSessionForm] = useState({ title: "", sourceType: "link", videoUrl: "", videoFile: null, durationSeconds: "" });
    const [err, setErr] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "ADMIN") return router.replace("/login");
        fetchCourses();
    }, [router]);

    async function fetchCourses() {
        setLoading(true);
        try { const res = await api.get("/admin/courses"); setCourses(res.data.courses); } catch { }
        setLoading(false);
    }

    async function handleCreate(e) {
        e.preventDefault(); setErr(""); setSaving(true);
        try {
            await api.post("/admin/courses", { title: form.title, description: form.description || undefined, price: form.price ? parseInt(form.price) : undefined });
            setShowModal(false); setForm({ title: "", description: "", price: "" }); fetchCourses();
        } catch (e) { setErr(e?.response?.data?.message || "Failed to create course"); }
        setSaving(false);
    }

    async function handleAddSession(e) {
        e.preventDefault(); setErr(""); setSaving(true);
        try {
            const formData = new FormData();
            formData.append("title", sessionForm.title);
            if (sessionForm.durationSeconds) formData.append("durationSeconds", sessionForm.durationSeconds);
            if (sessionForm.sourceType === "upload") {
                if (!sessionForm.videoFile) throw new Error("Please select a video file");
                formData.append("video", sessionForm.videoFile);
            } else {
                formData.append("videoUrl", sessionForm.videoUrl);
            }

            await api.post(`/admin/courses/${showSessionModal}/sessions`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setShowSessionModal(null); setSessionForm({ title: "", sourceType: "link", videoUrl: "", videoFile: null, durationSeconds: "" }); fetchCourses();
        } catch (e) { setErr(e?.response?.data?.message || "Failed to add session"); }
        setSaving(false);
    }

    async function handleDelete(id) {
        if (!confirm("Delete this course and all its sessions?")) return;
        setErr("");
        try {
            await api.delete(`/admin/courses/${id}`);
            fetchCourses();
        } catch (e) {
            setErr(e?.response?.data?.message || "Failed to delete course");
        }
    }

    return (
        <div className="layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header">
                    <div><h1 className="page-title">Courses</h1><p className="page-subtitle">Manage courses and recorded sessions</p></div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Course</button>
                </div>
                {err && <div className="alert alert-error">{err}</div>}

                {loading ? (
                    <div className="stats-grid">{[...Array(4)].map((_, i) => <div key={i} className="stat-card animate-pulse" style={{ height: 180 }} />)}</div>
                ) : courses.length === 0 ? (
                    <div className="empty-state"><div className="empty-state-icon">📚</div><p className="empty-state-text">No courses yet</p><button className="btn btn-primary" onClick={() => setShowModal(true)}>Create Your First Course</button></div>
                ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))", gap: 20 }}>
                        {courses.map((c) => (
                            <div key={c.id} className="glass-card">
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                    <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>{c.title}</h3>
                                    {c.price != null && <span className="badge badge-success">{c.price} EGP</span>}
                                </div>
                                {c.description && <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 8 }}>{c.description}</p>}
                                <div style={{ display: "flex", gap: 16, marginTop: 16, fontSize: 13, color: "var(--text-muted)" }}>
                                    <span>📹 {c._count?.sessions || 0} sessions</span>
                                    <span>📝 {c._count?.assignments || 0} assignments</span>
                                    <span>👥 {c._count?.subscriptions || 0} enrolled</span>
                                </div>
                                <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
                                    <button className="btn btn-secondary btn-sm" onClick={() => setShowSessionModal(c.id)}>+ Add Session</button>
                                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>Delete</button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {showModal && (
                    <Modal title="Create New Course" onClose={() => setShowModal(false)}>
                        <form onSubmit={handleCreate}>
                            <div className="form-group"><label className="form-label">Course Title</label><input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
                            <div className="form-group"><label className="form-label">Description</label><textarea className="form-textarea" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
                            <div className="form-group"><label className="form-label">Price (EGP)</label><input className="form-input" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0 = Free" /></div>
                            {err && <div className="alert alert-error">{err}</div>}
                            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}><button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Creating..." : "Create Course"}</button></div>
                        </form>
                    </Modal>
                )}

                {showSessionModal && (
                    <Modal title="Add Recorded Session" onClose={() => setShowSessionModal(null)}>
                        <form onSubmit={handleAddSession}>
                            <div className="form-group"><label className="form-label">Session Title</label><input className="form-input" value={sessionForm.title} onChange={(e) => setSessionForm({ ...sessionForm, title: e.target.value })} required /></div>
                            <div className="form-group">
                                <label className="form-label">Video Source</label>
                                <div style={{ display: "flex", gap: 8 }}>
                                    <button type="button" className={`btn ${sessionForm.sourceType === "link" ? "btn-primary" : "btn-secondary"}`} onClick={() => setSessionForm({ ...sessionForm, sourceType: "link", videoFile: null })}>External Link</button>
                                    <button type="button" className={`btn ${sessionForm.sourceType === "upload" ? "btn-primary" : "btn-secondary"}`} onClick={() => setSessionForm({ ...sessionForm, sourceType: "upload", videoUrl: "" })}>Upload Video</button>
                                </div>
                            </div>
                            {sessionForm.sourceType === "link" ? (
                                <div className="form-group"><label className="form-label">Video URL</label><input className="form-input" type="url" value={sessionForm.videoUrl} onChange={(e) => setSessionForm({ ...sessionForm, videoUrl: e.target.value })} required placeholder="YouTube, Drive, Vimeo, or any video link" /></div>
                            ) : (
                                <div className="form-group"><label className="form-label">Video File</label><input className="form-input" type="file" accept="video/*" onChange={(e) => setSessionForm({ ...sessionForm, videoFile: e.target.files?.[0] || null })} required /></div>
                            )}
                            <div className="form-group"><label className="form-label">Duration (seconds)</label><input className="form-input" type="number" value={sessionForm.durationSeconds} onChange={(e) => setSessionForm({ ...sessionForm, durationSeconds: e.target.value })} placeholder="e.g. 3600" /></div>
                            {err && <div className="alert alert-error">{err}</div>}
                            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}><button type="button" className="btn btn-secondary" onClick={() => setShowSessionModal(null)}>Cancel</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Adding..." : "Add Session"}</button></div>
                        </form>
                    </Modal>
                )}
            </main>
        </div>
    );
}
