"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout, getUser } from "../lib/auth";

const adminLinks = [
    { section: "Overview" },
    { href: "/admin/dashboard", label: "Dashboard", icon: "📊" },
    { section: "Management" },
    { href: "/admin/users", label: "Users", icon: "👥" },
    { href: "/admin/courses", label: "Courses", icon: "📚" },
    { href: "/admin/assignments", label: "Assignments", icon: "📝" },
    { section: "Monitoring" },
    { href: "/admin/reports", label: "Reports", icon: "📋" },
    { href: "/admin/payments", label: "Payments", icon: "💳" },
];

const studentLinks = [
    { section: "Overview" },
    { href: "/student/dashboard", label: "Dashboard", icon: "📊" },
    { section: "Learning" },
    { href: "/student/courses", label: "Browse Courses", icon: "📚" },
    { href: "/student/assignments", label: "Assignments", icon: "📝" },
    { href: "/student/assistance", label: "Get Help", icon: "🆘" },
];

const parentLinks = [
    { section: "Overview" },
    { href: "/parent/dashboard", label: "Dashboard", icon: "📊" },
    { section: "Monitoring" },
    { href: "/parent/reports", label: "Reports", icon: "📋" },
];

export default function Sidebar({ role }) {
    const pathname = usePathname();
    const router = useRouter();
    const user = getUser();

    const links = role === "ADMIN" ? adminLinks : role === "STUDENT" ? studentLinks : parentLinks;

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">🎓 MathHub</div>

            {links.map((item, i) =>
                item.section ? (
                    <div key={i} className="sidebar-section">{item.section}</div>
                ) : (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`sidebar-link ${pathname === item.href ? "active" : ""}`}
                    >
                        <span>{item.icon}</span>
                        <span>{item.label}</span>
                    </Link>
                )
            )}

            <div style={{ marginTop: "auto", paddingTop: 24, borderTop: "1px solid var(--border)" }}>
                {user && (
                    <div style={{ padding: "8px 12px", marginBottom: 8 }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: "var(--text-primary)" }}>{user.name}</div>
                        <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{user.email}</div>
                    </div>
                )}
                <button
                    onClick={() => { logout(); router.push("/login"); }}
                    className="sidebar-link"
                    style={{ width: "100%", border: "none", background: "none", cursor: "pointer", textAlign: "left" }}
                >
                    <span>🚪</span>
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
}
