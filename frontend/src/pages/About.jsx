import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import NetworkField from '../components/NetworkField';
import '../styles/tokens.css';
import './About.css';

const About = () => (
  <div className="about-page">
    <header className="site-header">
      <Link to="/" className="brand-lockup" aria-label="ADCTIN home">
        <span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>
        <span className="brand-name">ADCTIN</span>
        <span className="brand-version">NETWORK / 01</span>
      </Link>
      <nav className="site-nav" aria-label="Main navigation">
        <Link to="/">Home</Link>
        <Link to="/login" className="nav-signin">Enter network <span aria-hidden="true">↗</span></Link>
      </nav>
    </header>

    <main>
      <section className="about-hero">
        <NetworkField />
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>
          <span className="eyebrow"><span className="status-dot" /> A DIFFERENT KIND OF INTELLIGENCE</span>
          <h1>Security works<br /><span>better together.</span></h1>
          <p>ADCTIN is a collaborative cyber threat intelligence network that brings AI detection and blockchain verification into one shared defense system.</p>
        </motion.div>
        <span className="about-hero-index">ABOUT THE NETWORK / 001</span>
      </section>

      <section className="about-content">
        <div className="about-intro">
          <span className="eyebrow"><span className="status-dot" /> HOW THE SIGNAL MOVES</span>
          <h2>One observation.<br />A stronger network.</h2>
          <p>Threat indicators can be difficult to verify and even harder to share. ADCTIN connects analysis, trusted records, and real-time collaboration—helping teams turn individual observations into collective awareness.</p>
        </div>
        <div className="about-pillars">
          {[
            { number: '01', title: 'AI-powered detection', text: 'Machine learning analyzes URLs, file hashes, and threat patterns to identify suspicious activity and help teams understand emerging risks.', mark: '⌁' },
            { number: '02', title: 'Verifiable by design', text: 'Blockchain records provide an immutable source of truth for shared threat intelligence and a transparent audit trail.', mark: '⟡' },
            { number: '03', title: 'Privacy with purpose', text: 'Zero-knowledge proof mechanisms are designed to let organizations contribute intelligence without revealing sensitive internal details.', mark: '◇' },
            { number: '04', title: 'A faster response', text: 'Live alerts and a shared view of verified threats help cybersecurity teams respond to new signals with greater context.', mark: '↗' }
          ].map((item, index) => (
            <motion.article
              className="about-pillar glass-panel"
              key={item.number}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: .45, delay: index * .07 }}
              viewport={{ once: true, amount: .25 }}
            >
              <span className="about-pillar-number">{item.number} / 04</span>
              <span className="about-pillar-mark" aria-hidden="true">{item.mark}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="about-join">
        <span className="eyebrow"><span className="status-dot" /> OPEN TO CONTRIBUTORS</span>
        <h2>Bring your signal<br /><span>to the network.</span></h2>
        <p>Join researchers and security teams working toward a more connected defense.</p>
        <Link to="/login" className="button-primary">Get started <span aria-hidden="true">↗</span></Link>
      </section>
    </main>

    <footer className="site-footer">
      <Link to="/" className="brand-lockup"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span><span className="brand-name">ADCTIN</span></Link>
      <span>AI-POWERED DECENTRALIZED CYBER THREAT INTELLIGENCE NETWORK</span>
      <Link to="/">BACK TO HOME <span aria-hidden="true">↗</span></Link>
    </footer>
  </div>
);

export default About;
