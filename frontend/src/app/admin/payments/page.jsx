"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../lib/auth";
import { api } from "../../../lib/api";
import Sidebar from "../../../components/Sidebar";

export default function AdminPaymentsPage() {
    const router = useRouter();
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "ADMIN") return router.replace("/login");
        fetchPayments();
    }, [router]);

    async function fetchPayments() {
        setLoading(true);
        try {
            const res = await api.get("/admin/payments");
            setPayments(res.data.payments);
        } catch { }
        setLoading(false);
    }

    const totalPaid = payments.filter((p) => p.status === "PAID").reduce((s, p) => s + p.amount, 0);

    return (
        <div className="layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Payments</h1>
                        <p className="page-subtitle">Track all transactions</p>
                    </div>
                </div>

                <div className="stats-grid" style={{ marginBottom: 24 }}>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: "rgba(0, 184, 148, 0.15)", fontSize: 20 }}>💰</div>
                        <div className="stat-value">{totalPaid} EGP</div>
                        <div className="stat-label">Total Revenue</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: "rgba(108, 92, 231, 0.15)", fontSize: 20 }}>📊</div>
                        <div className="stat-value">{payments.length}</div>
                        <div className="stat-label">Total Transactions</div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon" style={{ background: "rgba(253, 203, 110, 0.15)", fontSize: 20 }}>⏳</div>
                        <div className="stat-value">{payments.filter((p) => p.status === "PENDING").length}</div>
                        <div className="stat-label">Pending</div>
                    </div>
                </div>

                <div className="data-table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Email</th>
                                <th>Amount</th>
                                <th>Method</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={6} style={{ textAlign: "center", padding: 40 }}>Loading...</td></tr>
                            ) : payments.length === 0 ? (
                                <tr><td colSpan={6} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No payments yet</td></tr>
                            ) : (
                                payments.map((p) => (
                                    <tr key={p.id}>
                                        <td style={{ fontWeight: 500, color: "var(--text-primary)" }}>{p.user?.name}</td>
                                        <td>{p.user?.email}</td>
                                        <td style={{ fontWeight: 600 }}>{p.amount} EGP</td>
                                        <td>{p.method || "—"}</td>
                                        <td>
                                            <span className={`badge ${p.status === "PAID" ? "badge-success" : p.status === "PENDING" ? "badge-warning" : "badge-danger"}`}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
}
