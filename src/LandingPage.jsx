import { Link } from 'react-router-dom';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import AssignmentIcon from '@mui/icons-material/Assignment';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import SpeedIcon from '@mui/icons-material/Speed';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import styles from './LandingPage.module.css';

const LandingPage = () => {
  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.logoSection}>
            <LocalHospitalIcon className={styles.logo} />
            <h1 className={styles.title}>Plum Health Insurance</h1>
          </div>
          <p className={styles.subtitle}>
            Your health, our priority. Submit and track your insurance claims with ease.
          </p>
          <Link to="/submit-claim" className={styles.ctaButton}>
            Submit a Claim
            <ArrowForwardIcon className={styles.ctaIcon} />
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className={styles.features}>
        <h2 className={styles.sectionTitle}>Why Choose Plum?</h2>
        <div className={styles.featureGrid}>
          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <SpeedIcon />
            </div>
            <h3 className={styles.featureTitle}>Fast Processing</h3>
            <p className={styles.featureDescription}>
              Claims processed within 24-48 hours with instant status updates.
            </p>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <VerifiedUserIcon />
            </div>
            <h3 className={styles.featureTitle}>Secure & Reliable</h3>
            <p className={styles.featureDescription}>
              Your data is encrypted and protected with industry-leading security standards.
            </p>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <AssignmentIcon />
            </div>
            <h3 className={styles.featureTitle}>Easy Documentation</h3>
            <p className={styles.featureDescription}>
              Upload multiple documents with smart tagging for hassle-free submissions.
            </p>
          </div>

          <div className={styles.featureCard}>
            <div className={styles.featureIcon}>
              <SupportAgentIcon />
            </div>
            <h3 className={styles.featureTitle}>24/7 Support</h3>
            <p className={styles.featureDescription}>
              Our dedicated team is always here to help with your claims and queries.
            </p>
          </div>
        </div>
      </section>

      {/* Coverage Types Section */}
      <section className={styles.coverage}>
        <h2 className={styles.sectionTitle}>Coverage Types</h2>
        <div className={styles.coverageGrid}>
          <div className={styles.coverageItem}>
            <div className={styles.coverageBadge}>🩺</div>
            <h4>Consultation</h4>
          </div>
          <div className={styles.coverageItem}>
            <div className={styles.coverageBadge}>🔬</div>
            <h4>Diagnostic</h4>
          </div>
          <div className={styles.coverageItem}>
            <div className={styles.coverageBadge}>💊</div>
            <h4>Pharmacy</h4>
          </div>
          <div className={styles.coverageItem}>
            <div className={styles.coverageBadge}>🦷</div>
            <h4>Dental</h4>
          </div>
          <div className={styles.coverageItem}>
            <div className={styles.coverageBadge}>👁️</div>
            <h4>Vision</h4>
          </div>
          <div className={styles.coverageItem}>
            <div className={styles.coverageBadge}>🌿</div>
            <h4>Alternative Medicine</h4>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <h2 className={styles.ctaTitle}>Ready to Submit Your Claim?</h2>
        <p className={styles.ctaText}>
          Get started in minutes. Our simple form guides you through every step.
        </p>
        <div className={styles.ctaActions}>
          <Link to="/submit-claim" className={styles.ctaButtonSecondary}>
            Get Started Now
          </Link>
          <Link to="/claims" className={styles.ctaButtonSecondaryAlt}>
            View Claims
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <p>&copy; 2026 Plum Health Insurance. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
