"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../src/lib/auth";
import { api } from "../../../src/lib/api";
import Sidebar from "../../../src/components/Sidebar";

export default function AdminDashboard() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "ADMIN") return router.replace("/login");
        setUser(u);

        api.get("/admin/dashboard/stats")
            .then((res) => setStats(res.data.stats))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, [router]);

    if (!user) return null;

    const statCards = stats
        ? [
            { label: "Total Students", value: stats.students, icon: "ST", color: "#285474" },
            { label: "Total Parents", value: stats.parents, icon: "PR", color: "#858585" },
            { label: "Courses", value: stats.courses, icon: "CO", color: "#285474" },
            { label: "Assignments", value: stats.assignments, icon: "AS", color: "#903311" },
            { label: "Submissions", value: stats.submissions, icon: "SB", color: "#858585" },
            { label: "Revenue", value: `${stats.totalRevenue} EGP`, icon: "EG", color: "#903311" },
            { label: "Help Requests", value: stats.pendingRequests, icon: "HP", color: "#285474" },
        ]
        : [];

    return (
        <div className="layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <div className="section-eyebrow">Student Analytics</div>
                        <h1 className="page-title">Learning Command Center</h1>
                        <p className="page-subtitle">Welcome back, {user.name}. Monitor courses, payments, and student performance.</p>
                    </div>
                    <button className="btn btn-secondary" onClick={() => router.push("/admin/reports")}>Export Ledger</button>
                </div>

                {loading ? (
                    <div className="stats-grid">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="stat-card animate-pulse" style={{ height: 156 }} />
                        ))}
                    </div>
                ) : (
                    <div className="stats-grid">
                        {statCards.map((card) => (
                            <div key={card.label} className="stat-card">
                                <div
                                    className="stat-icon"
                                    style={{ background: `${card.color}18`, color: card.color, fontSize: 13, fontWeight: 800 }}
                                >
                                    {card.icon}
                                </div>
                                <div className="stat-value">{card.value}</div>
                                <div className="stat-label">{card.label}</div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="insight-band">
                    <div>
                        <h3 style={{ margin: "0 0 8px", fontSize: 22, fontWeight: 800 }}>Performance Workflow</h3>
                        <p style={{ margin: 0, color: "var(--text-secondary)" }}>Create content, approve payments, review submissions, and keep parents updated from one place.</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => router.push("/admin/payments")}>Review Payments</button>
                </div>

                <div className="glass-card">
                    <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 700 }}>Quick Actions</h3>
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                        <button className="btn btn-primary" onClick={() => router.push("/admin/users")}>Manage Users</button>
                        <button className="btn btn-primary" onClick={() => router.push("/admin/courses")}>Manage Courses</button>
                        <button className="btn btn-primary" onClick={() => router.push("/admin/assignments")}>Assignments</button>
                        <button className="btn btn-secondary" onClick={() => router.push("/admin/reports")}>View Reports</button>
                        <button className="btn btn-secondary" onClick={() => router.push("/admin/payments")}>Payments</button>
                    </div>
                </div>
            </main>
        </div>
    );
}
