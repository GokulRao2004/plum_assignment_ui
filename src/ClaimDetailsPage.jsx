import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import DescriptionRoundedIcon from '@mui/icons-material/DescriptionRounded';
import FingerprintRoundedIcon from '@mui/icons-material/FingerprintRounded';
import FactCheckRoundedIcon from '@mui/icons-material/FactCheckRounded';
import LocalHospitalRoundedIcon from '@mui/icons-material/LocalHospitalRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import ShieldRoundedIcon from '@mui/icons-material/ShieldRounded';
import TimelineRoundedIcon from '@mui/icons-material/TimelineRounded';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import UploadFileRoundedIcon from '@mui/icons-material/UploadFileRounded';
import styles from './ClaimDetailsPage.module.css';
import { fetchClaimById } from './claimsApi';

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

function formatValue(value) {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  if (typeof value === 'number') {
    return String(value);
  }

  if (typeof value === 'object') {
    return JSON.stringify(value, null, 2);
  }

  return String(value);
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

const ClaimDetailsPage = () => {
  const { claimId } = useParams();
  const navigate = useNavigate();
  const [claim, setClaim] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadClaim = async () => {
      try {
        setLoading(true);
        const data = await fetchClaimById(claimId);
        if (!active) {
          return;
        }
        setClaim(data.claim || null);
        setError('');
      } catch (loadError) {
        if (!active) {
          return;
        }
        setClaim(null);
        setError(loadError?.response?.data?.message || 'Unable to load claim details right now.');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (claimId) {
      loadClaim();
    }

    return () => {
      active = false;
    };
  }, [claimId]);

  const claimFactsEntries = useMemo(() => Object.entries(claim?.claim_facts || {}), [claim]);
  const documentEntries = useMemo(() => claim?.documents || [], [claim]);
  const traceEntries = useMemo(() => claim?.traces || [], [claim]);

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.shell}>
          <div className={styles.stateCard}>Loading claim details...</div>
        </div>
      </div>
    );
  }

  if (error || !claim) {
    return (
      <div className={styles.page}>
        <div className={styles.shell}>
          <div className={styles.stateCard}>
            <p className={styles.kicker}>Claim details</p>
            <h1>{error || 'Claim not found'}</h1>
            <p>{error || 'The claim record could not be located.'}</p>
            <div className={styles.actionRow}>
              <button type="button" className={styles.primaryButton} onClick={() => navigate('/')}>
                Back to dashboard
              </button>
              <Link to="/submit-claim" className={styles.secondaryButton}>
                Submit a new claim
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.ambientOne} />
      <div className={styles.ambientTwo} />

      <div className={styles.shell}>
        <div className={styles.topBar}>
          <button type="button" className={styles.backButton} onClick={() => navigate('/')}>
            <ArrowBackRoundedIcon />
            Back to dashboard
          </button>
          <Link to="/submit-claim" className={styles.secondaryButton}>
            Submit a claim
          </Link>
        </div>

        <header className={styles.heroCard}>
          <div>
            <p className={styles.kicker}>Claim detail page</p>
            <h1 className={styles.title}>{claim.patient_name || claim.member_id}</h1>
            <p className={styles.subtitle}>
              {claim.hospital_name || 'Hospital not specified'} · {claim.claim_type}
            </p>
            <p className={styles.mutedLine}>Claim reference #{claim.external_id || claim.id}</p>
          </div>

          <div className={styles.heroBadges}>
            <span className={`${styles.statusPill} ${getStatusClass(claim.status)}`}>{claim.status || 'UNKNOWN'}</span>
            <span className={`${styles.decisionPill} ${getDecisionClass(claim.decision)}`}>{claim.decision || 'NO DECISION'}</span>
          </div>
        </header>

        {claim.status?.toUpperCase() === 'PENDING_RESUBMISSION' && (
          <section className={styles.actionRequiredBanner}>
            <div className={styles.bannerIcon}>
              <WarningAmberRoundedIcon />
            </div>
            <div className={styles.bannerContent}>
              <h2>Action Required - Document Issue</h2>
              <p className={styles.bannerSubtitle}>Your claim has not been rejected.</p>
              <p className={styles.bannerMessage}>{claim.primary_reason}</p>
              
              {claim.claim_facts?.validation_issues && claim.claim_facts.validation_issues.length > 0 && (
                <div className={styles.issuesList}>
                  <h3>Issues to fix:</h3>
                  <ul>
                    {claim.claim_facts.validation_issues.map((issue, index) => (
                      <li key={index}>
                        <strong>{issue.type?.replace(/_/g, ' ')}:</strong>
                        {issue.type === 'WRONG_DOCUMENT_TYPE' && (
                          <span> Expected <strong>{issue.expected}</strong> but received <strong>{issue.uploaded}</strong> ({issue.filename})</span>
                        )}
                        {issue.type === 'UNREADABLE_DOCUMENT' && (
                          <span> Document <strong>{issue.doc_tag}</strong> ({issue.filename}) cannot be read clearly</span>
                        )}
                        {issue.type === 'PATIENT_NAME_MISMATCH' && issue.patient_names && (
                          <span> {Object.entries(issue.patient_names).map(([tag, name]) => `${tag}: ${name}`).join(', ')}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className={styles.bannerActions}>
                <button type="button" className={styles.uploadButton}>
                  <UploadFileRoundedIcon />
                  Upload Corrected Document(s)
                </button>
                <p className={styles.bannerHelp}>
                  Need help? Make sure your photos are clear and readable, upload the correct document types, and ensure all documents are for the same patient.
                </p>
              </div>
            </div>
          </section>
        )}

        <section className={styles.metricsGrid}>
          <article className={styles.metricCard}>
            <span>Claimed amount</span>
            <strong>{formatMoney(claim.claimed_amount)}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Approved amount</span>
            <strong>{formatMoney(claim.approved_amount)}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Confidence</span>
            <strong>{claim.confidence === null || claim.confidence === undefined ? '—' : `${Math.round(Number(claim.confidence) * 100)}%`}</strong>
          </article>
          <article className={styles.metricCard}>
            <span>Documents</span>
            <strong>{documentEntries.length}</strong>
          </article>
        </section>

        {claim.primary_reason ? (
          <section className={styles.reasonCard}>
            <ShieldRoundedIcon />
            <div>
              <p>Primary reason</p>
              <strong>{claim.primary_reason}</strong>
            </div>
          </section>
        ) : null}

        <section className={styles.contentGrid}>
          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <FactCheckRoundedIcon />
              <h2>Claim information</h2>
            </div>

            <dl className={styles.definitionGrid}>
              <div>
                <dt>Member ID</dt>
                <dd>{claim.member_id || '—'}</dd>
              </div>
              <div>
                <dt>Policy ID</dt>
                <dd>{claim.policy_id || '—'}</dd>
              </div>
              <div>
                <dt>Patient name</dt>
                <dd>{claim.patient_name || '—'}</dd>
              </div>
              <div>
                <dt>Relationship</dt>
                <dd>{claim.relationship || '—'}</dd>
              </div>
              <div>
                <dt>Claim type</dt>
                <dd>{claim.claim_type || '—'}</dd>
              </div>
              <div>
                <dt>Treatment date</dt>
                <dd>{formatDate(claim.treatment_date)}</dd>
              </div>
              <div>
                <dt>Submission date</dt>
                <dd>{formatDate(claim.submission_date)}</dd>
              </div>
              <div>
                <dt>Hospital</dt>
                <dd>{claim.hospital_name || '—'}</dd>
              </div>
              <div>
                <dt>Network hospital</dt>
                <dd>{claim.is_network_hospital ? 'Yes' : 'No'}</dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{formatDate(claim.created_at)}</dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd>{formatDate(claim.updated_at)}</dd>
              </div>
            </dl>
          </article>

          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <TimelineRoundedIcon />
              <h2>Processing timeline</h2>
            </div>

            <div className={styles.timeline}>
              {traceEntries.length === 0 ? (
                <div className={styles.emptyText}>No traces were recorded for this claim.</div>
              ) : (
                traceEntries.map((trace) => (
                  <div key={trace.id} className={styles.timelineItem}>
                    <div className={styles.timelineDot} />
                    <div className={styles.timelineBody}>
                      <div className={styles.timelineHeader}>
                        <h3>{trace.step}</h3>
                        <span className={`${styles.tracePill} ${getStatusClass(trace.status)}`}>{trace.status}</span>
                      </div>
                      <p className={styles.timelineDate}>{formatDate(trace.created_at)}</p>
                      <pre className={styles.codeBlock}>{formatValue(trace.details)}</pre>
                    </div>
                  </div>
                ))
              )}
            </div>
          </article>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <DescriptionRoundedIcon />
            <h2>Documents</h2>
          </div>

          <div className={styles.documentGrid}>
            {documentEntries.length === 0 ? (
              <div className={styles.emptyText}>This claim has no uploaded documents.</div>
            ) : (
              documentEntries.map((document) => (
                <details key={document.id} className={styles.documentCard}>
                  <summary>
                    <div>
                      <strong>{document.doc_tag}</strong>
                      <span>{document.original_filename || document.file_path}</span>
                    </div>
                    <div className={styles.documentSummaryMeta}>
                      <span>{document.doc_confidence === null || document.doc_confidence === undefined ? '—' : `${Math.round(Number(document.doc_confidence) * 100)}% confidence`}</span>
                      <span>{formatDate(document.uploaded_at)}</span>
                    </div>
                  </summary>

                  <div className={styles.documentContent}>
                    <section>
                      <h3>OCR text</h3>
                      <pre className={styles.codeBlock}>{document.ocr_text || 'No OCR text captured.'}</pre>
                    </section>

                    <section>
                      <h3>Extracted fields</h3>
                      <pre className={styles.codeBlock}>{formatValue(document.extracted_fields)}</pre>
                    </section>
                  </div>
                </details>
              ))
            )}
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <FingerprintRoundedIcon />
            <h2>Claim facts</h2>
          </div>

          {claimFactsEntries.length === 0 ? (
            <div className={styles.emptyText}>No claim facts were generated for this record.</div>
          ) : (
            <dl className={styles.factGrid}>
              {claimFactsEntries.map(([key, value]) => (
                <div key={key} className={styles.factCard}>
                  <dt>{key.replace(/_/g, ' ')}</dt>
                  <dd>
                    {typeof value === 'object' && value !== null ? <pre className={styles.codeBlock}>{formatValue(value)}</pre> : formatValue(value)}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <ScheduleRoundedIcon />
            <h2>Record summary</h2>
          </div>

          <div className={styles.summaryGrid}>
            <div>
              <span>Decision</span>
              <strong>{claim.decision || '—'}</strong>
            </div>
            <div>
              <span>Trace count</span>
              <strong>{traceEntries.length}</strong>
            </div>
            <div>
              <span>Document count</span>
              <strong>{documentEntries.length}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong>{claim.status || '—'}</strong>
            </div>
          </div>
        </section>

        <div className={styles.footerActions}>
          <Link to="/" className={styles.secondaryButton}>
            Back to dashboard
          </Link>
          <Link to="/submit-claim" className={styles.primaryButton}>
            Submit another claim
            <VerifiedRoundedIcon />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ClaimDetailsPage;
