import keycloak from "../auth/keycloak";
import { motion } from "framer-motion";

export default function LoginPage() {

  const login = () => {
    keycloak.login({
      idpHint: "google"
    });
  };

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        overflow: "hidden",
        position: "relative",
        background:
          "linear-gradient(135deg,#020617,#0f172a,#111827,#1e293b)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center"
      }}
    >
      {/* Glow */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1]
        }}
        transition={{
          repeat: Infinity,
          duration: 8
        }}
        style={{
          position: "absolute",
          width: 600,
          height: 600,
          borderRadius: "50%",
          background:
            "radial-gradient(circle,rgba(59,130,246,.35),transparent)",
          filter: "blur(100px)"
        }}
      />

      {/* Particles */}
      {Array.from({ length: 40 }).map((_, i) => (
        <motion.div
          key={i}
          animate={{
            y: [-50, -1000],
            opacity: [0, 1, 0]
          }}
          transition={{
            duration: 10 + Math.random() * 10,
            repeat: Infinity,
            delay: Math.random() * 5
          }}
          style={{
            position: "absolute",
            width: 5,
            height: 5,
            borderRadius: "50%",
            background: "white",
            left: `${Math.random() * 100}%`,
            bottom: "-20px"
          }}
        />
      ))}

      {/* Card */}
      <motion.div
        initial={{
          opacity: 0,
          y: 40
        }}
        animate={{
          opacity: 1,
          y: 0
        }}
        transition={{
          duration: 1
        }}
        style={{
          width: 450,
          padding: 50,
          borderRadius: 24,
          background:
            "rgba(255,255,255,0.08)",
          border:
            "1px solid rgba(255,255,255,.15)",
          backdropFilter: "blur(20px)",
          textAlign: "center",
          color: "white",
          zIndex: 10
        }}
      >
        <motion.div
          animate={{
            y: [0, -15, 0]
          }}
          transition={{
            repeat: Infinity,
            duration: 4
          }}
          style={{
            fontSize: 80
          }}
        >
          🚌
        </motion.div>

        <h1>
          Delhi Transit Pulse
        </h1>

        <p
          style={{
            color: "#cbd5e1"
          }}
        >
          Real-Time Transit Intelligence
        </p>

        <button
          onClick={login}
          style={{
            marginTop: 20,
            width: "100%",
            padding: 16,
            border: "none",
            borderRadius: 12,
            cursor: "pointer",
            fontWeight: 600,
            fontSize: 16
          }}
        >
          Continue with Google
        </button>
      </motion.div>
    </div>
  );
}