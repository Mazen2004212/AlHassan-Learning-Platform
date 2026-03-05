"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../lib/auth";
import { api } from "../../../lib/api";
import Sidebar from "../../../components/Sidebar";
import Modal from "../../../components/Modal";

export default function AdminAssignmentsPage() {
    const router = useRouter();
    const [assignments, setAssignments] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [showSubs, setShowSubs] = useState(null);
    const [subs, setSubs] = useState([]);
    const [form, setForm] = useState({ courseId: "", title: "", dueDate: "" });
    const [gradeForm, setGradeForm] = useState({});
    const [err, setErr] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "ADMIN") return router.replace("/login");
        fetchData();
    }, [router]);

    async function fetchData() {
        setLoading(true);
        try {
            const [a, c] = await Promise.all([api.get("/admin/assignments"), api.get("/admin/courses")]);
            setAssignments(a.data.assignments);
            setCourses(c.data.courses);
        } catch { }
        setLoading(false);
    }

    async function handleCreate(e) {
        e.preventDefault();
        setErr("");
        setSaving(true);
        try {
            await api.post("/admin/assignments", {
                courseId: form.courseId,
                title: form.title,
                dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
            });
            setShowModal(false);
            setForm({ courseId: "", title: "", dueDate: "" });
            fetchData();
        } catch (e) {
            setErr(e?.response?.data?.message || "Failed to create assignment");
        }
        setSaving(false);
    }

    async function viewSubmissions(assignmentId) {
        try {
            const res = await api.get(`/admin/assignments/${assignmentId}/submissions`);
            setSubs(res.data.submissions);
            setShowSubs(assignmentId);
        } catch { }
    }

    async function handleGrade(subId) {
        const g = gradeForm[subId];
        if (!g || g.grade === undefined) return;
        try {
            await api.put(`/admin/submissions/${subId}/grade`, {
                grade: parseInt(g.grade),
                feedback: g.feedback || undefined,
            });
            viewSubmissions(showSubs);
        } catch { }
    }

    return (
        <div className="layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Assignments</h1>
                        <p className="page-subtitle">Create assignments and grade student submissions</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Assignment</button>
                </div>

                <div className="data-table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Course</th>
                                <th>Due Date</th>
                                <th>Submissions</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} style={{ textAlign: "center", padding: 40 }}>Loading...</td></tr>
                            ) : assignments.length === 0 ? (
                                <tr><td colSpan={5} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No assignments yet</td></tr>
                            ) : (
                                assignments.map((a) => (
                                    <tr key={a.id}>
                                        <td style={{ fontWeight: 500, color: "var(--text-primary)" }}>{a.title}</td>
                                        <td>{a.course?.title}</td>
                                        <td>{a.dueDate ? new Date(a.dueDate).toLocaleDateString() : "—"}</td>
                                        <td><span className="badge badge-info">{a._count?.submissions || 0}</span></td>
                                        <td>
                                            <button className="btn btn-secondary btn-sm" onClick={() => viewSubmissions(a.id)}>View Submissions</button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {showModal && (
                    <Modal title="Create Assignment" onClose={() => setShowModal(false)}>
                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label className="form-label">Course</label>
                                <select className="form-select" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} required>
                                    <option value="">Select course...</option>
                                    {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                                </select>
                            </div>
                            <div className="form-group">
                                <label className="form-label">Title</label>
                                <input className="form-input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Due Date</label>
                                <input className="form-input" type="datetime-local" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
                            </div>
                            {err && <div className="alert alert-error">{err}</div>}
                            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Creating..." : "Create"}</button>
                            </div>
                        </form>
                    </Modal>
                )}

                {showSubs && (
                    <Modal title="Submissions" onClose={() => setShowSubs(null)}>
                        {subs.length === 0 ? (
                            <p style={{ color: "var(--text-muted)", textAlign: "center", padding: 20 }}>No submissions yet</p>
                        ) : (
                            subs.map((s) => (
                                <div key={s.id} style={{ padding: 16, borderBottom: "1px solid var(--border)" }}>
                                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                                        <span style={{ fontWeight: 600 }}>{s.student?.user?.name}</span>
                                        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{new Date(s.submittedAt).toLocaleString()}</span>
                                    </div>
                                    <a href={`http://localhost:4000${s.fileUrl}`} target="_blank" rel="noopener" className="btn btn-secondary btn-sm" style={{ marginBottom: 8 }}>📄 View PDF</a>
                                    {s.grade != null ? (
                                        <div><span className="badge badge-success">Grade: {s.grade}/100</span> {s.feedback && <span style={{ fontSize: 13, color: "var(--text-secondary)", marginLeft: 8 }}>{s.feedback}</span>}</div>
                                    ) : (
                                        <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                                            <input className="form-input" type="number" placeholder="Grade (0-100)" style={{ width: 120 }} value={gradeForm[s.id]?.grade || ""} onChange={(e) => setGradeForm({ ...gradeForm, [s.id]: { ...gradeForm[s.id], grade: e.target.value } })} />
                                            <input className="form-input" placeholder="Feedback" value={gradeForm[s.id]?.feedback || ""} onChange={(e) => setGradeForm({ ...gradeForm, [s.id]: { ...gradeForm[s.id], feedback: e.target.value } })} />
                                            <button className="btn btn-primary btn-sm" onClick={() => handleGrade(s.id)}>Grade</button>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </Modal>
                )}
            </main>
        </div>
    );
}
