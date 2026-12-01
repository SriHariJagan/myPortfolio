import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { Building2, MapPin, Clock3, Sparkles, ArrowUpRight } from "lucide-react";
import { experienceData } from "../../data";
import styles from "./experience.module.css";

const stats = [
  { value: "2.5+", label: "years experience" },
  { value: "45+", label: "secured APIs" },
  { value: "4", label: "roles" },
];

const Experience = () => {
  const shouldReduce = useReducedMotion();
  const trackRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 78%", "end 62%"],
  });
  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section id="experience" className={styles.experience} aria-labelledby="exp-heading">
      <div className={styles.accentBar} aria-hidden="true" />
      <div className={styles.gridBg} aria-hidden="true" />

      <div className={styles.inner}>
        <motion.header
          className={styles.header}
          initial={shouldReduce ? undefined : { opacity: 0, y: 14 }}
          whileInView={shouldReduce ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={shouldReduce ? undefined : { duration: 0.55, ease: "easeOut" }}
        >
          <div className={styles.headLeft}>
            <span className={styles.eyebrow}>
              <Sparkles size={12} aria-hidden="true" /> Experience
            </span>
            <h2 id="exp-heading" className={styles.title}>
              Where I&apos;ve <span>shipped</span>
            </h2>
            <p className={styles.subtitle}>
              Production work across healthcare, construction and wellness — REST APIs, databases, role-based interfaces and deployment.
            </p>
          </div>

          <div className={styles.headStats} aria-label="Experience at a glance">
            {stats.map((s) => (
              <div key={s.label} className={styles.headStat}>
                <span className={styles.headStatValue}>{s.value}</span>
                <span className={styles.headStatLabel}>{s.label}</span>
              </div>
            ))}
          </div>
        </motion.header>

        <div className={styles.track} ref={trackRef}>
          <span className={styles.rail} aria-hidden="true">
            <motion.span
              className={styles.railFill}
              style={shouldReduce ? undefined : { scaleY: progress }}
            />
          </span>

          {experienceData.map((job, idx) => (
            <motion.article
              key={job.id}
              className={`${styles.card} ${job.current ? styles.current : ""}`}
              initial={shouldReduce ? undefined : { opacity: 0, y: 18 }}
              whileInView={shouldReduce ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={shouldReduce ? undefined : { duration: 0.5, delay: idx * 0.06 }}
            >
              <span className={styles.node} aria-hidden="true">
                <span className={styles.nodeCore} />
                {job.current && <span className={styles.nodePulse} />}
              </span>

              <div className={styles.cardGrid}>
                <aside className={styles.metaCol}>
                  <span className={styles.index}>0{idx + 1}</span>
                  <span className={styles.monogram} aria-hidden="true">
                    {job.monogram}
                  </span>
                  <span className={styles.period}>{job.period}</span>
                  {!job.current && (
                    <span className={styles.metaItem}>
                      <Clock3 size={12} aria-hidden="true" /> {job.duration}
                    </span>
                  )}
                  <span className={styles.metaItem}>
                    <MapPin size={12} aria-hidden="true" /> {job.location}
                  </span>
                  <span className={styles.typeChip}>{job.type}</span>
                </aside>

                <div className={styles.body}>
                  <header className={styles.roleHead}>
                    <div>
                      <h3>{job.role}</h3>
                      <p className={styles.company}>
                        <Building2 size={14} aria-hidden="true" /> {job.company}
                      </p>
                    </div>
                    {job.current && (
                      <span className={styles.currentBadge}>
                        <span className={styles.currentDot} aria-hidden="true" /> Current
                      </span>
                    )}
                  </header>

                  {job.product && <p className={styles.product}>{job.product}</p>}

                  <p className={styles.summary}>{job.summary}</p>

                  <ul className={styles.points}>
                    {job.points.map((point, i) => (
                      <li key={i}>{point}</li>
                    ))}
                  </ul>

                  {job.metrics?.length > 0 && (
                    <div className={styles.metrics}>
                      {job.metrics.map((m) => (
                        <span key={m.label} className={styles.metric}>
                          <strong>{m.value}</strong> {m.label}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className={styles.techRow} aria-label="Technologies used">
                    {job.tech.map((t) => (
                      <span key={t} className={styles.techChip}>
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.article>
          ))}

          <div className={styles.trackEnd} aria-hidden="true">
            <span className={styles.trackEndDot} />
            Career start — 2023
            <ArrowUpRight size={12} />
          </div>
        </div>
      </div>
    </section>
  );
};

export default Experience;
