import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import API from '../api/axiosInstance';
import { Shield, User, Phone, Lock, HeartPulse } from 'lucide-react';
import './LoginPage.css';

const LoginPage = () => {
  // Staff Login state
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  
  // Patient Login state
  const [patientName, setPatientName] = useState('');
  const [patientMobile, setPatientMobile] = useState('');

  const [staffError, setStaffError] = useState('');
  const [patientError, setPatientError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleStaffLogin = async (e) => {
    e.preventDefault();
    setStaffError('');
    setLoading(true);

    try {
      const response = await API.post('/auth/login', { mobileNumber, password });
      login(response.data);
      // Route based on role
      const role = response.data.role.toLowerCase();
      navigate(`/${role}`);
    } catch (err) {
      console.error('Login error:', err);
      if (err.response) {
        setStaffError(err.response.data?.message || err.response.data?.error || `Server error: ${err.response.status}`);
      } else if (err.request) {
        setStaffError('Network error: Unable to reach the server. Please check your connection or CORS settings.');
      } else {
        setStaffError(`Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePatientLogin = async (e) => {
    e.preventDefault();
    setPatientError('');
    setLoading(true);

    try {
      const response = await API.post('/auth/patient-login', { name: patientName, mobileNumber: patientMobile });
      login(response.data);
      navigate('/patient');
    } catch (err) {
      console.error('Patient login error:', err);
      if (err.response) {
        setPatientError(err.response.data?.message || err.response.data?.error || `Server error: ${err.response.status}`);
      } else if (err.request) {
        setPatientError('Network error: Unable to reach the server. Please check your connection.');
      } else {
        setPatientError(`Error: ${err.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const setStaffPreset = (mobile, pass) => {
    setMobileNumber(mobile);
    setPassword(pass);
  };

  return (
    <div className="login-container">
      <div className="login-header-main">
        <div className="login-logo flex-center">
          <Shield size={32} color="#FFFFFF" />
        </div>
        <h2>AuraHealth</h2>
        <p>Please select your login type below</p>
      </div>

      <div className="login-cards-wrapper">
        
        {/* PATIENT LOGIN CARD */}
        <div className="login-card premium-card patient-card">
          <div className="card-top-icon">
            <HeartPulse size={28} color="var(--primary)" />
          </div>
          <h3>Patient Portal</h3>
          <p className="card-subtitle">Access your appointments & records</p>
          
          {patientError && <div className="login-error">{patientError}</div>}

          <form onSubmit={handlePatientLogin} className="login-form">
            <div className="form-group">
              <label>Full Name</label>
              <div className="input-with-icon">
                <User size={18} className="input-icon" />
                <input 
                  type="text" 
                  placeholder="e.g. John Doe"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Mobile Number</label>
              <div className="input-with-icon">
                <Phone size={18} className="input-icon" />
                <input 
                  type="text" 
                  placeholder="10-digit number"
                  value={patientMobile}
                  onChange={(e) => setPatientMobile(e.target.value)}
                  required
                />
              </div>
            </div>
            <button type="submit" className="login-submit-btn" disabled={loading}>
              {loading ? 'Authenticating...' : 'Access Portal'}
            </button>
          </form>
        </div>

        {/* STAFF LOGIN CARD */}
        <div className="login-card premium-card staff-card">
          <div className="card-top-icon">
            <Shield size={28} color="var(--secondary)" />
          </div>
          <h3>Staff Access</h3>
          <p className="card-subtitle">For Admins, Doctors & Receptionists</p>

          {staffError && <div className="login-error">{staffError}</div>}

          <form onSubmit={handleStaffLogin} className="login-form">
            <div className="form-group">
              <label>Mobile Number</label>
              <div className="input-with-icon">
                <Phone size={18} className="input-icon" />
                <input 
                  type="text" 
                  placeholder="e.g. 9999999999"
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="form-group">
              <label>Password</label>
              <div className="input-with-icon">
                <Lock size={18} className="input-icon" />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
            <button type="submit" className="login-submit-btn staff-btn" disabled={loading}>
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>

            <div className="login-presets">
              <p>Quick Presets</p>
              <div className="preset-buttons">
                <button type="button" onClick={() => setStaffPreset('9999999999', 'admin123')}>Admin</button>
                <button type="button" onClick={() => setStaffPreset('7777777777', 'rec123')}>Reception</button>
                <button type="button" onClick={() => setStaffPreset('8888888888', 'doc123')}>Doctor</button>
              </div>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
};

export default LoginPage;
