import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { auth, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadgeClass = (role) => {
    switch (role) {
      case 'ADMIN': return 'badge-admin';
      case 'RECEPTIONIST': return 'badge-receptionist';
      case 'DOCTOR': return 'badge-doctor';
      case 'PATIENT': return 'badge-patient';
      default: return 'bg-secondary text-white';
    }
  };

  return (
    <>
      {/* Background Animated Ambient Blobs */}
      <div className="bg-blob-container">
        <div className="bg-blob-1"></div>
        <div className="bg-blob-2"></div>
        <div className="bg-blob-3"></div>
      </div>

      <nav className="navbar navbar-expand-lg navbar-custom sticky-top py-2.5 px-4">
        <div className="container-fluid">
          <div className="navbar-brand d-flex align-items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')} style={{ cursor: 'pointer' }}>
            <div className="d-inline-flex align-items-center justify-content-center text-white rounded-circle p-2" style={{ width: '42px', height: '42px', background: 'var(--brand-gradient)', boxShadow: '0 8px 20px -3px rgba(108, 99, 255, 0.4)' }}>
              <i className="bi bi-hospital-fill fs-5"></i>
            </div>
            <span className="brand-text fs-3 fw-extrabold">CarePulse</span>
            <span className="badge badge-neon-info fs-7 ms-1">LUXURY HMS</span>
          </div>

          {auth.user && (
            <div className="d-flex align-items-center gap-3">
              <div className="text-end d-none d-md-block">
                <div className="fw-bold text-dark small">{auth.user.name}</div>
                <span className={`role-badge ${getRoleBadgeClass(auth.user.role)}`}>
                  {auth.user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="btn btn-outline-danger btn-sm rounded-pill px-3.5 d-flex align-items-center gap-2 fw-bold"
                style={{ borderRadius: '50px', border: '1px solid rgba(244, 63, 94, 0.3)', background: 'rgba(255, 255, 255, 0.8)' }}
              >
                <i className="bi bi-box-arrow-right"></i>
                Logout
              </button>
            </div>
          )}
        </div>
      </nav>
    </>
  );
};

export default Navbar;
