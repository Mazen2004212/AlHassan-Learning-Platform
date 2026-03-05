"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "../src/lib/auth";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const user = getUser();
    if (user) {
      if (user.role === "ADMIN") router.replace("/admin/dashboard");
      else if (user.role === "STUDENT") router.replace("/student/dashboard");
      else if (user.role === "PARENT") router.replace("/parent/dashboard");
    } else {
      router.replace("/login");
    }
  }, [router]);

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "var(--gradient-bg)",
    }}>
      <div style={{ textAlign: "center" }}>
        <h1 style={{
          fontSize: 36,
          fontWeight: 800,
          background: "var(--gradient-primary)",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          marginBottom: 8,
        }}>
          MathHub
        </h1>
        <p style={{ color: "var(--text-secondary)" }}>Redirecting...</p>
      </div>
    </div>
  );
}
