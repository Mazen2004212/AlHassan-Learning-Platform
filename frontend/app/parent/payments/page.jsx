"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../src/lib/auth";
import { api } from "../../../src/lib/api";
import Sidebar from "../../../src/components/Sidebar";

export default function ParentPaymentsPage() {
    const router = useRouter();
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "PARENT") return router.replace("/login");
        api.get("/parent/payments").then((res) => setPayments(res.data.payments)).catch(() => { }).finally(() => setLoading(false));
    }, [router]);

    return (
        <div className="layout">
            <Sidebar role="PARENT" />
            <main className="main-content">
                <div className="page-header"><div><h1 className="page-title">Payments</h1><p className="page-subtitle">View payment history and receipt references</p></div></div>
                <div className="data-table-wrapper">
                    <table className="data-table">
                        <thead><tr><th>Receipt</th><th>Course</th><th>Amount</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
                        <tbody>
                            {loading ? <tr><td colSpan={6} style={{ textAlign: "center", padding: 40 }}>Loading...</td></tr>
                                : payments.length === 0 ? <tr><td colSpan={6} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No payments yet</td></tr>
                                    : payments.map((p) => (
                                        <tr key={p.id}>
                                            <td style={{ fontFamily: "monospace" }}>{p.id.slice(-8).toUpperCase()}</td>
                                            <td>{p.course?.title || "No course"}</td>
                                            <td style={{ fontWeight: 600 }}>{p.amount} EGP</td>
                                            <td>{p.method || "None"}</td>
                                            <td><span className={`badge ${p.status === "PAID" ? "badge-success" : p.status === "PENDING" ? "badge-warning" : "badge-danger"}`}>{p.status}</span></td>
                                            <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
}
