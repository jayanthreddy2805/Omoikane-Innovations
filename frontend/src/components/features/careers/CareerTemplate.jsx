"use client";

import { useState, useRef } from 'react';
import { m as motion, AnimatePresence } from 'framer-motion';
import Image from '@/components/shared/LoadAwareImage';
import Link from '@/components/shared/IntentLink';
import useReducedMotionPreference from '@/hooks/useReducedMotionPreference';
import styles from './CareerTemplate.module.css';

function TextLines({ text }) {
  return text.split(/<br\s*\/?\s*>/i).map((line, index) => (
    <span key={index} className={styles.headlineLine}>{line}</span>
  ));
}

function HeroSubLines({ text }) {
  return text.split(/<br\s*\/?\s*>/i).map((line, index, arr) => (
    <span key={index} className={styles.heroSubLine}>
      {line}
      {index < arr.length - 1 && <span className={styles.heroSubSpace}> </span>}
      {index < arr.length - 1 && <br className={styles.heroSubBreak} />}
    </span>
  ));
}

export default function CareerTemplate({ data }) {
  const {
    eyebrow,
    headline,
    heroSub,
    heroVisual,
    roles,
    categoryLabel,
    theme = "software"
  } = data;

  const roleList = Array.isArray(roles) ? roles : [];
  const [activeRole, setActiveRole] = useState(roleList[0] || null);
  const navListRef = useRef(null);
  const reducedMotion = useReducedMotionPreference();

  const handleSelectRole = (role, e) => {
    setActiveRole(role);
    if (e?.currentTarget && navListRef.current) {
      const container = navListRef.current;
      const item = e.currentTarget;
      const itemOffset = item.offsetLeft - container.offsetLeft;
      container.scrollTo({
        left: Math.max(0, itemOffset - 12),
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  };


  return (
    <div className={styles.pageContainer} data-theme={theme}>
      
      {/* A. HERO */}
      <section className={styles.heroSection}>
        <div className={styles.heroContent}>
          <h1 className={styles.headline}><TextLines text={headline} /></h1>
          <p className={styles.heroSub}><HeroSubLines text={heroSub} /></p>
          <div className={styles.heroCtas}>
            <button
              type="button"
              className={styles.primaryCta}
              onClick={() => document.getElementById('roles')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })}
            >
              EXPLORE ROLES ↓
            </button>
            <Link href={`/apply?dept=${theme}&role=${activeRole?.id || 'other'}`} className={styles.secondaryCta} style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none', justifyContent: 'center' }}>
              SEND YOUR CV →
            </Link>
          </div>
        </div>
        <div className={styles.heroVisual}>
          <Image src={heroVisual} alt={`${categoryLabel} Engineering`} fill className={styles.heroImg} priority sizes="(min-width: 1024px) 50vw, 100vw" />
        </div>
      </section>


      {/* C & D. ROLE EXPLORER */}
      <section id="roles" className={styles.roleExplorerSection}>
        <div className={styles.explorerLayout}>
          
          {/* Left Nav */}
          <nav className={styles.roleNav} aria-label="Career roles">
            <ul ref={navListRef} className={styles.navList}>
              {roleList.map((role) => (
                <li key={role.id}>
                  <button
                    type="button"
                    aria-pressed={activeRole?.id === role.id}
                    className={`${styles.navItem} ${activeRole?.id === role.id ? styles.navItemActive : ''}`}
                    onClick={(e) => handleSelectRole(role, e)}
                  >
                      <span className={styles.navNumber}>{role.number}</span>
                      <div className={styles.navText}>
                        <span className={styles.navTitle}>{role.title}</span>
                        {role.specialization && <span className={styles.navSpec}>{role.specialization}</span>}
                      </div>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right Content */}
          <div className={styles.roleContentPane}>
            {activeRole && (
              <AnimatePresence initial={false}>
                <motion.div
                  key={activeRole.id}
                  initial={reducedMotion ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reducedMotion ? 0 : 0.14, ease: [0.25, 1, 0.5, 1] }}
                  className={styles.roleDetails}
                >
                  <div className={styles.roleHeader}>
                    <h2>{activeRole.title}</h2>
                    <span className={styles.roleSubtitle}>{activeRole.subtitle}</span>
                  </div>
                  
                  <p className={styles.roleDesc}>{activeRole.description}</p>
                  
                  <div className={styles.roleVisualFull}>
                    <Image src={activeRole.visual} alt={activeRole.title} fill className={styles.roleVisualImg} sizes="(max-width: 900px) 100vw, (max-width: 1200px) 62vw, 720px" />
                  </div>
                
                <div className={styles.roleContentEditorial}>
                  {activeRole.work && activeRole.work.length > 0 && (
                    <div className={styles.editorialCol}>
                      <h3>THE WORK</h3>
                      <div className={styles.editorialWorkList}>
                        {activeRole.work.map((item, i) => {
                          const num = (i + 1).toString().padStart(2, '0');
                          // Split string if it contains a parenthesis or hyphen for subtitle, otherwise just render it
                          let main = item;
                          let sub = "";
                          if (item.includes('(')) {
                            const parts = item.split('(');
                            main = parts[0].trim();
                            sub = parts[1].replace(')', '').trim();
                          } else if (item.includes(' - ')) {
                            const parts = item.split(' - ');
                            main = parts[0].trim();
                            sub = parts[1].trim();
                          }
                          
                          return (
                            <div key={i} className={styles.editorialWorkItem}>
                              <span className={styles.workNum}>{num}</span>
                              <div className={styles.workText}>
                                <span className={styles.workMain}>{main}</span>
                                {sub && <span className={styles.workSub}>{sub}</span>}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                  
                    <div className={styles.editorialCol}>
                      <h3>CORE SKILLS</h3>
                      <ul className={styles.editorialTechList}>
                        {(activeRole.tech || []).map((item, i) => <li key={i}>{item}</li>)}
                      </ul>
                    </div>
                  </div>



                  <div className={styles.roleFooterActions}>
                    <div className={styles.roleApplyAction}>
                      <Link 
                        href={`/apply?dept=${theme}&role=${activeRole?.id || 'other'}`}
                        className={styles.premiumApplyBtn}
                        style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}
                      >
                        <span>APPLY FOR THIS ROLE →</span>
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>
      </section>




    </div>
  );
}
