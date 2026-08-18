import React, { useContext } from 'react';
import { Search, Bell, ChevronDown } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import './Header.css';

const Header = ({ title = "Dashboard" }) => {
  const { auth } = useContext(AuthContext);
  
  // Safe access for auth user, in case it's loading or not present during testing
  const userRole = auth?.user?.role || 'User';
  const userName = auth?.user?.name || 'Dr. Sarah Jenkins';

  return (
    <header className="top-header">
      <div className="header-left">
        <h1 className="page-title">{title}</h1>
      </div>

      <div className="header-right">
        <div className="search-container">
          <Search size={18} className="search-icon" />
          <input type="text" placeholder="Search patients, reports..." className="search-input" />
        </div>

        <button className="notification-btn">
          <Bell size={20} />
          <span className="notification-badge">3</span>
        </button>

        <div className="user-profile">
          <div className="user-avatar">
            {/* Initials fallback */}
            <span>SJ</span>
          </div>
          <div className="user-info">
            <span className="user-name">{userName}</span>
            <span className="user-role">{userRole}</span>
          </div>
          <ChevronDown size={16} className="profile-dropdown-icon" />
        </div>
      </div>
    </header>
  );
};

export default Header;
