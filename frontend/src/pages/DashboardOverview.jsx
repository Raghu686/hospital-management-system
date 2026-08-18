import React from 'react';
import { Users, CalendarCheck, FileText, Stethoscope, TrendingUp, TrendingDown } from 'lucide-react';
import './DashboardOverview.css';

const StatCard = ({ title, value, icon, trend, trendValue, colorClass }) => (
  <div className="premium-card stat-card">
    <div className="stat-header">
      <div className={`stat-icon-wrapper ${colorClass}`}>
        {icon}
      </div>
      <div className={`stat-trend ${trend === 'up' ? 'trend-up' : 'trend-down'}`}>
        {trend === 'up' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
        <span>{trendValue}</span>
      </div>
    </div>
    <div className="stat-content">
      <h3>{value}</h3>
      <p>{title}</p>
    </div>
  </div>
);

const DashboardOverview = () => {
  return (
    <div className="dashboard-container">
      <div className="welcome-section">
        <h2>Good Morning, Doctor 👋</h2>
        <p>Here is an overview of today's schedule and clinic activity.</p>
      </div>

      <div className="stats-grid">
        <StatCard 
          title="Total Patients" 
          value="1,284" 
          icon={<Users size={24} />} 
          trend="up" 
          trendValue="+12.5%"
          colorClass="icon-primary"
        />
        <StatCard 
          title="Today's Appointments" 
          value="42" 
          icon={<CalendarCheck size={24} />} 
          trend="up" 
          trendValue="+5.2%"
          colorClass="icon-secondary"
        />
        <StatCard 
          title="Pending Reports" 
          value="18" 
          icon={<FileText size={24} />} 
          trend="down" 
          trendValue="-2.1%"
          colorClass="icon-accent"
        />
        <StatCard 
          title="Available Doctors" 
          value="12" 
          icon={<Stethoscope size={24} />} 
          trend="up" 
          trendValue="Stable"
          colorClass="icon-highlight"
        />
      </div>

      <div className="dashboard-main-grid">
        <div className="premium-card chart-section">
          <h3>Patient Activity</h3>
          {/* Placeholder for chart */}
          <div className="chart-placeholder flex-center">
            <span style={{ color: 'var(--text-secondary)' }}>Activity Chart Visualization</span>
          </div>
        </div>

        <div className="premium-card upcoming-appointments">
          <div className="flex-between" style={{ marginBottom: '20px' }}>
            <h3>Upcoming</h3>
            <button className="view-all-btn">View All</button>
          </div>
          
          <div className="appointment-list">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="appointment-item">
                <div className="appt-time">
                  <span className="time">09:{30 + i * 15} AM</span>
                  <span className="duration">15 min</span>
                </div>
                <div className="appt-details">
                  <h4>Michael Chen</h4>
                  <p>General Checkup</p>
                </div>
                <div className="appt-status status-confirmed">Confirmed</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
