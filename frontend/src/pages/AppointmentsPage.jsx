import React, { useState } from 'react';
import { Search, Filter, Calendar, Clock, MoreVertical, CheckCircle2, XCircle } from 'lucide-react';
import './AppointmentsPage.css';

const AppointmentsPage = () => {
  const [appointments] = useState([
    {
      id: 1,
      patientName: 'Emma Thompson',
      patientInitials: 'ET',
      doctorName: 'Dr. Sarah Jenkins',
      time: '09:30 AM',
      date: 'Today',
      type: 'General Checkup',
      status: 'Confirmed'
    },
    {
      id: 2,
      patientName: 'Michael Chen',
      patientInitials: 'MC',
      doctorName: 'Dr. Robert Davis',
      time: '10:45 AM',
      date: 'Today',
      type: 'Dental Consultation',
      status: 'Pending'
    },
    {
      id: 3,
      patientName: 'Sophia Martinez',
      patientInitials: 'SM',
      doctorName: 'Dr. Emily Carter',
      time: '02:00 PM',
      date: 'Today',
      type: 'Cardiology Follow-up',
      status: 'Cancelled'
    },
    {
      id: 4,
      patientName: 'James Wilson',
      patientInitials: 'JW',
      doctorName: 'Dr. Sarah Jenkins',
      time: '03:15 PM',
      date: 'Today',
      type: 'Vaccination',
      status: 'Confirmed'
    },
  ]);

  const getStatusClass = (status) => {
    switch(status.toLowerCase()) {
      case 'confirmed': return 'status-badge-confirmed';
      case 'pending': return 'status-badge-pending';
      case 'cancelled': return 'status-badge-cancelled';
      default: return '';
    }
  };

  return (
    <div className="page-container">
      <div className="page-header flex-between">
        <div className="header-actions">
          <div className="search-box">
            <Search size={18} className="icon" />
            <input type="text" placeholder="Search appointments..." />
          </div>
          <button className="action-btn">
            <Filter size={18} />
            Filters
          </button>
        </div>
        <button className="primary-btn">
          + New Appointment
        </button>
      </div>

      <div className="appointments-grid">
        {appointments.map((appt) => (
          <div key={appt.id} className="premium-card appt-card">
            <div className="appt-card-header flex-between">
              <span className={`status-badge ${getStatusClass(appt.status)}`}>
                {appt.status}
              </span>
              <button className="icon-btn"><MoreVertical size={18} /></button>
            </div>
            
            <div className="appt-patient-info">
              <div className="patient-avatar">{appt.patientInitials}</div>
              <div>
                <h4>{appt.patientName}</h4>
                <p>{appt.type}</p>
              </div>
            </div>

            <div className="appt-details-grid">
              <div className="detail-item">
                <Calendar size={16} />
                <span>{appt.date}</span>
              </div>
              <div className="detail-item">
                <Clock size={16} />
                <span>{appt.time}</span>
              </div>
              <div className="detail-item full-width">
                <div className="doctor-avatar"></div>
                <span>{appt.doctorName}</span>
              </div>
            </div>

            <div className="appt-card-actions">
              {appt.status === 'Pending' && (
                <>
                  <button className="action-btn-success flex-center"><CheckCircle2 size={16} /> Confirm</button>
                  <button className="action-btn-danger flex-center"><XCircle size={16} /> Cancel</button>
                </>
              )}
              {appt.status !== 'Pending' && (
                <button className="action-btn-secondary full-width">View Details</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AppointmentsPage;
