import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LandingPage from './LandingPage';
import ClaimSubmissionForm from './ClaimSubmissionForm';
// import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/submit-claim" element={<ClaimSubmissionForm />} />
      </Routes>
    </Router>
  );
}

export default App;
