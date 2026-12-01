import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, X, Github, Check, Layers, ArrowUpRight } from "lucide-react";
import styles from "./projects.module.css";
import { projectsData, moreWorkData } from "../../data";
import ProjectCard from "../../Components/ProjectCard/ProjectCard";
import techIcons from "../../Components/TechIcons";

const ProjectModal = ({ project, onClose }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const scrollBarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevBodyOverflow = document.body.style.overflow;
    const prevBodyPadding = document.body.style.paddingRight;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    if (scrollBarWidth > 0) {
      document.body.style.paddingRight = `${scrollBarWidth}px`;
    }
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevBodyOverflow;
      document.body.style.paddingRight = prevBodyPadding;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [onClose]);

  if (!project) return null;

  const highlights = project.highlights || project.points?.slice(0, 3) || [];
  const domain = (() => {
    try {
      return new URL(project.live).hostname.replace(/^www\./, "");
    } catch {
      return null;
    }
  })();

  return (
    <motion.div
      className={styles.backdrop}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      aria-hidden="true"
    >
      <motion.div
        className={styles.modal}
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.98 }}
        transition={{ duration: 0.28, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <button type="button" className={styles.closeBtn} onClick={onClose} aria-label="Close details">
          <X size={18} />
        </button>

        <div className={styles.modalGrid}>
          <div className={styles.modalImageWrap}>
            <div className={styles.browserBar} aria-hidden="true">
              <span className={styles.browserDots}>
                <span className={styles.dotRed} />
                <span className={styles.dotYellow} />
                <span className={styles.dotGreen} />
              </span>
              <span className={styles.browserUrl}>{domain || "preview"} — {project.category}</span>
              <span className={styles.browserLive} data-live={project.live ? "true" : "false"}>
                {project.live ? "● Live" : "○ Preview"}
              </span>
            </div>
            <div className={styles.modalImage}>
              <img src={project.image} alt={`${project.title} — screenshot`} width={880} height={560} loading="eager" decoding="async" />
            </div>
            <div className={styles.modalImageBar}>
              <span className={styles.monoSmall}>{project.category} · {project.tech.length} technologies</span>
              {domain && <span className={styles.monoSmallAccent}>↗ {domain}</span>}
            </div>
          </div>

          <div className={styles.modalContent}>
            <div className={styles.modalHead}>
              <span className={styles.modalEyebrow}>
                <Layers size={12} aria-hidden="true" /> {project.category}
              </span>
              <h3 id="modal-title" className={styles.modalTitle}>
                {project.title}
              </h3>
              <p className={styles.modalDesc}>{project.description}</p>
            </div>

            <div className={styles.modalTech} aria-label="Technologies">
              {project.tech.map((t) => {
                const Icon = techIcons[t];
                return (
                  <span key={t} className={styles.modalTechChip}>
                    {Icon ? <Icon size={13} aria-hidden="true" /> : null}
                    {t}
                  </span>
                );
              })}
            </div>

            {highlights.length > 0 && (
              <div className={styles.modalSection}>
                <h4>
                  <Check size={14} aria-hidden="true" /> What I built
                </h4>
                <ul className={styles.modalPoints}>
                  {highlights.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className={styles.modalActions}>
              {project.live && (
                <a
                  href={project.live}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.modalLive}
                  aria-label={`Visit the live website for ${project.title}`}
                >
                  <span className={styles.modalLiveDot} aria-hidden="true" />
                  <span className={styles.modalLiveText}>
                    <span className={styles.modalLiveLabel}>Visit live website</span>
                    <span className={styles.modalLiveDomain}>{domain}</span>
                  </span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              )}
              {project.github && (
                <a href={project.github} target="_blank" rel="noreferrer" className={styles.modalCode}>
                  <Github size={14} aria-hidden="true" /> View code
                </a>
              )}
              {!project.live && !project.github && (
                <span className={styles.monoSmall}>Private build — details on request</span>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const Projects = () => {
  const [selected, setSelected] = useState(null);

  const open = useCallback((p) => setSelected(p), []);
  const close = useCallback(() => setSelected(null), []);

  return (
    <section id="work" className={styles.projects} aria-labelledby="work-heading">
      <div className={styles.accentBar} aria-hidden="true" />
      <div className={styles.gridBg} aria-hidden="true" />

      <div className={styles.inner}>
        <div className={styles.header}>
          <div className={styles.headLeft}>
            <span className={styles.eyebrow}>
              <Sparkles size={12} aria-hidden="true" /> Selected Work
            </span>
            <h2 id="work-heading" className={styles.title}>
              Selected <span>Projects</span>
            </h2>
            <p className={styles.subtitle}>
              <strong>Four production builds</strong> I&apos;ve owned end to end — with live links where the work is public.
            </p>
          </div>
        </div>

        <div className={styles.gridFeatured}>
          {projectsData.map((project) => (
            <ProjectCard key={project.id} {...project} onView={open} />
          ))}
        </div>

        <div className={styles.moreWork}>
          <div className={styles.moreWorkHead}>
            <h3>More live work</h3>
            <p>Client sites and products shipped with the same stack.</p>
          </div>
          <ul className={styles.moreWorkList}>
            {moreWorkData.map((item) => (
              <li key={item.title} className={styles.moreWorkItem}>
                <div className={styles.moreWorkMeta}>
                  <span className={styles.moreWorkTitle}>{item.title}</span>
                  <span className={styles.moreWorkNote}>{item.note}</span>
                </div>
                <div className={styles.moreWorkLinks}>
                  {item.links.map((link) => (
                    <a
                      key={link.href + link.label}
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.moreWorkLink}
                    >
                      {link.label} <ArrowUpRight size={11} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <AnimatePresence>{selected && <ProjectModal project={selected} onClose={close} />}</AnimatePresence>
    </section>
  );
};

export default Projects;
