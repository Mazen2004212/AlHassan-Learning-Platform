"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { getUser } from "../../../../lib/auth";
import { api } from "../../../../lib/api";
import Sidebar from "../../../../components/Sidebar";

export default function CourseDetailPage() {
    const router = useRouter();
    const params = useParams();
    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [commentText, setCommentText] = useState("");
    const [comments, setComments] = useState({});
    const [activeSession, setActiveSession] = useState(null);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "STUDENT") return router.replace("/login");
        fetchCourse();
    }, [router, params.id]);

    async function fetchCourse() {
        setLoading(true);
        try {
            const res = await api.get(`/student/courses/${params.id}`);
            setCourse(res.data.course);
            if (res.data.course.sessions?.length > 0) {
                setActiveSession(res.data.course.sessions[0]);
            }
        } catch { }
        setLoading(false);
    }

    async function loadComments(sessionId) {
        try {
            const res = await api.get(`/student/sessions/${sessionId}/comments`);
            setComments((prev) => ({ ...prev, [sessionId]: res.data.comments }));
        } catch { }
    }

    async function handleComment(sessionId) {
        if (!commentText.trim()) return;
        try {
            await api.post(`/student/sessions/${sessionId}/comments`, { content: commentText });
            setCommentText("");
            loadComments(sessionId);
        } catch { }
    }

    async function updateProgress(sessionId, percent) {
        try {
            await api.post(`/student/sessions/${sessionId}/progress`, { progressPercent: percent });
        } catch { }
    }

    useEffect(() => {
        if (activeSession) loadComments(activeSession.id);
    }, [activeSession]);

    if (loading) return <div className="layout"><Sidebar role="STUDENT" /><main className="main-content"><div className="animate-pulse" style={{ height: 400 }} /></main></div>;
    if (!course) return <div className="layout"><Sidebar role="STUDENT" /><main className="main-content"><div className="empty-state"><p>Course not found</p></div></main></div>;

    return (
        <div className="layout">
            <Sidebar role="STUDENT" />
            <main className="main-content">
                <button className="btn btn-secondary btn-sm" onClick={() => router.back()} style={{ marginBottom: 16 }}>← Back</button>

                <h1 className="page-title">{course.title}</h1>
                {course.description && <p style={{ color: "var(--text-secondary)", marginBottom: 24 }}>{course.description}</p>}

                <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 24 }}>
                    {/* Video Player Area */}
                    <div>
                        {activeSession ? (
                            <div className="glass-card">
                                <h3 style={{ margin: 0, fontSize: 18, fontWeight: 600, marginBottom: 12 }}>📹 {activeSession.title}</h3>
                                <div style={{ background: "var(--bg-input)", borderRadius: 12, padding: 40, textAlign: "center", marginBottom: 16 }}>
                                    <p style={{ color: "var(--text-muted)" }}>Video: <a href={activeSession.videoUrl} target="_blank" rel="noopener" style={{ color: "var(--primary-light)" }}>{activeSession.videoUrl}</a></p>
                                    {activeSession.durationSeconds && <p style={{ fontSize: 13, color: "var(--text-muted)" }}>Duration: {Math.floor(activeSession.durationSeconds / 60)} min</p>}
                                </div>

                                <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                                    {[25, 50, 75, 100].map((p) => (
                                        <button key={p} className="btn btn-secondary btn-sm" onClick={() => updateProgress(activeSession.id, p)}>
                                            Mark {p}%
                                        </button>
                                    ))}
                                </div>

                                {/* Comments */}
                                <div style={{ borderTop: "1px solid var(--border)", paddingTop: 16 }}>
                                    <h4 style={{ marginBottom: 12, fontSize: 15, fontWeight: 600 }}>💬 Comments</h4>
                                    {(comments[activeSession.id] || []).map((c) => (
                                        <div key={c.id} style={{ padding: "8px 0", borderBottom: "1px solid var(--border)" }}>
                                            <div style={{ display: "flex", justifyContent: "space-between" }}>
                                                <span style={{ fontWeight: 500, fontSize: 13 }}>{c.student?.user?.name}</span>
                                                <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{new Date(c.createdAt).toLocaleString()}</span>
                                            </div>
                                            <p style={{ margin: "4px 0 0", fontSize: 14, color: "var(--text-secondary)" }}>{c.content}</p>
                                        </div>
                                    ))}
                                    <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                                        <input className="form-input" placeholder="Write a comment..." value={commentText} onChange={(e) => setCommentText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleComment(activeSession.id)} />
                                        <button className="btn btn-primary btn-sm" onClick={() => handleComment(activeSession.id)}>Send</button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="empty-state"><p>No sessions available</p></div>
                        )}
                    </div>

                    {/* Session List Sidebar */}
                    <div>
                        <div className="glass-card" style={{ padding: 16 }}>
                            <h4 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 600 }}>Sessions ({course.sessions?.length || 0})</h4>
                            {course.sessions?.map((s, i) => (
                                <div
                                    key={s.id}
                                    onClick={() => setActiveSession(s)}
                                    style={{
                                        padding: "10px 12px",
                                        borderRadius: 8,
                                        cursor: "pointer",
                                        marginBottom: 4,
                                        background: activeSession?.id === s.id ? "rgba(108, 92, 231, 0.15)" : "transparent",
                                        color: activeSession?.id === s.id ? "var(--primary-light)" : "var(--text-secondary)",
                                        transition: "all 0.2s",
                                        fontSize: 14,
                                    }}
                                >
                                    <span style={{ marginRight: 8, opacity: 0.6 }}>{i + 1}.</span>
                                    {s.title}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
