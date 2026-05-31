import { Link, useLocation } from 'react-router-dom';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import AssignmentIcon from '@mui/icons-material/Assignment';
import DashboardIcon from '@mui/icons-material/Dashboard';
import styles from './Navbar.module.css';

const Navbar = () => {
  const location = useLocation();

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav className={styles.navbar}>
      <div className={styles.container}>
        <Link to="/" className={styles.brand}>
          <LocalHospitalIcon className={styles.brandIcon} />
          <span className={styles.brandText}>Plum Health</span>
        </Link>

        <div className={styles.navLinks}>
          <Link 
            to="/" 
            className={`${styles.navLink} ${isActive('/') && location.pathname === '/' ? styles.active : ''}`}
          >
            <DashboardIcon className={styles.navIcon} />
            <span>Dashboard</span>
          </Link>
          
          <Link 
            to="/submit-claim" 
            className={`${styles.navLink} ${isActive('/submit-claim') ? styles.active : ''}`}
          >
            <AssignmentIcon className={styles.navIcon} />
            <span>Submit Claim</span>
          </Link>
        </div>

        <div className={styles.navActions}>
          <Link to="/submit-claim" className={styles.ctaButton}>
            Submit Claim
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
