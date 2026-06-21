"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { logout, getUser } from "../lib/auth";

const adminLinks = [
    { section: "Overview" },
    { href: "/admin/dashboard", label: "Dashboard", icon: "D" },
    { section: "Management" },
    { href: "/admin/users", label: "Users", icon: "U" },
    { href: "/admin/courses", label: "Courses", icon: "C" },
    { href: "/admin/subscriptions", label: "Subscriptions", icon: "S" },
    { href: "/admin/assignments", label: "Assignments", icon: "A" },
    { href: "/admin/live-sessions", label: "Live Sessions", icon: "L" },
    { section: "Monitoring" },
    { href: "/admin/reports", label: "Reports", icon: "R" },
    { href: "/admin/assistance", label: "Help Requests", icon: "H" },
    { href: "/admin/payments", label: "Payments", icon: "P" },
];

const studentLinks = [
    { section: "Overview" },
    { href: "/student/dashboard", label: "Dashboard", icon: "D" },
    { section: "Learning" },
    { href: "/student/courses", label: "Browse Courses", icon: "C" },
    { href: "/student/assignments", label: "Assignments", icon: "A" },
    { href: "/student/assistance", label: "Get Help", icon: "H" },
    { href: "/student/payments", label: "Payments", icon: "P" },
];

const parentLinks = [
    { section: "Overview" },
    { href: "/parent/dashboard", label: "Dashboard", icon: "D" },
    { section: "Monitoring" },
    { href: "/parent/reports", label: "Reports", icon: "R" },
    { href: "/parent/payments", label: "Payments", icon: "P" },
];

export default function Sidebar({ role }) {
    const pathname = usePathname();
    const router = useRouter();
    const user = getUser();
    const links = role === "ADMIN" ? adminLinks : role === "STUDENT" ? studentLinks : parentLinks;

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <Image src="/alhassan-logo.png" alt="Al-Hassan Team" className="sidebar-logo" width={46} height={46} />
                <div>
                    <div className="sidebar-brand-title">Al-Hassan</div>
                    <div className="sidebar-brand-subtitle">Learning Platform</div>
                </div>
            </div>

            {links.map((item, index) =>
                item.section ? (
                    <div key={`${item.section}-${index}`} className="sidebar-section">{item.section}</div>
                ) : (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`sidebar-link ${pathname === item.href ? "active" : ""}`}
                    >
                        <span className="sidebar-icon">{item.icon}</span>
                        <span>{item.label}</span>
                    </Link>
                )
            )}

            <div style={{ marginTop: "auto", paddingTop: 24, borderTop: "1px solid rgba(225, 228, 228, 0.28)" }}>
                {user && (
                    <div style={{ padding: "8px 12px", marginBottom: 8 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#E1E4E4" }}>{user.name}</div>
                        <div style={{ fontSize: 12, color: "rgba(225, 228, 228, 0.72)" }}>{user.email}</div>
                    </div>
                )}
                <button
                    onClick={() => { logout(); router.push("/login"); }}
                    className="sidebar-link"
                    style={{ width: "100%", border: "none", background: "none", cursor: "pointer", textAlign: "left" }}
                >
                    <span className="sidebar-icon">Q</span>
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}
