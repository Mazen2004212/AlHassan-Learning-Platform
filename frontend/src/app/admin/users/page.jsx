"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../../../lib/auth";
import { api } from "../../../lib/api";
import Sidebar from "../../../components/Sidebar";
import Modal from "../../../components/Modal";

export default function AdminUsersPage() {
    const router = useRouter();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [filter, setFilter] = useState("");
    const [search, setSearch] = useState("");
    const [form, setForm] = useState({ name: "", email: "", password: "", role: "STUDENT" });
    const [err, setErr] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const u = getUser();
        if (!u || u.role !== "ADMIN") return router.replace("/login");
        fetchUsers();
    }, [router]);

    async function fetchUsers() {
        setLoading(true);
        try {
            const res = await api.get("/admin/users");
            setUsers(res.data.users);
        } catch { }
        setLoading(false);
    }

    async function handleCreate(e) {
        e.preventDefault();
        setErr("");
        setSaving(true);
        try {
            await api.post("/admin/users", form);
            setShowModal(false);
            setForm({ name: "", email: "", password: "", role: "STUDENT" });
            fetchUsers();
        } catch (e) {
            setErr(e?.response?.data?.message || "Failed to create user");
        }
        setSaving(false);
    }

    async function handleDelete(id) {
        if (!confirm("Are you sure you want to delete this user?")) return;
        try {
            await api.delete(`/admin/users/${id}`);
            fetchUsers();
        } catch { }
    }

    const filtered = users.filter((u) => {
        if (filter && u.role !== filter) return false;
        if (search && !u.name.toLowerCase().includes(search.toLowerCase()) && !u.email.toLowerCase().includes(search.toLowerCase())) return false;
        return true;
    });

    return (
        <div className="layout">
            <Sidebar role="ADMIN" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Users</h1>
                        <p className="page-subtitle">Manage students and parents</p>
                    </div>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add User</button>
                </div>

                <div className="toolbar">
                    <input
                        className="search-input"
                        placeholder="Search users..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <select
                        className="form-select"
                        style={{ width: 160 }}
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                    >
                        <option value="">All Roles</option>
                        <option value="STUDENT">Students</option>
                        <option value="PARENT">Parents</option>
                        <option value="ADMIN">Admins</option>
                    </select>
                </div>

                <div className="data-table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Joined</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan={5} style={{ textAlign: "center", padding: 40 }}>Loading...</td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan={5} style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>No users found</td></tr>
                            ) : (
                                filtered.map((u) => (
                                    <tr key={u.id}>
                                        <td style={{ fontWeight: 500, color: "var(--text-primary)" }}>{u.name}</td>
                                        <td>{u.email}</td>
                                        <td>
                                            <span className={`badge ${u.role === "ADMIN" ? "badge-info" : u.role === "STUDENT" ? "badge-success" : "badge-warning"}`}>
                                                {u.role}
                                            </span>
                                        </td>
                                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                                        <td>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}>Delete</button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {showModal && (
                    <Modal title="Create New User" onClose={() => setShowModal(false)}>
                        <form onSubmit={handleCreate}>
                            <div className="form-group">
                                <label className="form-label">Full Name</label>
                                <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Email</label>
                                <input className="form-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Password</label>
                                <input className="form-input" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={6} />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Role</label>
                                <select className="form-select" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                                    <option value="STUDENT">Student</option>
                                    <option value="PARENT">Parent</option>
                                </select>
                            </div>
                            {err && <div className="alert alert-error">{err}</div>}
                            <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? "Creating..." : "Create User"}</button>
                            </div>
                        </form>
                    </Modal>
                )}
            </main>
        </div>
    );
}
