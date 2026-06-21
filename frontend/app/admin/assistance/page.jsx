"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../src/lib/auth";
import { api } from "../../../src/lib/api";
import Sidebar from "../../../src/components/Sidebar";

export default function AdminAssistancePage() {
    const router = useRouter();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [replies, setReplies] = useState({});

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "ADMIN") return router.replace("/login");
        fetchRequests();
    }, [router]);

    async function fetchRequests() {
        setLoading(true);
        try {
            const res = await api.get("/admin/assistance-requests");
            setRequests(res.data.requests);
        } catch { }
        setLoading(false);
    }

    async function reply(id) {
        const draft = replies[id];
        if (!draft?.adminReply?.trim()) return;
        try {
            await api.put(`/admin/assistance-requests/${id}/reply`, {
                adminReply: draft.adminReply,
                status: draft.status || "RESOLVED",
            });
            setReplies({ ...replies, [id]: { adminReply: "", status: "RESOLVED" } });
            fetchRequests();
        } catch { }
    }

    return (
        <div className="layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header"><div><h1 className="page-title">Help Requests</h1><p className="page-subtitle">Reply to student questions and assistance requests</p></div></div>

                {loading ? <div className="animate-pulse" style={{ height: 240 }} />
                    : requests.length === 0 ? <div className="empty-state"><p className="empty-state-text">No help requests yet</p></div>
                        : <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                            {requests.map((r) => {
                                const draft = replies[r.id] || { adminReply: "", status: "RESOLVED" };
                                return (
                                    <div key={r.id} className="glass-card">
                                        <div style={{ display: "flex", justifyContent: "space-between", gap: 16 }}>
                                            <div>
                                                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{r.topic}</h3>
                                                <p style={{ color: "var(--text-muted)", fontSize: 13, margin: "4px 0 0" }}>{r.student?.user?.name} - {r.student?.user?.email}</p>
                                            </div>
                                            <span className={`badge ${r.status === "RESOLVED" ? "badge-success" : r.status === "IN_PROGRESS" ? "badge-warning" : "badge-info"}`}>{r.status}</span>
                                        </div>
                                        <p style={{ color: "var(--text-secondary)", lineHeight: 1.6 }}>{r.message}</p>
                                        {r.adminReply && <div className="alert alert-success"><strong>Reply:</strong> {r.adminReply}</div>}
                                        <div style={{ display: "grid", gridTemplateColumns: "1fr 180px auto", gap: 10, alignItems: "end" }}>
                                            <textarea className="form-textarea" value={draft.adminReply} onChange={(e) => setReplies({ ...replies, [r.id]: { ...draft, adminReply: e.target.value } })} placeholder="Write a reply..." />
                                            <select className="form-select" value={draft.status} onChange={(e) => setReplies({ ...replies, [r.id]: { ...draft, status: e.target.value } })}>
                                                <option value="IN_PROGRESS">In progress</option>
                                                <option value="RESOLVED">Resolved</option>
                                                <option value="OPEN">Open</option>
                                            </select>
                                            <button className="btn btn-primary" onClick={() => reply(r.id)}>Send Reply</button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>}
            </main>
        </div>
    );
}
