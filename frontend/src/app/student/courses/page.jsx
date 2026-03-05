"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../lib/auth";
import { api } from "../../../lib/api";
import Sidebar from "../../../components/Sidebar";

export default function StudentCoursesPage() {
    const router = useRouter();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "STUDENT") return router.replace("/login");
        fetchCourses();
    }, [router]);

    async function fetchCourses() {
        setLoading(true);
        try {
            const res = await api.get("/student/courses");
            setCourses(res.data.courses);
        } catch { }
        setLoading(false);
    }

    return (
        <div className="layout">
            <Sidebar role="STUDENT" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Browse Courses</h1>
                        <p className="page-subtitle">Explore available math courses</p>
                    </div>
                </div>

                {loading ? (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
                        {[...Array(4)].map((_, i) => <div key={i} className="glass-card animate-pulse" style={{ height: 200 }} />)}
                    </div>
                ) : courses.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📚</div>
                        <p className="empty-state-text">No courses available yet</p>
                    </div>
                ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
                        {courses.map((c) => (
                            <div key={c.id} className="glass-card" style={{ cursor: "pointer" }} onClick={() => router.push(`/student/courses/${c.id}`)}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                    <h3 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>{c.title}</h3>
                                    {c.price != null && <span className="badge badge-success">{c.price === 0 ? "Free" : `${c.price} EGP`}</span>}
                                </div>
                                {c.description && <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 8 }}>{c.description}</p>}
                                <div style={{ display: "flex", gap: 16, marginTop: 16, fontSize: 13, color: "var(--text-muted)" }}>
                                    <span>📹 {c._count?.sessions || 0} sessions</span>
                                    <span>📝 {c._count?.assignments || 0} assignments</span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
