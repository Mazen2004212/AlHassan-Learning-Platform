"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "../../../../../src/lib/api";
import Sidebar from "../../../../../src/components/Sidebar";

export default function CardCheckoutPage() {
    const { id } = useParams();
    const router = useRouter();
    const [form, setForm] = useState({ cardNumber: "", name: "", expiry: "", cvv: "" });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function confirmPayment(e) {
        e.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");

        try {
            const res = await api.put(`/student/payments/${id}/confirm-card`);
            setMessage(res.data.message || "Payment confirmed");
            setTimeout(() => router.push("/student/courses"), 900);
        } catch (e) {
            setError(e?.response?.data?.message || "Bank could not confirm this payment");
        }
        setLoading(false);
    }

    return (
        <div className="layout">
            <Sidebar role="STUDENT" />
            <main className="main-content">
                <div className="page-header">
                    <div>
                        <h1 className="page-title">Bank Payment Confirmation</h1>
                        <p className="page-subtitle">Confirm Visa/Card payment before course access is unlocked</p>
                    </div>
                </div>

                <div className="glass-card" style={{ maxWidth: 560 }}>
                    <form onSubmit={confirmPayment}>
                        <div className="form-group">
                            <label className="form-label">Card Number</label>
                            <input className="form-input" value={form.cardNumber} onChange={(e) => setForm({ ...form, cardNumber: e.target.value })} placeholder="4111 1111 1111 1111" required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Cardholder Name</label>
                            <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                        </div>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <div className="form-group">
                                <label className="form-label">Expiry</label>
                                <input className="form-input" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} placeholder="12/30" required />
                            </div>
                            <div className="form-group">
                                <label className="form-label">CVV</label>
                                <input className="form-input" type="password" value={form.cvv} onChange={(e) => setForm({ ...form, cvv: e.target.value })} required />
                            </div>
                        </div>

                        {message && <div className="alert alert-success">{message}</div>}
                        {error && <div className="alert alert-error">{error}</div>}

                        <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
                            <button type="button" className="btn btn-secondary" onClick={() => router.push("/student/courses")}>Cancel</button>
                            <button className="btn btn-primary" disabled={loading}>{loading ? "Confirming..." : "Confirm With Bank"}</button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}
