"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Text3D, Center, Float, MeshDistortMaterial } from "@react-three/drei";
import * as THREE from "three";
import { api } from "../../src/lib/api";
import { saveAuth } from "../../src/lib/auth";

// 3D Scene Component
function Scene3D() {
  const groupRef = useRef<THREE.Group>(null);
  const shapesRef = useRef<THREE.Group[]>([]);
  
  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    
    // Rotate main group
    if (groupRef.current) {
      groupRef.current.rotation.y = time * 0.1;
      groupRef.current.rotation.x = Math.sin(time * 0.2) * 0.1;
    }
    
    // Animate individual shapes
    shapesRef.current.forEach((shape, i) => {
      if (shape) {
        shape.position.y += Math.sin(time * 2 + i) * 0.002;
        shape.rotation.x += 0.01;
        shape.rotation.y += 0.02;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {/* Floating Mathematical Shapes */}
      <Float speed={1.5} rotationIntensity={1} floatIntensity={2}>
        <mesh position={[-2, 1, -1]}>
          <torusKnotGeometry args={[0.5, 0.15, 100, 16]} />
          <MeshDistortMaterial
            color="#6C5CE7"
            emissive="#4A3F9E"
            roughness={0.2}
            metalness={0.8}
            distort={0.3}
            speed={2}
          />
        </mesh>
      </Float>

      <Float speed={1} rotationIntensity={0.5} floatIntensity={1.5}>
        <mesh position={[2.5, -0.5, 0]}>
          <icosahedronGeometry args={[0.6]} />
          <MeshDistortMaterial
            color="#A29BFE"
            emissive="#6C5CE7"
            roughness={0.1}
            metalness={0.6}
            distort={0.2}
          />
        </mesh>
      </Float>

      <Float speed={2} rotationIntensity={2} floatIntensity={1}>
        <mesh position={[-1.5, -1, -2]}>
          <octahedronGeometry args={[0.4]} />
          <MeshDistortMaterial
            color="#FD79A8"
            emissive="#D980FA"
            roughness={0.3}
            metalness={0.4}
            distort={0.4}
          />
        </mesh>
      </Float>

      {/* Floating Numbers */}
      {[0, 1, 2, 3, 4].map((i) => (
        <group key={i} ref={(el) => (shapesRef.current[i] = el)}>
          <Float speed={1} rotationIntensity={0.3} floatIntensity={0.5}>
            <Center position={[i * 1.2 - 2.4, 1.5 + Math.sin(i) * 0.5, -3]}>
              <Text3D
                font="/fonts/helvetiker_regular.typeface.json"
                size={0.3}
                height={0.1}
                curveSegments={12}
                bevelEnabled
                bevelThickness={0.02}
                bevelSize={0.02}
                bevelOffset={0}
                bevelSegments={5}
              >
                {Math.PI.toFixed(1)[i]}
                <meshStandardMaterial color="#6C5CE7" emissive="#A29BFE" emissiveIntensity={0.5} />
              </Text3D>
            </Center>
          </Float>
        </group>
      ))}

      {/* Particles */}
      <points>
        <bufferGeometry>
          <float32BufferAttribute
            attach="attributes-position"
            count={1000}
            array={new Float32Array(Array.from({ length: 3000 }, () => (Math.random() - 0.5) * 20))}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#A29BFE"
          size={0.05}
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Ambient and directional lights */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 10, 5]} intensity={1} />
      <pointLight position={[-10, -10, -10]} color="#6C5CE7" intensity={0.5} />
      <pointLight position={[10, -10, 5]} color="#FD79A8" intensity={0.3} />
    </group>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({
        x: (e.clientX / window.innerWidth - 0.5) * 2,
        y: (e.clientY / window.innerHeight - 0.5) * 2,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    setLoading(true);

    try {
      const res = await api.post("/auth/login", { email, password });
      const { token, user } = res.data;

      saveAuth(token, user);

      if (user.role === "ADMIN") router.push("/admin/dashboard");
      else if (user.role === "STUDENT") router.push("/student/dashboard");
      else if (user.role === "PARENT") router.push("/parent/dashboard");
      else router.push("/login");
    } catch (e) {
      setErr(e?.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "radial-gradient(circle at 50% 50%, #1a1a2e 0%, #0f0f1a 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* 3D Canvas Background */}
      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        opacity: 0.8,
        transform: `translate(${mousePosition.x * 20}px, ${mousePosition.y * 20}px)`,
        transition: "transform 0.3s ease-out",
      }}>
        <Canvas camera={{ position: [0, 0, 5], fov: 75 }}>
          <Scene3D />
          <OrbitControls 
            enableZoom={false} 
            enablePan={false} 
            enableRotate={false}
            autoRotate
            autoRotateSpeed={0.5}
          />
        </Canvas>
      </div>

      {/* Glass morphism overlay */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          background: "radial-gradient(circle at 30% 50%, rgba(108, 92, 231, 0.1) 0%, transparent 50%)",
          pointerEvents: "none",
          zIndex: 1,
        }}
      />

      <form
        onSubmit={onSubmit}
        style={{
          width: 420,
          padding: 40,
          background: "rgba(26, 26, 46, 0.7)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(108, 92, 231, 0.3)",
          borderRadius: 20,
          boxShadow: "0 8px 40px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(108, 92, 231, 0.1)",
          position: "relative",
          zIndex: 2,
          animation: "slideUp 0.5s ease",
          transform: `perspective(1000px) rotateY(${mousePosition.x * 5}deg) rotateX(${mousePosition.y * -5}deg)`,
          transition: "transform 0.3s ease-out",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div
            style={{
              fontSize: 42,
              fontWeight: 800,
              background: "linear-gradient(135deg, #6C5CE7, #FD79A8, #A29BFE)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              marginBottom: 8,
              textShadow: "0 0 30px rgba(108, 92, 231, 0.3)",
              letterSpacing: "2px",
            }}
          >
            🎓 MathHub
          </div>
          <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 14 }}>
            Sign in to your learning platform
          </p>
        </div>

        <div className="form-group">
          <label className="form-label" style={{ color: "rgba(255,255,255,0.8)" }}>Email Address</label>
          <input
            className="form-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            required
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(108, 92, 231, 0.3)",
              color: "white",
              transition: "all 0.3s ease",
            }}
            onFocus={(e) => e.target.style.borderColor = "#6C5CE7"}
            onBlur={(e) => e.target.style.borderColor = "rgba(108, 92, 231, 0.3)"}
          />
        </div>

        <div className="form-group">
          <label className="form-label" style={{ color: "rgba(255,255,255,0.8)" }}>Password</label>
          <input
            className="form-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(108, 92, 231, 0.3)",
              color: "white",
              transition: "all 0.3s ease",
            }}
            onFocus={(e) => e.target.style.borderColor = "#6C5CE7"}
            onBlur={(e) => e.target.style.borderColor = "rgba(108, 92, 231, 0.3)"}
          />
        </div>

        {err && (
          <div 
            className="alert alert-error"
            style={{
              background: "rgba(255, 71, 87, 0.2)",
              border: "1px solid rgba(255, 71, 87, 0.3)",
              color: "#FF4757",
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "16px",
            }}
          >
            {err}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
          style={{
            width: "100%",
            padding: "14px",
            fontSize: 16,
            marginTop: 8,
            borderRadius: 12,
            background: "linear-gradient(135deg, #6C5CE7, #A29BFE)",
            border: "none",
            color: "white",
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1,
            transform: "scale(1)",
            transition: "all 0.3s ease",
            boxShadow: "0 4px 15px rgba(108, 92, 231, 0.3)",
          }}
          onMouseEnter={(e) => {
            if (!loading) {
              e.currentTarget.style.transform = "scale(1.02)";
              e.currentTarget.style.boxShadow = "0 6px 20px rgba(108, 92, 231, 0.4)";
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "scale(1)";
            e.currentTarget.style.boxShadow = "0 4px 15px rgba(108, 92, 231, 0.3)";
          }}
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>
    </div>
  );
}