import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Stethoscope, 
  CalendarCheck, 
  FileText, 
  Activity,
  LogOut,
  Building2,
  ShieldCheck,
  ClipboardList
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
  const { auth, logout } = useContext(AuthContext);
  const role = auth?.user?.role || '';

  const getNavItems = () => {
    switch(role) {
      case 'ADMIN':
        return [
          { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
          { name: 'Departments', path: '/admin#departments', icon: <Building2 size={20} /> },
          { name: 'Doctors', path: '/admin#doctors', icon: <Stethoscope size={20} /> },
          { name: 'Receptionists', path: '/admin#receptionists', icon: <Users size={20} /> },
          { name: 'Patients', path: '/admin#patients', icon: <Activity size={20} /> },
        ];
      case 'RECEPTIONIST':
        return [
          { name: 'Queue & Register', path: '/receptionist', icon: <ClipboardList size={20} /> },
          { name: 'Patient Lookup', path: '/receptionist#lookup', icon: <Users size={20} /> },
          { name: 'Manage Staff', path: '/receptionist#staff', icon: <ShieldCheck size={20} /> },
        ];
      case 'DOCTOR':
        return [
          { name: 'My Schedule', path: '/doctor', icon: <CalendarCheck size={20} /> },
          { name: 'Patient Queue', path: '/doctor#queue', icon: <Users size={20} /> },
        ];
      case 'PATIENT':
        return [
          { name: 'My Portal', path: '/patient', icon: <LayoutDashboard size={20} /> },
          { name: 'Book Appointment', path: '/patient#book', icon: <CalendarCheck size={20} /> },
          { name: 'Prescriptions', path: '/patient#prescriptions', icon: <FileText size={20} /> },
        ];
      default:
        return [];
    }
  };

  const navItems = getNavItems();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon flex-center">
          <Stethoscope size={24} color="#FFFFFF" />
        </div>
        <span className="logo-text">AuraHealth</span>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-text">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="nav-item" onClick={logout} style={{ width: '100%' }}>
          <span className="nav-icon"><LogOut size={20} /></span>
          <span className="nav-text">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
