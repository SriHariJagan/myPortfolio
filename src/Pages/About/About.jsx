import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Layers, Shield, Database, Code2, ArrowRight } from "lucide-react";
import styles from "./about.module.css";

const strengths = [
  {
    icon: Layers,
    title: "Backend & APIs",
    desc: "Node.js, Express.js and FastAPI APIs — validation, pagination and clean service-layer boundaries.",
  },
  {
    icon: Database,
    title: "Database Design",
    desc: "Normalised MySQL, PostgreSQL and MongoDB schemas, with JWT auth and role-based access layered on top.",
  },
  {
    icon: Shield,
    title: "Production Delivery",
    desc: "Docker, Nginx and PM2 on Linux VPS, plus Vercel and Netlify — shipped and debugged in production.",
  },
];

const About = () => {
  const shouldReduce = useReducedMotion();
  return (
    <section id="about" className={styles.about} aria-labelledby="about-heading">
      <div className={styles.accentBar} aria-hidden="true" />
      <div className={styles.gridBg} aria-hidden="true" />
      <div className={styles.inner}>
        <div className={styles.left}>
          <p className="mono-label">About</p>
          <h2 id="about-heading" className={styles.heading}>
            I build real applications <span>that ship</span>.
          </h2>
          <p className={styles.lead}>
            Software Engineer with 2.5+ years building production applications across healthcare,
            construction and wellness. I own features end to end — React interfaces, Node and
            FastAPI APIs, database design and deployment.
          </p>
          <p className={styles.body}>
            Currently building MetaHealth, a multi-role hospital management system. Earlier I
            shipped 45+ secured APIs and payment-enabled client platforms for teams in India and
            Kenya.
          </p>
          <div className={styles.metaGroup}>
            <span className={styles.metaPill}>
              <Code2 size={12} aria-hidden="true" /> Node.js <span className={styles.metaDot}>·</span> TypeScript <span className={styles.metaDot}>·</span> Express <span className={styles.metaDot}>·</span> PostgreSQL <span className={styles.metaDot}>·</span> MongoDB
            </span>
            <span className={styles.metaPill}>
              <Layers size={12} aria-hidden="true" /> APIs <ArrowRight size={10} aria-hidden="true" /> Auth & RBAC <ArrowRight size={10} aria-hidden="true" /> Database <ArrowRight size={10} aria-hidden="true" /> Deployment
            </span>
          </div>
        </div>

        <motion.div
          className={styles.grid}
          initial={shouldReduce ? undefined : { opacity: 0, y: 12 }}
          whileInView={shouldReduce ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={shouldReduce ? undefined : { duration: 0.5, ease: "easeOut" }}
        >
          {strengths.map((s, i) => (
            <motion.div
              key={s.title}
              className={styles.card}
              initial={shouldReduce ? undefined : { opacity: 0, y: 10 }}
              whileInView={shouldReduce ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={shouldReduce ? undefined : { duration: 0.4, delay: i * 0.06 }}
            >
              <span className={styles.icon} aria-hidden="true">
                <s.icon size={18} />
              </span>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default About;
