"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../src/lib/auth";
import { api } from "../../../src/lib/api";
import Sidebar from "../../../src/components/Sidebar";
import Modal from "../../../src/components/Modal";

export default function AdminReportsPage() {
    const router = useRouter();
    const [reports, setReports] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [err, setErr] = useState("");
    const [form, setForm] = useState({ studentId: "", weekStart: "", summary: "" });

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "ADMIN") return router.replace("/login");
        fetchData();
    }, [router]);

    async function fetchData() {
        setLoading(true);
        try {
            const [reportRes, userRes] = await Promise.all([api.get("/admin/reports"), api.get("/admin/users?role=STUDENT")]);
            setReports(reportRes.data.reports);
            setStudents(userRes.data.users.filter((u) => u.studentProfile?.id));
        } catch { }
        setLoading(false);
    }

    async function createReport(e) {
        e.preventDefault();
        setErr("");
        try {
            await api.post("/admin/reports", {
                studentId: form.studentId,
                weekStart: new Date(form.weekStart).toISOString(),
                summary: form.summary,
            });
            setShowModal(false);
            setForm({ studentId: "", weekStart: "", summary: "" });
            fetchData();
        } catch (e) {
            setErr(e?.response?.data?.message || "Failed to generate report. Make sure the student is linked to a parent.");
        }
    }

    return (
        <div className="layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header">
                    <div><h1 className="page-title">Weekly Reports</h1><p className="page-subtitle">Generate and review performance reports for parents</p></div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Generate Report</button>
                </div>
                <div className="data-table-wrapper">
                    <table className="data-table">
                        <thead><tr><th>Student</th><th>Parent</th><th>Week</th><th>Summary</th><th>Created</th></tr></thead>
                        <tbody>
                            {loading ? <tr><td colSpan={5} style={{ textAlign: "center", padding: 40 }}>Loading...</td></tr>
                                : reports.length === 0 ? <tr><td colSpan={5} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No reports generated yet</td></tr>
                                    : reports.map((r) => (
                                        <tr key={r.id}>
                                            <td style={{ fontWeight: 500, color: "var(--text-primary)" }}>{r.student?.user?.name}</td>
                                            <td>{r.parent?.user?.name}</td>
                                            <td>{new Date(r.weekStart).toLocaleDateString()}</td>
                                            <td style={{ maxWidth: 380, whiteSpace: "normal" }}>{r.summary}</td>
                                            <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                        </tbody>
                    </table>
                </div>

                {showModal && (
                    <Modal title="Generate Weekly Report" onClose={() => setShowModal(false)}>
                        <form onSubmit={createReport}>
                            <div className="form-group"><label className="form-label">Student</label><select className="form-select" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} required><option value="">Select student...</option>{students.map((s) => <option key={s.id} value={s.studentProfile.id}>{s.name} - {s.email}</option>)}</select></div>
                            <div className="form-group"><label className="form-label">Week Start</label><input className="form-input" type="date" value={form.weekStart} onChange={(e) => setForm({ ...form, weekStart: e.target.value })} required /></div>
                            <div className="form-group"><label className="form-label">Summary</label><textarea className="form-textarea" value={form.summary} onChange={(e) => setForm({ ...form, summary: e.target.value })} required /></div>
                            {err && <div className="alert alert-error">{err}</div>}
                            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}><button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary">Generate</button></div>
                        </form>
                    </Modal>
                )}
            </main>
        </div>
    );
}
