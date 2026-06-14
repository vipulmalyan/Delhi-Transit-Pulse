import keycloak from "../auth/keycloak";
import { motion } from "framer-motion";
import IPhoneScene from "../components/IPhoneScene";

export default function LoginPage() {
  const login = () => {
    keycloak.login({
      idpHint: "google"
    });
  };

  const isMobile =
    window.innerWidth < 768;

  return (

    <div
      style={{
        position: "fixed",
        inset: 0,
        overflow: "hidden",
        backgroundImage: "url('/assets/login.png')",
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        justifyContent: "center",
        alignItems: "center"
      }}
    >
      {/* Dark overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "rgba(0, 0, 0, 0.45)"
        }}
      />

      {/* iPhone */}
      <div
        style={{
          position: "absolute",

          ...(isMobile
            ? {
                top: "-50px",
                left: "50%",
                transform: "translateX(-50%)",
                width: "100vw",
                height: "420px",
              }
            : {
                left: "-50px",
                top: "50%",
                transform:
                  "translateY(-50%)",
                width: "900px",
                height: "800px",
              }),

          zIndex: 1,
          pointerEvents: "none",
          overflow: "visible",
        }}
      >
        <IPhoneScene />
      </div>

      {/* Content */}
      <motion.div
        initial={{
          opacity: 0,
          y: 40,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 1.2,
          delay: 2.8,
          ease: "easeOut",
        }}
        style={{
          zIndex: 2,
          textAlign: "center",
          padding: "20px",

          marginLeft: isMobile
            ? 0
            : "550px",

          marginTop: isMobile
            ? "70px"
            : 0,

          width: isMobile
            ? "280px"
            : "auto",
        }}
      >
        <h1
          style={{
            color: "#fff",
            fontSize: isMobile
              ? "2.2rem"
              : "3.5rem",
            fontWeight: 700,
            margin: 0,
            textShadow: "0 2px 20px rgba(0,0,0,0.6)"
          }}
        >
          Delhi Transit Pulse
        </h1>

        <p
          style={{
            color: "#e2e8f0",
            marginTop: "12px",
            marginBottom: "32px",
            fontSize: isMobile
              ? "1rem"
              : "1.1rem",
            textShadow: "0 2px 10px rgba(0,0,0,0.6)"
          }}
        >
          Real-Time Transit Intelligence
        </p>

        <button
          onClick={login}
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            padding: "12px 24px",
            border: "1px solid #dadce0",
            borderRadius: "999px",
            background: "#ffffff",
            color: "#3c4043",
            fontSize: "14px",
            fontWeight: 500,
            cursor: "pointer",
            boxShadow: "0 1px 3px rgba(0,0,0,0.25)"
          }}
        >
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path
              fill="#FFC107"
              d="M43.611 20.083H42V20H24v8h11.303C33.655 32.657 29.24 36 24 36c-6.627 0-12-5.373-12-12S17.373 12 24 12c3.059 0 5.842 1.154 7.959 3.041l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z"
            />
            <path
              fill="#FF3D00"
              d="M6.306 14.691l6.571 4.819C14.655 16.108 19.001 12 24 12c3.059 0 5.842 1.154 7.959 3.041l5.657-5.657C34.046 6.053 29.268 4 24 4c-7.682 0-14.347 4.337-17.694 10.691z"
            />
            <path
              fill="#4CAF50"
              d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238C29.146 35.091 26.715 36 24 36c-5.219 0-9.623-3.326-11.287-7.946l-6.522 5.025C9.505 39.556 16.227 44 24 44z"
            />
            <path
              fill="#1976D2"
              d="M43.611 20.083H42V20H24v8h11.303a12.05 12.05 0 01-4.084 5.571l.003-.002 6.19 5.238C36.971 39.205 44 34 44 24c0-1.341-.138-2.65-.389-3.917z"
            />
          </svg>

          Continue with Google
        </button>
      </motion.div>
    </div>
  );
}