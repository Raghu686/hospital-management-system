import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import AnimatedBackground from '../AnimatedBackground';

const Layout = () => {
  const location = useLocation();
  
  // Format pathname to a readable title
  const path = location.pathname.split('/')[1];
  const title = path ? path.charAt(0).toUpperCase() + path.slice(1) : 'Dashboard';

  return (
    <div className="app-layout">
      <AnimatedBackground />
      <Sidebar />
      <div className="main-content-wrapper">
        <Header title={title} />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
