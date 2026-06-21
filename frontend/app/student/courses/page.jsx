"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../src/lib/auth";
import { api } from "../../../src/lib/api";
import Sidebar from "../../../src/components/Sidebar";

export default function StudentCoursesPage() {
    const router = useRouter();
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState("");
    const [notice, setNotice] = useState("");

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

    async function requestPayment(courseId, method) {
        setNotice("");
        setPaying(`${courseId}-${method}`);
        try {
            const res = await api.post(`/student/courses/${courseId}/payments`, { method });
            if (method === "CARD" && res.data.checkoutUrl) {
                router.push(res.data.checkoutUrl);
                return;
            }
            setNotice(res.data.message || "Payment request sent");
            await fetchCourses();
        } catch (e) {
            setNotice(e?.response?.data?.message || "Payment request failed");
        }
        setPaying("");
    }

    return (
        <div className="layout">
            <Sidebar role="STUDENT" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Browse Courses</h1>
                        <p className="page-subtitle">Visa goes to bank confirmation; cash waits for admin approval</p>
                    </div>
                </div>

                {notice && <div className={notice.toLowerCase().includes("failed") ? "alert alert-error" : "alert alert-success"}>{notice}</div>}

                {loading ? (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
                        {[...Array(4)].map((_, i) => <div key={i} className="glass-card animate-pulse" style={{ height: 220 }} />)}
                    </div>
                ) : courses.length === 0 ? (
                    <div className="empty-state"><p className="empty-state-text">No courses available yet</p></div>
                ) : (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 20 }}>
                        {courses.map((course) => {
                            const pendingCash = course.latestPayment?.method === "CASH" && course.latestPayment?.status === "PENDING";
                            const hasAccess = course.hasAccess;

                            return (
                                <div
                                    key={course.id}
                                    className="glass-card"
                                    style={{ cursor: hasAccess ? "pointer" : "default" }}
                                    onClick={() => hasAccess && router.push(`/student/courses/${course.id}`)}
                                >
                                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                                        <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>{course.title}</h3>
                                        <span className={`badge ${hasAccess ? "badge-success" : pendingCash ? "badge-warning" : "badge-info"}`}>
                                            {hasAccess ? "Unlocked" : pendingCash ? "Under Review" : course.price === 0 ? "Free" : `${course.price || 0} EGP`}
                                        </span>
                                    </div>

                                    {course.description && <p style={{ color: "var(--text-secondary)", fontSize: 14, marginTop: 8 }}>{course.description}</p>}

                                    <div style={{ display: "flex", gap: 16, marginTop: 16, fontSize: 13, color: "var(--text-muted)" }}>
                                        <span>{course._count?.sessions || 0} sessions</span>
                                        <span>{course._count?.assignments || 0} assignments</span>
                                    </div>

                                    <div style={{ display: "flex", gap: 8, marginTop: 18, flexWrap: "wrap" }}>
                                        {hasAccess ? (
                                            <button className="btn btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); router.push(`/student/courses/${course.id}`); }}>Open Course</button>
                                        ) : pendingCash ? (
                                            <button className="btn btn-secondary btn-sm" disabled>Waiting for admin approval</button>
                                        ) : (
                                            <>
                                                <button className="btn btn-primary btn-sm" disabled={paying === `${course.id}-CARD`} onClick={(e) => { e.stopPropagation(); requestPayment(course.id, "CARD"); }}>
                                                    {paying === `${course.id}-CARD` ? "Redirecting..." : "Pay Visa"}
                                                </button>
                                                <button className="btn btn-secondary btn-sm" disabled={paying === `${course.id}-CASH`} onClick={(e) => { e.stopPropagation(); requestPayment(course.id, "CASH"); }}>
                                                    {paying === `${course.id}-CASH` ? "Submitting..." : "Pay Cash"}
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
