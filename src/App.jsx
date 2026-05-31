import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './Navbar';
import ClaimSubmissionForm from './ClaimSubmissionForm';
import ClaimsDashboard from './ClaimsDashboard';
import ClaimDetailsPage from './ClaimDetailsPage';

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<ClaimsDashboard />} />
        <Route path="/submit-claim" element={<ClaimSubmissionForm />} />
        <Route path="/claims/:claimId" element={<ClaimDetailsPage />} />
      </Routes>
    </Router>
  );
}

export default App;
