"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../src/lib/auth";
import { api } from "../../../src/lib/api";
import Sidebar from "../../../src/components/Sidebar";
import Modal from "../../../src/components/Modal";

export default function AdminSubscriptionsPage() {
    const router = useRouter();
    const [subscriptions, setSubscriptions] = useState([]);
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ userId: "", courseId: "", endDate: "" });

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "ADMIN") return router.replace("/login");
        fetchData();
    }, [router]);

    async function fetchData() {
        setLoading(true);
        try {
            const [subRes, userRes, courseRes] = await Promise.all([
                api.get("/admin/subscriptions"),
                api.get("/admin/users?role=STUDENT"),
                api.get("/admin/courses"),
            ]);
            setSubscriptions(subRes.data.subscriptions);
            setStudents(userRes.data.users);
            setCourses(courseRes.data.courses);
        } catch { }
        setLoading(false);
    }

    async function enroll(e) {
        e.preventDefault();
        try {
            await api.post("/admin/subscriptions", {
                userId: form.userId,
                courseId: form.courseId,
                endDate: form.endDate ? new Date(form.endDate).toISOString() : undefined,
            });
            setShowModal(false);
            setForm({ userId: "", courseId: "", endDate: "" });
            fetchData();
        } catch { }
    }

    async function updateStatus(id, status) {
        try {
            await api.put(`/admin/subscriptions/${id}`, { status });
            fetchData();
        } catch { }
    }

    async function remove(id) {
        if (!confirm("Remove this subscription?")) return;
        try {
            await api.delete(`/admin/subscriptions/${id}`);
            fetchData();
        } catch { }
    }

    return (
        <div className="layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header">
                    <div><h1 className="page-title">Subscriptions</h1><p className="page-subtitle">Enroll students in courses and manage access</p></div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Enroll Student</button>
                </div>

                <div className="data-table-wrapper">
                    <table className="data-table">
                        <thead><tr><th>Student</th><th>Email</th><th>Course</th><th>Status</th><th>Start</th><th>End</th><th>Actions</th></tr></thead>
                        <tbody>
                            {loading ? <tr><td colSpan={7} style={{ textAlign: "center", padding: 40 }}>Loading...</td></tr>
                                : subscriptions.length === 0 ? <tr><td colSpan={7} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No subscriptions yet</td></tr>
                                    : subscriptions.map((s) => (
                                        <tr key={s.id}>
                                            <td style={{ fontWeight: 600, color: "var(--text-primary)" }}>{s.user?.name}</td>
                                            <td>{s.user?.email}</td>
                                            <td>{s.course?.title}</td>
                                            <td><span className={`badge ${s.status === "ACTIVE" ? "badge-success" : s.status === "EXPIRED" ? "badge-warning" : "badge-danger"}`}>{s.status}</span></td>
                                            <td>{new Date(s.startDate).toLocaleDateString()}</td>
                                            <td>{s.endDate ? new Date(s.endDate).toLocaleDateString() : "Open"}</td>
                                            <td>
                                                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                                    <button className="btn btn-secondary btn-sm" onClick={() => updateStatus(s.id, "ACTIVE")}>Active</button>
                                                    <button className="btn btn-secondary btn-sm" onClick={() => updateStatus(s.id, "EXPIRED")}>Expire</button>
                                                    <button className="btn btn-danger btn-sm" onClick={() => remove(s.id)}>Remove</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                        </tbody>
                    </table>
                </div>

                {showModal && (
                    <Modal title="Enroll Student" onClose={() => setShowModal(false)}>
                        <form onSubmit={enroll}>
                            <div className="form-group"><label className="form-label">Student</label><select className="form-select" value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} required><option value="">Select student...</option>{students.map((s) => <option key={s.id} value={s.id}>{s.name} - {s.email}</option>)}</select></div>
                            <div className="form-group"><label className="form-label">Course</label><select className="form-select" value={form.courseId} onChange={(e) => setForm({ ...form, courseId: e.target.value })} required><option value="">Select course...</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
                            <div className="form-group"><label className="form-label">End Date</label><input className="form-input" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></div>
                            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}><button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary">Enroll</button></div>
                        </form>
                    </Modal>
                )}
            </main>
        </div>
    );
}
