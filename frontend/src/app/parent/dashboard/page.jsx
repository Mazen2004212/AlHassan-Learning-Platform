"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../lib/auth";
import { api } from "../../../lib/api";
import Sidebar from "../../../components/Sidebar";

export default function ParentDashboard() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [dashboard, setDashboard] = useState(null);
    const [childProgress, setChildProgress] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedChild, setSelectedChild] = useState(null);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "PARENT") return router.replace("/login");
        setUser(u);

        api.get("/parent/dashboard")
            .then((res) => setDashboard(res.data.dashboard))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, [router]);

    async function viewChildProgress(profileId) {
        setSelectedChild(profileId);
        try {
            const res = await api.get(`/parent/children/${profileId}/progress`);
            setChildProgress(res.data);
        } catch { }
    }

    if (!user) return null;

    return (
        <div className="layout">
            <Sidebar role="PARENT" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Parent Dashboard</h1>
                        <p className="page-subtitle">Welcome, {user.name} — monitor your children{"'"}s progress</p>
                    </div>
                </div>

                {loading ? (
                    <div className="stats-grid">
                        {[...Array(3)].map((_, i) => <div key={i} className="stat-card animate-pulse" style={{ height: 120 }} />)}
                    </div>
                ) : dashboard ? (
                    <>
                        <div className="stats-grid">
                            <div className="stat-card">
                                <div className="stat-icon" style={{ background: "rgba(108, 92, 231, 0.15)", fontSize: 20 }}>👨‍👩‍👧</div>
                                <div className="stat-value">{dashboard.childrenCount}</div>
                                <div className="stat-label">Children</div>
                            </div>
                            <div className="stat-card">
                                <div className="stat-icon" style={{ background: "rgba(0, 184, 148, 0.15)", fontSize: 20 }}>📋</div>
                                <div className="stat-value">{dashboard.totalReports}</div>
                                <div className="stat-label">Total Reports</div>
                            </div>
                        </div>

                        {/* Children Section */}
                        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>Children</h2>
                        {dashboard.children?.length > 0 ? (
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16, marginBottom: 32 }}>
                                {dashboard.children.map((c) => (
                                    <div key={c.profileId} className="glass-card" style={{ cursor: "pointer" }} onClick={() => viewChildProgress(c.profileId)}>
                                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                            <div style={{ width: 44, height: 44, borderRadius: "50%", background: "var(--gradient-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontWeight: 700, color: "white" }}>
                                                {c.name?.[0]?.toUpperCase()}
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 600 }}>{c.name}</div>
                                                <div style={{ fontSize: 13, color: "var(--text-muted)" }}>Click to view progress</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state" style={{ padding: 24 }}>
                                <p className="empty-state-text">No children linked to your account</p>
                            </div>
                        )}

                        {/* Child Progress Detail */}
                        {selectedChild && childProgress && (
                            <div className="glass-card" style={{ marginBottom: 24 }}>
                                <h3 style={{ marginBottom: 16, fontSize: 18, fontWeight: 600 }}>📊 Progress Details</h3>

                                {childProgress.progress?.length > 0 ? (
                                    <>
                                        <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Video Progress</h4>
                                        {childProgress.progress.map((p) => (
                                            <div key={p.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)" }}>
                                                <div>
                                                    <div style={{ fontWeight: 500, fontSize: 14 }}>{p.session?.title}</div>
                                                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{p.session?.course?.title}</div>
                                                </div>
                                                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                    <div className="progress-bar" style={{ width: 80 }}>
                                                        <div className="progress-fill" style={{ width: `${p.progressPercent}%` }} />
                                                    </div>
                                                    <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{p.progressPercent}%</span>
                                                </div>
                                            </div>
                                        ))}
                                    </>
                                ) : <p style={{ color: "var(--text-muted)", fontSize: 14 }}>No video progress yet</p>}

                                {childProgress.submissions?.length > 0 && (
                                    <div style={{ marginTop: 20 }}>
                                        <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>Assignments</h4>
                                        {childProgress.submissions.map((s) => (
                                            <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--border)", fontSize: 14 }}>
                                                <div>
                                                    <span style={{ fontWeight: 500 }}>{s.assignment?.title}</span>
                                                    <span style={{ color: "var(--text-muted)", marginLeft: 8 }}>({s.assignment?.course?.title})</span>
                                                </div>
                                                {s.grade != null ? (
                                                    <span className="badge badge-success">Grade: {s.grade}/100</span>
                                                ) : (
                                                    <span className="badge badge-warning">Pending</span>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Recent Reports */}
                        {dashboard.recentReports?.length > 0 && (
                            <>
                                <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>Recent Reports</h2>
                                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                    {dashboard.recentReports.map((r) => (
                                        <div key={r.id} className="glass-card">
                                            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                                                <span style={{ fontWeight: 600 }}>{r.student?.user?.name}</span>
                                                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Week of {new Date(r.weekStart).toLocaleDateString()}</span>
                                            </div>
                                            <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)" }}>{r.summary}</p>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </>
                ) : (
                    <div className="empty-state">
                        <div className="empty-state-icon">📊</div>
                        <p className="empty-state-text">Could not load dashboard</p>
                    </div>
                )}
            </main>
        </div>
    );
}
