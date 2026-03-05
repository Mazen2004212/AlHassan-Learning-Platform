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
            { label: "Total Students", value: stats.students, icon: "🎓", color: "#6C5CE7" },
            { label: "Total Parents", value: stats.parents, icon: "👨‍👩‍👧", color: "#00CEC9" },
            { label: "Courses", value: stats.courses, icon: "📚", color: "#FD79A8" },
            { label: "Assignments", value: stats.assignments, icon: "📝", color: "#FDCB6E" },
            { label: "Submissions", value: stats.submissions, icon: "📄", color: "#00B894" },
            { label: "Revenue", value: `${stats.totalRevenue} EGP`, icon: "💰", color: "#E17055" },
            { label: "Help Requests", value: stats.pendingRequests, icon: "🆘", color: "#A29BFE" },
        ]
        : [];

    return (
        <div className="layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Dashboard</h1>
                        <p className="page-subtitle">Welcome back, {user.name} 👋</p>
                    </div>
                </div>

                {loading ? (
                    <div className="stats-grid">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="stat-card animate-pulse" style={{ height: 120 }} />
                        ))}
                    </div>
                ) : (
                    <div className="stats-grid">
                        {statCards.map((card) => (
                            <div key={card.label} className="stat-card">
                                <div
                                    className="stat-icon"
                                    style={{ background: `${card.color}20`, fontSize: 22 }}
                                >
                                    {card.icon}
                                </div>
                                <div className="stat-value">{card.value}</div>
                                <div className="stat-label">{card.label}</div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="glass-card">
                    <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 600 }}>Quick Actions</h3>
                    <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                        <button className="btn btn-primary" onClick={() => router.push("/admin/users")}>👥 Manage Users</button>
                        <button className="btn btn-primary" onClick={() => router.push("/admin/courses")}>📚 Manage Courses</button>
                        <button className="btn btn-primary" onClick={() => router.push("/admin/assignments")}>📝 Assignments</button>
                        <button className="btn btn-secondary" onClick={() => router.push("/admin/reports")}>📋 View Reports</button>
                        <button className="btn btn-secondary" onClick={() => router.push("/admin/payments")}>💳 Payments</button>
                    </div>
                </div>
            </main>
        </div>
    );
}
