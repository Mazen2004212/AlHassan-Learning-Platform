"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../lib/auth";
import { api } from "../../../lib/api";
import Sidebar from "../../../components/Sidebar";

export default function StudentDashboard() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "STUDENT") return router.replace("/login");
        setUser(u);

        api.get("/student/dashboard")
            .then((res) => setDashboard(res.data.dashboard))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, [router]);

    if (!user) return null;

    return (
        <div className="layout">
            <Sidebar role="STUDENT" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">My Dashboard</h1>
                        <p className="page-subtitle">Welcome back, {user.name} 👋</p>
                    </div>
                </div>

                {loading ? (
                    <div className="stats-grid">
                        {[...Array(4)].map((_, i) => <div key={i} className="stat-card animate-pulse" style={{ height: 120 }} />)}
                    </div>
                ) : dashboard ? (
                    <>
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-icon" style={{ background: "rgba(108, 92, 231, 0.15)", fontSize: 20 }}>📚</div>
                                <div className="stat-value">{dashboard.activeCourses}</div>
                                <div className="stat-label">Active Courses</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon" style={{ background: "rgba(253, 121, 168, 0.15)", fontSize: 20 }}>📝</div>
                                <div className="stat-value">{dashboard.pendingAssignments}</div>
                                <div className="stat-label">Pending Assignments</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon" style={{ background: "rgba(0, 206, 201, 0.15)", fontSize: 20 }}>🆘</div>
                                <div className="stat-value">{dashboard.openRequests}</div>
                                <div className="stat-label">Open Help Requests</div>
                            </div>
                        </div>

                        {dashboard.recentProgress?.length > 0 && (
                            <div className="glass-card" style={{ marginTop: 24 }}>
                                <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 600 }}>Recent Activity</h3>
                                {dashboard.recentProgress.map((p) => (
                                    <div key={p.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                                        <div>
                                            <div style={{ fontWeight: 500 }}>{p.session?.title}</div>
                                            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Last watched {new Date(p.lastWatchedAt).toLocaleDateString()}</div>
                                        </div>
                                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                            <div className="progress-bar" style={{ width: 100 }}>
                                                <div className="progress-fill" style={{ width: `${p.progressPercent}%` }} />
                                            </div>
                                            <span style={{ fontSize: 13, color: "var(--text-secondary)", minWidth: 40 }}>{p.progressPercent}%</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
                            <button className="btn btn-primary" onClick={() => router.push("/student/courses")}>📚 Browse Courses</button>
                            <button className="btn btn-secondary" onClick={() => router.push("/student/assignments")}>📝 My Assignments</button>
                        </div>
                    </>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">📊</div>
                        <p className="empty-state-text">Could not load dashboard data</p>
                    </div>
                )}
            </main>
        </div>
    );
}
