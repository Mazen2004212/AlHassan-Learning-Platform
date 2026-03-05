"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../lib/auth";
import { api } from "../../../lib/api";
import Sidebar from "../../../components/Sidebar";

export default function ParentReportsPage() {
    const router = useRouter();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "PARENT") return router.replace("/login");
        fetchReports();
    }, [router]);

    async function fetchReports() {
        setLoading(true);
        try {
            const res = await api.get("/parent/reports");
            setReports(res.data.reports);
        } catch { }
        setLoading(false);
    }

    return (
        <div className="layout">
            <Sidebar role="PARENT" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Weekly Reports</h1>
                        <p className="page-subtitle">Performance reports from the teacher</p>
                    </div>
                </div>

                {loading ? (
                    <div className="animate-pulse" style={{ height: 300 }} />
                ) : reports.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📋</div>
                        <p className="empty-state-text">No reports available yet</p>
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        {reports.map((r) => (
                            <div key={r.id} className="glass-card">
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                                    <div>
                                        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{r.student?.user?.name}</h3>
                                        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                                            Week of {new Date(r.weekStart).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                                        Generated {new Date(r.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>{r.summary}</p>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
