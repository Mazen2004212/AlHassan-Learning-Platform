"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../src/lib/auth";
import { api } from "../../../src/lib/api";
import Sidebar from "../../../src/components/Sidebar";
import Modal from "../../../src/components/Modal";

export default function AdminPaymentsPage() {
    const router = useRouter();
    const [payments, setPayments] = useState([]);
    const [users, setUsers] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState({ userId: "", courseId: "", amount: "", method: "CASH", status: "PAID" });

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "ADMIN") return router.replace("/login");
        fetchData();
    }, [router]);

    async function fetchData() {
        setLoading(true);
        try {
            const [paymentRes, userRes, courseRes] = await Promise.all([
                api.get("/admin/payments"),
                api.get("/admin/users"),
                api.get("/admin/courses"),
            ]);
            setPayments(paymentRes.data.payments);
            setUsers(userRes.data.users.filter((u) => u.role !== "ADMIN"));
            setCourses(courseRes.data.courses);
        } catch { }
        setLoading(false);
    }

    async function createPayment(e) {
        e.preventDefault();
        try {
            await api.post("/admin/payments", {
                userId: form.userId,
                courseId: form.courseId || undefined,
                amount: parseInt(form.amount),
                method: form.method,
                status: form.status,
            });
            setShowModal(false);
            setForm({ userId: "", courseId: "", amount: "", method: "CASH", status: "PAID" });
            fetchData();
        } catch { }
    }

    async function approvePayment(id) {
        try {
            await api.put(`/admin/payments/${id}/approve`);
            fetchData();
        } catch { }
    }

    async function rejectPayment(id) {
        if (!confirm("Reject this payment?")) return;
        try {
            await api.put(`/admin/payments/${id}/reject`);
            fetchData();
        } catch { }
    }

    const totalPaid = payments.filter((p) => p.status === "PAID").reduce((sum, p) => sum + p.amount, 0);
    const pendingCount = payments.filter((p) => p.status === "PENDING").length;

    return (
        <div className="layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header">
                    <div><h1 className="page-title">Payments</h1><p className="page-subtitle">Approve cash payments and unlock paid courses</p></div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Payment</button>
                </div>

                <div className="stats-grid" style={{ marginBottom: 24 }}>
                    <div className="stat-card"><div className="stat-value">{totalPaid} EGP</div><div className="stat-label">Total Revenue</div></div>
                    <div className="stat-card"><div className="stat-value">{payments.length}</div><div className="stat-label">Transactions</div></div>
                    <div className="stat-card"><div className="stat-value">{pendingCount}</div><div className="stat-label">Pending Review</div></div>
                </div>

                <div className="data-table-wrapper">
                    <table className="data-table">
                        <thead><tr><th>Receipt</th><th>User</th><th>Course</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>
                        <tbody>
                            {loading ? <tr><td colSpan={8} style={{ textAlign: "center", padding: 40 }}>Loading...</td></tr>
                                : payments.length === 0 ? <tr><td colSpan={8} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No payments yet</td></tr>
                                    : payments.map((payment) => (
                                        <tr key={payment.id}>
                                            <td style={{ fontFamily: "monospace" }}>{payment.id.slice(-8).toUpperCase()}</td>
                                            <td>
                                                <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>{payment.user?.name}</div>
                                                <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{payment.user?.email}</div>
                                            </td>
                                            <td>{payment.course?.title || "No course"}</td>
                                            <td style={{ fontWeight: 700 }}>{payment.amount} EGP</td>
                                            <td>{payment.method || "None"}</td>
                                            <td><span className={`badge ${payment.status === "PAID" ? "badge-success" : payment.status === "PENDING" ? "badge-warning" : "badge-danger"}`}>{payment.status}</span></td>
                                            <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
                                            <td>
                                                {payment.status === "PENDING" ? (
                                                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                                        <button className="btn btn-primary btn-sm" onClick={() => approvePayment(payment.id)}>Approve</button>
                                                        <button className="btn btn-danger btn-sm" onClick={() => rejectPayment(payment.id)}>Reject</button>
                                                    </div>
                                                ) : payment.status === "PAID" && payment.courseId ? "Access unlocked" : "No action"}
                                            </td>
                                        </tr>
                                    ))}
                        </tbody>
                    </table>
                </div>

                {showModal && (
                    <Modal title="Add Payment" onClose={() => setShowModal(false)}>
                        <form onSubmit={createPayment}>
                            <div className="form-group"><label className="form-label">User</label><select className="form-select" value={form.userId} onChange={(e) => setForm({ ...form, userId: e.target.value })} required><option value="">Select user...</option>{users.map((u) => <option key={u.id} value={u.id}>{u.name} - {u.email}</option>)}</select></div>
                            <div className="form-group"><label className="form-label">Course</label><select className="form-select" value={form.courseId} onChange={(e) => {
                                const course = courses.find((c) => c.id === e.target.value);
                                setForm({ ...form, courseId: e.target.value, amount: course?.price != null ? String(course.price) : form.amount });
                            }}><option value="">No course</option>{courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></div>
                            <div className="form-group"><label className="form-label">Amount</label><input className="form-input" type="number" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required /></div>
                            <div className="form-group"><label className="form-label">Method</label><select className="form-select" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}><option value="CASH">Cash</option><option value="CARD">Visa/Card</option><option value="TRANSFER">Transfer</option></select></div>
                            <div className="form-group"><label className="form-label">Status</label><select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option value="PAID">Paid</option><option value="PENDING">Pending</option><option value="FAILED">Failed</option></select></div>
                            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}><button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button><button className="btn btn-primary">Save</button></div>
                        </form>
                    </Modal>
                )}
            </main>
        </div>
    );
}
