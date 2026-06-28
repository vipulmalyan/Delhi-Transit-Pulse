import { motion } from "framer-motion";
import IPhoneScene from "../components/IPhoneScene";

export default function AboutPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15,
      },
    },
  };


  return (
    <div className="page-container about-page">
      {/* Page Header (Apple Product Style Hero) */}
      <motion.section
        className="about-hero-grid"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="about-hero-content">
          <div className="about-avatar-wrapper">
            <img
              src="/assets/about.jpg"
              alt="Vipul Malyan"
              className="about-avatar-img"
            />
            <div>
              <p className="about-hero-subtitle">System Architect</p>
              <h1 className="about-hero-title">Vipul Malyan</h1>
            </div>
          </div>
          <p style={{ fontSize: "1.1rem", fontWeight: 600, color: "var(--text-color)", marginTop: "8px" }}>
            Software Engineer • Transit Systems Developer • ML Enthusiast
          </p>
          <p className="about-hero-desc">
            Passionate software engineer building resilient, high-throughput backend services, distributed systems, real-time spatial pipelines, and smart city transit intelligence engines.
          </p>

          <div className="about-links">
            <a
              href="https://github.com/vipulmalyan"
              target="_blank"
              rel="noreferrer"
              className="about-link-btn"
            >
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
              </svg>
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/vipulmalyan/"
              target="_blank"
              rel="noreferrer"
              className="about-link-btn"
            >
              <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path d="M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854V1.146zm4.943 12.248V6.169H2.542v7.225h2.401zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248-.822 0-1.359.54-1.359 1.248 0 .694.521 1.248 1.327 1.248h.016zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016a5.54 5.54 0 0 1 .016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225h2.4z"/>
              </svg>
              LinkedIn
            </a>
            <a
              href="/assets/about.jpg" 
              download="Vipul_Malyan_Resume.jpg"
              className="about-link-btn resume"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download Resume
            </a>
          </div>
        </div>

        {/* 3D iPhone Showcase Side */}
        <div className="about-3d-showcase">
          <IPhoneScene />
        </div>
      </motion.section>

      {/* About content cards grid */}
      <motion.div
        className="about-sections-grid"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        {/* Timeline block */}
        <motion.div className="about-card" variants={itemVariants}>
          <h2 className="about-card-title">Professional Milestones</h2>
          <div className="timeline">
            <div className="timeline-item">
              <span className="timeline-dot" />
              <div className="timeline-header">
                <span className="timeline-role">Lead Telemetry Developer</span>
                <span className="timeline-date">2024 - Present</span>
              </div>
              <p className="timeline-company">Delhi Transit Pulse V2</p>
              <p className="timeline-desc">
                Architected high-frequency GTFS-Realtime polling routines. Built React map clusters rendering 4,000+ active buses seamlessly at 60 FPS.
              </p>
            </div>

            <div className="timeline-item">
              <span className="timeline-dot" />
              <div className="timeline-header">
                <span className="timeline-role">Software Engineer</span>
                <span className="timeline-date">2022 - 2024</span>
              </div>
              <p className="timeline-company">NOC Fleet Management Systems</p>
              <p className="timeline-desc">
                Developed Spring Boot microservices processing vehicle coordinates, tracking active status indicators, and logging idle alerts.
              </p>
            </div>

            <div className="timeline-item">
              <span className="timeline-dot" />
              <div className="timeline-header">
                <span className="timeline-role">Distributed Systems Architect</span>
                <span className="timeline-date">2021 - 2022</span>
              </div>
              <p className="timeline-company">Smart Mobility Projects</p>
              <p className="timeline-desc">
                Engineered spatial indexing clusters with PostGIS databases for rapid destination-route searches in highly congested urban hubs.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Skills block */}
        <motion.div className="about-card" variants={itemVariants}>
          <h2 className="about-card-title">Technical Expertise</h2>
          <div className="skills-group">
            <div className="skills-category">
              <span className="skills-category-title">Languages & Core</span>
              <div className="skills-list">
                <span className="skill-badge">Java (Spring Boot)</span>
                <span className="skill-badge">TypeScript</span>
                <span className="skill-badge">Python</span>
                <span className="skill-badge">SQL</span>
                <span className="skill-badge">HTML5 / CSS3</span>
              </div>
            </div>

            <div className="skills-category" style={{ marginTop: "8px" }}>
              <span className="skills-category-title">GIS & Telematics</span>
              <div className="skills-list">
                <span className="skill-badge">GTFS-Realtime</span>
                <span className="skill-badge">Leaflet GIS</span>
                <span className="skill-badge">PostGIS</span>
                <span className="skill-badge">Mapbox GL</span>
              </div>
            </div>

            <div className="skills-category" style={{ marginTop: "8px" }}>
              <span className="skills-category-title">Distributed Systems</span>
              <div className="skills-list">
                <span className="skill-badge">Spring Cloud</span>
                <span className="skill-badge">Docker</span>
                <span className="skill-badge">Kubernetes</span>
                <span className="skill-badge">Apache Kafka</span>
                <span className="skill-badge">Redis Cache</span>
                <span className="skill-badge">AWS</span>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
