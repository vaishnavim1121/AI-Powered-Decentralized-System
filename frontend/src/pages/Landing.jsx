import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import SignalWave from '../components/SignalWave';
import NetworkField from '../components/NetworkField';
import '../styles/tokens.css';
import './Landing.css';

const Landing = () => {
  const [threatData, setThreatData] = useState([]);
  const heroRef = useRef(null);

  const handleHeroPointerMove = (event) => {
    if (event.pointerType === 'touch' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = heroRef.current?.getBoundingClientRect();
    if (!bounds) return;

    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    const hero = heroRef.current;
    hero.style.setProperty('--copy-x', `${-x * 7}px`);
    hero.style.setProperty('--copy-y', `${-y * 5}px`);
    hero.style.setProperty('--card-x', `${x * 9}px`);
    hero.style.setProperty('--card-y', `${y * 7}px`);
  };

  const resetHeroParallax = () => {
    const hero = heroRef.current;
    if (!hero) return;
    hero.style.removeProperty('--copy-x');
    hero.style.removeProperty('--copy-y');
    hero.style.removeProperty('--card-x');
    hero.style.removeProperty('--card-y');
  };

  useEffect(() => {
    const generateData = () => Array.from({ length: 80 }, (_, i) => {
      const base = Math.sin(i / 6) * 0.5 + 0.5;
      const spike = Math.random() > 0.9 ? 0.8 + Math.random() * 0.2 : 0;
      return Math.min(1, Math.max(0, base + spike));
    });

    setThreatData(generateData());
    const interval = setInterval(() => {
      setThreatData((previous) => [...previous.slice(1), 0.3 + Math.random() * 0.7]);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="landing-page">
      <header className="site-header">
        <Link to="/" className="brand-lockup" aria-label="ADCTIN home">
          <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
          <span className="brand-name">ADCTIN</span>
          <span className="brand-version">NETWORK / 01</span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <Link to="/about">The network</Link>
          <a href="#how-it-works">How it works</a>
          <a href="/adctin-extension.zip" download className="nav-extension">Get extension <span aria-hidden="true">↗</span></a>
          <Link to="/login" className="nav-signin">Sign in <span aria-hidden="true">↗</span></Link>
        </nav>
      </header>

      <main>
        <section
          className="hero-section"
          ref={heroRef}
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={resetHeroParallax}
        >
          <NetworkField />
          <div className="hero-copy">
            <motion.div
              className="eyebrow"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <span className="status-dot" /> COLLECTIVE DEFENSE, IN REAL TIME
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.08 }}
            >
              The signal is<br />
              <span>stronger together.</span>
            </motion.h1>
            <motion.p
              className="hero-description"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18 }}
            >
              A shared intelligence network for the threats none of us should face alone.
              AI finds the signal. Blockchain keeps the record.
            </motion.p>
            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28 }}
            >
              <Link to="/login" className="button-primary">Enter the network <span aria-hidden="true">↗</span></Link>
              <Link to="/about" className="button-secondary">Explore the system <span aria-hidden="true">→</span></Link>
            </motion.div>
            <div className="hero-note"><span>01</span> BUILT FOR A MORE CONNECTED DEFENSE</div>
          </div>

          <div className="signal-card-depth">
            <motion.aside
              className="signal-card glass-panel"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.25 }}
              aria-label="Live threat signal"
            >
              <div className="signal-card-top">
                <div>
                  <span className="micro-label">NETWORK PULSE</span>
                  <h2>Threat signal</h2>
                </div>
                <span className="live-tag"><i /> LIVE</span>
              </div>
              <div className="signal-chart"><SignalWave data={threatData} height={138} color="#a6f2d2" /></div>
              <div className="signal-readout">
                <span>DETECTION CONFIDENCE</span>
                <strong>{threatData.length ? `${Math.round(threatData[threatData.length - 1] * 100)}%` : '—'}</strong>
              </div>
              <div className="signal-divider" />
              <div className="signal-metrics">
                <div><span>Signals analyzed</span><strong>1,247</strong></div>
                <div><span>Malicious</span><strong className="metric-alert">89%</strong></div>
                <div><span>Network nodes</span><strong>256</strong></div>
              </div>
              <div className="signal-footer"><span>●</span> DECENTRALIZED NETWORK <span className="signal-footer-right">SYNCED JUST NOW</span></div>
            </motion.aside>
          </div>

          <div className="hero-coordinate" aria-hidden="true">45° 31' N<br />122° 40' W</div>
          <div className="scroll-cue"><span /> SCROLL TO EXPLORE</div>
        </section>

        <section className="proof-strip" aria-label="Platform capabilities">
          <span>ONE NETWORK, THREE LAYERS</span>
          <div><i>01</i> AI threat detection</div>
          <div><i>02</i> Blockchain verification</div>
          <div><i>03</i> Collective intelligence</div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="section-heading">
            <div>
              <span className="eyebrow"><span className="status-dot" /> THE ADCTIN METHOD</span>
              <h2>From first signal<br />to shared defense.</h2>
            </div>
            <p>Every contribution makes the network more aware. Every verified signal makes the next response faster.</p>
          </div>
          <div className="steps-grid">
            {[
              { number: '01', title: 'Detect the signal', description: 'Machine learning analyzes URLs, file hashes, and activity patterns to surface emerging threats.', icon: '⌁', tag: 'AI ANALYSIS' },
              { number: '02', title: 'Verify together', description: 'Threat intelligence is recorded on an immutable ledger, building a transparent source of truth.', icon: '⟡', tag: 'ON-CHAIN TRUST' },
              { number: '03', title: 'Defend as one', description: 'Verified intelligence travels across the network so teams can act before a threat spreads.', icon: '↗', tag: 'SHARED RESPONSE' }
            ].map((step, index) => (
              <motion.article
                className="step-card glass-panel"
                key={step.number}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true, amount: 0.25 }}
              >
                <div className="step-card-top"><span>{step.number} / 03</span><span className="step-icon">{step.icon}</span></div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                <span className="step-tag">{step.tag}</span>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="closing-section">
          <div className="closing-orbit" aria-hidden="true"><span /><span /><span /></div>
          <span className="eyebrow"><span className="status-dot" /> THE NETWORK IS OPEN</span>
          <h2>Better intelligence.<br /><span>Shared by design.</span></h2>
          <p>Join a growing community turning individual observations into collective defense.</p>
          <Link to="/login" className="button-primary">Join the network <span aria-hidden="true">↗</span></Link>
        </section>
      </main>

      <footer className="site-footer">
        <Link to="/" className="brand-lockup"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span className="brand-name">ADCTIN</span></Link>
        <span>AI-POWERED DECENTRALIZED CYBER THREAT INTELLIGENCE NETWORK</span>
        <Link to="/about">ABOUT THE NETWORK <span aria-hidden="true">↗</span></Link>
      </footer>
    </div>
  );
};

export default Landing;
