import React from "react";
import { Github, Linkedin, Mail, FileText, ArrowUpRight, MapPin, Circle } from "lucide-react";
import { personalData } from "../../data";
import styles from "./footer.module.css";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <div className={styles.accentBar} aria-hidden="true" />
      <div className={styles.gridBg} aria-hidden="true" />

      <div className={styles.inner}>
        {/* Brand */}
        <div className={styles.brandCol}>
          <div className={styles.brandRow}>
            <span className={styles.logoWrap} aria-hidden="true">
              <img
                src="/Images/logo/dark.png"
                alt=""
                width={48}
                height={48}
                className={`${styles.logo} ${styles.logoDark}`}
                loading="lazy"
                decoding="async"
              />
              <img
                src="/Images/logo/light.png"
                alt=""
                width={48}
                height={48}
                className={`${styles.logo} ${styles.logoLight}`}
                loading="lazy"
                decoding="async"
              />
            </span>
            <div>
              <p className={styles.name}>{personalData.shortName || personalData.name}</p>
              <p className={styles.role}>Software Engineer | Full Stack Developer — Node.js · TypeScript · React</p>
            </div>
          </div>

          <p className={styles.bio}>
            Building secure, scalable backend systems and production-ready web applications — from APIs and databases to deployment and maintenance.
          </p>

          {personalData.available && (
            <span className={styles.available}>
              <Circle size={8} className={styles.pulse} aria-hidden="true" />
              Open to full-time roles
            </span>
          )}

          <div className={styles.socials}>
            <div className={styles.socialItem}>
              <a
                href={personalData.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn — Sri Hari Jagan Mushini"
                className={styles.socialBtn}
              >
                <Linkedin size={16} />
              </a>
              <span className={styles.tooltip}>LinkedIn — Sri Hari Jagan Mushini</span>
            </div>
            <div className={styles.socialItem}>
              <a
                href={personalData.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub — SriHariJagan"
                className={styles.socialBtn}
              >
                <Github size={16} />
              </a>
              <span className={styles.tooltip}>GitHub — SriHariJagan</span>
            </div>
            <div className={styles.socialItem}>
              <a
                href={`mailto:${personalData.email}`}
                aria-label={`Email ${personalData.email}`}
                className={styles.socialBtn}
              >
                <Mail size={16} />
              </a>
              <span className={styles.tooltip}>{`Email — ${personalData.email}`}</span>
            </div>
            <div className={styles.socialItem}>
              <a
                href={personalData.resumePath}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Resume PDF"
                className={`${styles.socialBtn} ${styles.socialPrimary}`}
              >
                <FileText size={16} />
              </a>
              <span className={styles.tooltip}>Resume PDF</span>
            </div>
          </div>

         </div>

         {/* Navigate */}
          <nav className={styles.navCol} aria-label="Footer navigate">
            <p className={styles.colLabel}>Navigate</p>
            <ul role="list">
              <li><a href="#home">Home <ArrowUpRight size={12} aria-hidden="true" /></a></li>
              <li><a href="#about">About <ArrowUpRight size={12} aria-hidden="true" /></a></li>
              <li><a href="#experience">Experience <ArrowUpRight size={12} aria-hidden="true" /></a></li>
              <li><a href="#work">Projects <ArrowUpRight size={12} aria-hidden="true" /></a></li>
              <li><a href="#skills">Skills <ArrowUpRight size={12} aria-hidden="true" /></a></li>
              <li><a href="/learning">Learning <ArrowUpRight size={12} aria-hidden="true" /></a></li>
            </ul>
          </nav>

         {/* Connect */}
         <div className={styles.connectCol}>
           <p className={styles.colLabel}>Connect</p>
           <div className={styles.contactCard}>
             <a href={`mailto:${personalData.email}`} className={styles.contactLine}>
               <Mail size={14} aria-hidden="true" />
               <span>{personalData.email}</span>
             </a>
             <span className={styles.contactLine}>
               <MapPin size={14} aria-hidden="true" />
               <span>{personalData.location}</span>
             </span>
              <div className={styles.contactActions}>
                <a href="#contact" className={styles.ctaPrimary}>
                  Let&apos;s Connect →
                </a>
                <a
                  href={personalData.resumePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.ctaGhost}
                >
                  Resume
                </a>
              </div>
           </div>

            <div className={styles.stackMini} aria-label="Core stack">
              <span>Node.js</span>
              <span>TypeScript</span>
              <span>Express</span>
              <span>PostgreSQL</span>
              <span>React</span>
            </div>
         </div>
       </div>

       <div className={styles.bottomBar}>
         <p className={styles.copy}>© {year} {personalData.name}. All rights reserved.</p>
         <a href="#home" className={styles.backTop}>
           Back to top ↑
         </a>
       </div>
     </footer>
   );
};

export default Footer;