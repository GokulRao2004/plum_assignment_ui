import { useState } from 'react';
import axios from 'axios';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DeleteIcon from '@mui/icons-material/Delete';
import styles from './ClaimSubmissionForm.module.css';
import { ErrorOutlineOutlined } from '@mui/icons-material';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

const ALLOWED_TAGS = [
  'PRESCRIPTION',
  'HOSPITAL_BILL',
  'LAB_REPORT',
  'PHARMACY_BILL',
  'DENTAL_REPORT',
  'OTHER'
];

const CLAIM_TYPES = [
  'CONSULTATION',
  'DIAGNOSTIC',
  'PHARMACY',
  'DENTAL',
  'VISION',
  'ALTERNATIVE_MEDICINE'
];

const RELATIONSHIPS = ['SELF', 'SPOUSE', 'CHILD', 'PARENT'];

const ClaimSubmissionForm = () => {
  const [formFields, setFormFields] = useState({
    member_id: '',
    policy_id: '',
    patient_name: '',
    relationship: '',
    claim_type: '',
    treatment_date: '',
    submission_date: new Date().toISOString().split('T')[0],
    claimed_amount: '',
    hospital_name: '',
    pre_auth_present: false
  });

  const [documents, setDocuments] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [missingDocs, setMissingDocs] = useState([]);

  const handleFieldChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormFields(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    const newDocuments = files.map(file => ({
      file,
      tag: 'PRESCRIPTION'
    }));
    setDocuments(newDocuments);
  };

  const handleTagChange = (index, newTag) => {
    setDocuments(prev => prev.map((doc, i) => 
      i === index ? { ...doc, tag: newTag } : doc
    ));
  };

  const handleDeleteDocument = (index) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  const validateForm = () => {
    const required = ['member_id', 'policy_id', 'claim_type', 'treatment_date', 'submission_date', 'claimed_amount', 'hospital_name'];
    for (const field of required) {
      if (!formFields[field]) {
        setErrorMessage(`Please fill in the required field: ${field.replace('_', ' ')}`);
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Clear previous messages
    setSuccessMessage('');
    setErrorMessage('');
    setMissingDocs([]);

    // Validate
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // Build FormData
      const formData = new FormData();
      
      // Append text fields
      formData.append('member_id', formFields.member_id);
      formData.append('policy_id', formFields.policy_id);
      if (formFields.patient_name) formData.append('patient_name', formFields.patient_name);
      if (formFields.relationship) formData.append('relationship', formFields.relationship);
      formData.append('claim_type', formFields.claim_type);
      formData.append('treatment_date', formFields.treatment_date);
      formData.append('submission_date', formFields.submission_date);
      formData.append('claimed_amount', formFields.claimed_amount);
      formData.append('hospital_name', formFields.hospital_name);
      
      if (formFields.pre_auth_present) {
        formData.append('pre_auth_present', 'true');
      }

      // Append documents and tags
      documents.forEach(doc => {
        formData.append('documents', doc.file);
        formData.append('document_tags', doc.tag);
      });

      // Submit to backend using axios
      const response = await axios.post(`${API_BASE_URL}/claims`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      // Success (axios throws on non-2xx status codes)
      setSuccessMessage(response.data.message || 'Claim submitted successfully!');
      
      // Reset form except member_id
      const memberId = formFields.member_id;
      const policyId = formFields.policy_id;
      setFormFields({
        member_id: memberId,
        policy_id: policyId,
        patient_name: '',
        relationship: '',
        claim_type: '',
        treatment_date: '',
        submission_date: new Date().toISOString().split('T')[0],
        claimed_amount: '',
        hospital_name: '',
        pre_auth_present: false
      });
      setDocuments([]);
      
    } catch (error) {
      console.error('Submission error:', error);
      
      if (error.response) {
        // Server responded with error status
        const data = error.response.data;
        
        // Display the message from backend directly
        const backendMessage = data.message || data.error || 'An error occurred while processing your request.';
        setErrorMessage(backendMessage);
        
        // If there are missing documents, show them separately
        if (data.missing && Array.isArray(data.missing) && data.missing.length > 0) {
          setMissingDocs(data.missing);
        }
      } else if (error.request) {
        // Request made but no response received
        setErrorMessage('Network error. Please check your connection and try again.');
      } else {
        // Something else happened
        setErrorMessage('An error occurred while submitting the claim. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2 className={styles.title}>
          <AssignmentTurnedInIcon className={styles.titleIcon} />
          Submit Health Insurance Claim
        </h2>

        <form onSubmit={handleSubmit}>
          {/* Claim Details Section */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Claim Details</h3>

            <div className={styles.fieldRow}>
              <label htmlFor="member_id">Member ID *</label>
              <input
                type="text"
                id="member_id"
                name="member_id"
                value={formFields.member_id}
                onChange={handleFieldChange}
                required
              />
            </div>

            <div className={styles.fieldRow}>
              <label htmlFor="policy_id">Policy ID *</label>
              <input
                type="text"
                id="policy_id"
                name="policy_id"
                value={formFields.policy_id}
                onChange={handleFieldChange}
                required
              />
            </div>

            <div className={styles.fieldRow}>
              <label htmlFor="patient_name">Patient Name</label>
              <input
                type="text"
                id="patient_name"
                name="patient_name"
                value={formFields.patient_name}
                onChange={handleFieldChange}
              />
            </div>

            <div className={styles.fieldRow}>
              <label htmlFor="relationship">Relationship</label>
              <select
                id="relationship"
                name="relationship"
                value={formFields.relationship}
                onChange={handleFieldChange}
              >
                <option value="">Select...</option>
                {RELATIONSHIPS.map(rel => (
                  <option key={rel} value={rel}>{rel}</option>
                ))}
              </select>
            </div>

            <div className={styles.fieldRow}>
              <label htmlFor="claim_type">Claim Type *</label>
              <select
                id="claim_type"
                name="claim_type"
                value={formFields.claim_type}
                onChange={handleFieldChange}
                required
              >
                <option value="">Select...</option>
                {CLAIM_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div className={styles.fieldRow}>
              <label htmlFor="treatment_date">Treatment Date *</label>
              <input
                type="date"
                id="treatment_date"
                name="treatment_date"
                value={formFields.treatment_date}
                onChange={handleFieldChange}
                required
              />
            </div>

            <div className={styles.fieldRow}>
              <label htmlFor="submission_date">Submission Date *</label>
              <input
                type="date"
                id="submission_date"
                name="submission_date"
                value={formFields.submission_date}
                onChange={handleFieldChange}
                required
              />
            </div>

            <div className={styles.fieldRow}>
              <label htmlFor="claimed_amount">Claimed Amount *</label>
              <input
                type="number"
                id="claimed_amount"
                name="claimed_amount"
                value={formFields.claimed_amount}
                onChange={handleFieldChange}
                step="0.01"
                min="0"
                required
              />
            </div>

            <div className={styles.fieldRow}>
              <label htmlFor="hospital_name">Hospital Name *</label>
              <input
                type="text"
                id="hospital_name"
                name="hospital_name"
                value={formFields.hospital_name}
                onChange={handleFieldChange}
                required
              />
            </div>

            <div className={styles.fieldRow}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  name="pre_auth_present"
                  checked={formFields.pre_auth_present}
                  onChange={handleFieldChange}
                />
                Pre-authorization Present
              </label>
            </div>
          </div>

          {/* Documents Section */}
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>
              <UploadFileIcon className={styles.sectionIcon} />
              Documents
            </h3>

            <div className={styles.fieldRow}>
              <label htmlFor="file-upload" className={styles.fileInputLabel}>
                Choose Files
              </label>
              <input
                type="file"
                id="file-upload"
                multiple
                onChange={handleFileChange}
                className={styles.fileInput}
              />
            </div>

            {documents.length > 0 && (
              <div className={styles.fileList}>
                {documents.map((doc, index) => (
                  <div key={index} className={styles.fileRow}>
                    <span className={styles.fileName}>{doc.file.name}</span>
                    <select
                      value={doc.tag}
                      onChange={(e) => handleTagChange(index, e.target.value)}
                      className={styles.tagSelect}
                    >
                      {ALLOWED_TAGS.map(tag => (
                        <option key={tag} value={tag}>{tag}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteDocument(index)}
                      className={styles.deleteButton}
                      aria-label="Delete document"
                    >
                      <DeleteIcon />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Messages */}
          {successMessage && (
            <div className={styles.success}>
              <CheckCircleIcon className={styles.messageIcon} />
              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div className={styles.error}>
              <div>
                <ErrorOutlineOutlined className={styles.messageIcon} />
                {errorMessage}
              </div>
              {missingDocs.length > 0 && (
                <ul className={styles.missingList}>
                  {missingDocs.map((doc, index) => (
                    <li key={index}>{doc}</li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Actions */}
          <div className={styles.actions}>
            <button
              type="submit"
              disabled={isSubmitting}
              className={styles.submitButton}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Claim'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ClaimSubmissionForm;
