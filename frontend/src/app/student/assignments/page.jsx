"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../lib/auth";
import { api } from "../../../lib/api";
import Sidebar from "../../../components/Sidebar";

export default function StudentAssignmentsPage() {
    const router = useRouter();
    const [assignments, setAssignments] = useState([]);
    const [loading, setLoading] = useState(true);
    const fileRefs = useRef({});

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "STUDENT") return router.replace("/login");
        fetchAssignments();
    }, [router]);

    async function fetchAssignments() {
        setLoading(true);
        try {
            const res = await api.get("/student/assignments");
            setAssignments(res.data.assignments);
        } catch { }
        setLoading(false);
    }

    async function handleSubmit(assignmentId) {
        const file = fileRefs.current[assignmentId]?.files?.[0];
        if (!file) return alert("Please select a PDF file");

        const formData = new FormData();
        formData.append("file", file);

        try {
            await api.post(`/student/assignments/${assignmentId}/submit`, formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            fetchAssignments();
        } catch (e) {
            alert(e?.response?.data?.message || "Upload failed");
        }
    }

    return (
        <div className="layout">
            <Sidebar role="STUDENT" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">My Assignments</h1>
                        <p className="page-subtitle">View assignments, submit work, and check grades</p>
                    </div>
                </div>

                {loading ? (
                    <div className="animate-pulse" style={{ height: 300 }} />
                ) : assignments.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-state-icon">📝</div>
                        <p className="empty-state-text">No assignments yet</p>
                    </div>
                ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                        {assignments.map((a) => {
                            const sub = a.submissions?.[0];
                            return (
                                <div key={a.id} className="glass-card">
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                                        <div>
                                            <h3 style={{ margin: 0, fontSize: 17, fontWeight: 600 }}>{a.title}</h3>
                                            <p style={{ fontSize: 13, color: "var(--text-muted)", margin: "4px 0 0" }}>Course: {a.course?.title}</p>
                                        </div>
                                        <div style={{ textAlign: "right" }}>
                                            {a.dueDate && <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Due: {new Date(a.dueDate).toLocaleDateString()}</div>}
                                            {sub ? (
                                                <span className={`badge ${sub.grade != null ? "badge-success" : "badge-warning"}`}>
                                                    {sub.grade != null ? `Grade: ${sub.grade}/100` : "Submitted — Pending Grade"}
                                                </span>
                                            ) : (
                                                <span className="badge badge-danger">Not Submitted</span>
                                            )}
                                        </div>
                                    </div>

                                    {sub ? (
                                        <div style={{ marginTop: 12, padding: 12, background: "var(--bg-input)", borderRadius: 8 }}>
                                            <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                                                <strong>Submitted:</strong> {new Date(sub.submittedAt).toLocaleString()}
                                            </div>
                                            {sub.feedback && (
                                                <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 4 }}>
                                                    <strong>Feedback:</strong> {sub.feedback}
                                                </div>
                                            )}
                                            <a href={`http://localhost:4000${sub.fileUrl}`} target="_blank" rel="noopener" className="btn btn-secondary btn-sm" style={{ marginTop: 8 }}>📄 View Submitted PDF</a>
                                        </div>
                                    ) : (
                                        <div style={{ display: "flex", gap: 8, marginTop: 12, alignItems: "center" }}>
                                            <input
                                                type="file"
                                                accept=".pdf"
                                                ref={(el) => (fileRefs.current[a.id] = el)}
                                                style={{ fontSize: 13, color: "var(--text-secondary)" }}
                                            />
                                            <button className="btn btn-primary btn-sm" onClick={() => handleSubmit(a.id)}>Upload PDF</button>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
