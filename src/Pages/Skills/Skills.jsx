import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Layers, Server, Database, Rocket, Code2, Sparkles } from "lucide-react";
import styles from "./skills.module.css";

const groups = [
  {
    label: "Backend",
    icon: Server,
    accent: "backend",
    items: ["Node.js", "Express.js", "FastAPI", "REST APIs", "JWT", "RBAC"],
  },
  {
    label: "Frontend",
    icon: Layers,
    accent: "frontend",
    items: ["React", "TypeScript", "React Query", "Redux Toolkit", "Tailwind CSS"],
  },
  {
    label: "Databases",
    icon: Database,
    accent: "data",
    items: ["PostgreSQL", "MySQL", "MongoDB", "Prisma", "SQLAlchemy"],
  },
  {
    label: "Languages",
    icon: Code2,
    accent: "auth",
    items: ["JavaScript", "TypeScript", "Python", "SQL"],
  },
  {
    label: "DevOps & Integrations",
    icon: Rocket,
    accent: "tools",
    items: ["Docker", "Nginx", "PM2", "Git", "Razorpay", "M-Pesa"],
  },
];

const Skills = () => {
  const shouldReduce = useReducedMotion();
  return (
    <section id="skills" className={styles.skills} aria-labelledby="skills-heading">
      <div className={styles.accentBar} aria-hidden="true" />
      <div className={styles.gridBg} aria-hidden="true" />

      <div className={styles.inner}>
        <motion.div
          className={styles.head}
          initial={shouldReduce ? undefined : { opacity: 0, y: 14 }}
          whileInView={shouldReduce ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={shouldReduce ? undefined : { duration: 0.55, ease: "easeOut" }}
        >
          <div className={styles.headLeft}>
            <span className={styles.eyebrow}>
              <Sparkles size={12} aria-hidden="true" /> Skills
            </span>
            <h2 id="skills-heading" className={styles.title}>
              Technical <span>Skills</span>
            </h2>
            <p className={styles.sub}>
              The stack I use to design, build and ship production applications.
            </p>
          </div>
          <span className={styles.provenance}>
            <span className={styles.provenanceDot} aria-hidden="true" />
            Verified in projects & experience
          </span>
        </motion.div>

        <div className={styles.grid}>
          {groups.map((g, idx) => {
            const Icon = g.icon;
            return (
              <motion.div
                key={g.label}
                className={`${styles.group} ${styles[g.accent]}`}
                initial={shouldReduce ? undefined : { opacity: 0, y: 16 }}
                whileInView={shouldReduce ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={shouldReduce ? undefined : { duration: 0.45, delay: idx * 0.06 }}
              >
                <div className={styles.glow} aria-hidden="true" />
                <div className={styles.groupHead}>
                  <span className={`${styles.groupIcon} ${styles[`icon_${g.accent}`]}`} aria-hidden="true">
                    <Icon size={18} />
                  </span>
                  <div className={styles.groupTitleWrap}>
                    <h3>{g.label}</h3>
                  </div>
                </div>
                <div className={styles.chips}>
                  {g.items.map((it) => (
                    <span key={it} className={styles.chip}>
                      {it}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Skills;
