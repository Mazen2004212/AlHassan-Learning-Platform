"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../src/lib/auth";
import { api } from "../../../src/lib/api";
import Sidebar from "../../../src/components/Sidebar";

export default function AdminReportsPage() {
    const router = useRouter();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "ADMIN") return router.replace("/login");
        api.get("/admin/reports").then((res) => setReports(res.data.reports)).catch(() => { }).finally(() => setLoading(false));
    }, [router]);

    return (
        <div className="layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header"><div><h1 className="page-title">Weekly Reports</h1><p className="page-subtitle">Performance reports sent to parents</p></div></div>
                <div className="data-table-wrapper">
                    <table className="data-table">
                        <thead><tr><th>Student</th><th>Parent</th><th>Week</th><th>Summary</th><th>Created</th></tr></thead>
                        <tbody>
                            {loading ? <tr><td colSpan={5} style={{ textAlign: "center", padding: 40 }}>Loading...</td></tr>
                                : reports.length === 0 ? <tr><td colSpan={5} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No reports generated yet</td></tr>
                                    : reports.map((r) => (
                                        <tr key={r.id}>
                                            <td style={{ fontWeight: 500, color: "var(--text-primary)" }}>{r.student?.user?.name}</td>
                                            <td>{r.parent?.user?.name}</td>
                                            <td>{new Date(r.weekStart).toLocaleDateString()}</td>
                                            <td style={{ maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.summary}</td>
                                            <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
}
