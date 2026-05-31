import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import PendingActionsRoundedIcon from '@mui/icons-material/PendingActionsRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import LocalHospitalRoundedIcon from '@mui/icons-material/LocalHospitalRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import styles from './ClaimsDashboard.module.css';
import { fetchClaims } from './claimsApi';

const STATUS_OPTIONS = ['ALL', 'PENDING', 'PROCESSING', 'PENDING_RESUBMISSION', 'COMPLETED'];

const moneyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

function formatMoney(value) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  return moneyFormatter.format(Number(value));
}

function formatDate(value) {
  if (!value) {
    return '—';
  }

  return dateFormatter.format(new Date(value));
}

function getStatusClass(status) {
  const normalized = (status || '').toUpperCase();

  if (normalized === 'COMPLETED') {
    return styles.statusCompleted;
  }

  if (normalized === 'PROCESSING') {
    return styles.statusProcessing;
  }

  if (normalized === 'PENDING') {
    return styles.statusPending;
  }

  if (normalized === 'PENDING_RESUBMISSION') {
    return styles.statusActionRequired;
  }

  return styles.statusNeutral;
}

function getDecisionClass(decision) {
  const normalized = (decision || '').toUpperCase();

  if (normalized === 'APPROVED') {
    return styles.decisionApproved;
  }

  if (normalized === 'PARTIAL') {
    return styles.decisionPartial;
  }

  if (normalized === 'MANUAL_REVIEW') {
    return styles.decisionReview;
  }

  if (normalized === 'REJECTED') {
    return styles.decisionRejected;
  }

  return styles.decisionNeutral;
}

function getSummaryTone(status) {
  const normalized = (status || '').toUpperCase();

  if (normalized === 'COMPLETED') {
    return { icon: CheckCircleRoundedIcon, label: 'Completed' };
  }

  if (normalized === 'PROCESSING') {
    return { icon: PendingActionsRoundedIcon, label: 'Processing' };
  }

  if (normalized === 'PENDING') {
    return { icon: AccessTimeRoundedIcon, label: 'Pending' };
  }

  if (normalized === 'PENDING_RESUBMISSION') {
    return { icon: ErrorOutlineRoundedIcon, label: 'Action Required' };
  }

  return { icon: ErrorOutlineRoundedIcon, label: 'Unknown' };
}

const ClaimsDashboard = () => {
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    let active = true;

    const loadClaims = async () => {
      try {
        setLoading(true);
        const data = await fetchClaims();
        if (!active) {
          return;
        }
        setClaims(Array.isArray(data.claims) ? data.claims : []);
        setError('');
      } catch (loadError) {
        if (!active) {
          return;
        }
        setError(loadError?.response?.data?.message || 'Unable to load claims right now.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadClaims();

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const completed = claims.filter((claim) => (claim.status || '').toUpperCase() === 'COMPLETED').length;
    const processing = claims.filter((claim) => (claim.status || '').toUpperCase() === 'PROCESSING').length;
    const pending = claims.filter((claim) => (claim.status || '').toUpperCase() === 'PENDING').length;
    const actionRequired = claims.filter((claim) => (claim.status || '').toUpperCase() === 'PENDING_RESUBMISSION').length;

    return {
      total: claims.length,
      completed,
      processing,
      pending,
      actionRequired,
    };
  }, [claims]);

  const filteredClaims = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return claims.filter((claim) => {
      const matchesStatus = statusFilter === 'ALL' || (claim.status || '').toUpperCase() === statusFilter;
      const haystack = [
        claim.id,
        claim.member_id,
        claim.policy_id,
        claim.patient_name,
        claim.claim_type,
        claim.hospital_name,
        claim.decision,
        claim.primary_reason,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesQuery = !normalizedQuery || haystack.includes(normalizedQuery);

      return matchesStatus && matchesQuery;
    });
  }, [claims, query, statusFilter]);

  return (
    <div className={styles.page}>
      <div className={styles.ambientOne} />
      <div className={styles.ambientTwo} />

      <div className={styles.shell}>
        <header className={styles.heroCard}>
          <div className={styles.heroCopy}>
            <p className={styles.kicker}>Claims workspace</p>
            <h1 className={styles.title}>Every claim in one clean command center</h1>
            <p className={styles.subtitle}>
              Review the full claim history, open any claim for the complete record, and move quickly between submissions and decisions.
            </p>
            <div className={styles.heroActions}>
              <Link to="/submit-claim" className={styles.primaryButton}>
                Submit a claim
                <ArrowForwardRoundedIcon />
              </Link>
            </div>
          </div>

          <div className={styles.heroStats}>
            <div className={styles.heroStatCard}>
              <AssignmentRoundedIcon />
              <span>Total claims</span>
              <strong>{stats.total}</strong>
            </div>
            <div className={styles.heroStatCard}>
              <CheckCircleRoundedIcon />
              <span>Completed</span>
              <strong>{stats.completed}</strong>
            </div>
            <div className={styles.heroStatCard}>
              <PendingActionsRoundedIcon />
              <span>Processing</span>
              <strong>{stats.processing}</strong>
            </div>
            <div className={styles.heroStatCard}>
              <ErrorOutlineRoundedIcon />
              <span>Action Required</span>
              <strong>{stats.actionRequired}</strong>
            </div>
          </div>
        </header>

        <section className={styles.toolbar}>
          <label className={styles.searchBox}>
            <SearchRoundedIcon />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by member, policy, patient, claim type, hospital, or reason"
            />
          </label>

          <div className={styles.filterGroup}>
            {STATUS_OPTIONS.map((status) => (
              <button
                key={status}
                type="button"
                className={`${styles.filterButton} ${statusFilter === status ? styles.filterButtonActive : ''}`}
                onClick={() => setStatusFilter(status)}
              >
                {status === 'ALL' ? 'All claims' : status}
              </button>
            ))}
          </div>
        </section>

        {loading ? (
          <section className={styles.loadingCard}>Loading claims...</section>
        ) : error ? (
          <section className={styles.errorCard}>{error}</section>
        ) : filteredClaims.length === 0 ? (
          <section className={styles.emptyState}>
            <LocalHospitalRoundedIcon />
            <h2>No claims matched your filters</h2>
            <p>Try a broader search or clear the status filter.</p>
          </section>
        ) : (
          <section className={styles.claimGrid}>
            {filteredClaims.map((claim) => {
              const summaryTone = getSummaryTone(claim.status);
              const ToneIcon = summaryTone.icon;

              return (
                <Link key={claim.id} to={`/claims/${claim.id}`} className={styles.claimCard}>
                  <div className={styles.claimCardHeader}>
                    <div>
                      <p className={styles.claimId}>#{claim.external_id || claim.id}</p>
                      <h2>{claim.patient_name || claim.member_id}</h2>
                      <p className={styles.claimMeta}>
                        {claim.hospital_name || 'No hospital name'} · {claim.claim_type}
                        {claim.policy_id && ` · Policy: ${claim.policy_id}`}
                      </p>
                    </div>

                    <div className={styles.badgeStack}>
                      <span className={`${styles.statusPill} ${getStatusClass(claim.status)}`}>{claim.status || 'UNKNOWN'}</span>
                      <span className={`${styles.decisionPill} ${getDecisionClass(claim.decision)}`}>{claim.decision || 'NO DECISION'}</span>
                    </div>
                  </div>

                  <div className={styles.claimHighlights}>
                    <div>
                      <span>Claimed</span>
                      <strong>{formatMoney(claim.claimed_amount)}</strong>
                    </div>
                    <div>
                      <span>Approved</span>
                      <strong>{formatMoney(claim.approved_amount)}</strong>
                    </div>
                    <div>
                      <span>Confidence</span>
                      <strong>{claim.confidence === null || claim.confidence === undefined ? '—' : `${Math.round(Number(claim.confidence) * 100)}%`}</strong>
                    </div>
                  </div>

                  <p className={styles.reason}>
                    {claim.primary_reason || 'Open the claim to inspect documents, traces, and policy outputs.'}
                  </p>

                  <div className={styles.cardFooter}>
                    <div className={styles.footerChip}>
                      <ToneIcon />
                      {summaryTone.label}
                    </div>
                    <div className={styles.footerChip}>
                      <LocalHospitalRoundedIcon />
                      {claim.document_count || 0} docs
                    </div>
                    <div className={styles.footerChip}>
                      <AccessTimeRoundedIcon />
                      {formatDate(claim.created_at)}
                    </div>
                  </div>
                </Link>
              );
            })}
          </section>
        )}
      </div>
    </div>
  );
};

export default ClaimsDashboard;