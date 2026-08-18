import React, { useState, useEffect } from 'react';
import { CalendarCheck, FileText, Bell, Stethoscope, ChevronRight } from 'lucide-react';
import API from '../api/axiosInstance';
import './DashboardOverview.css';

const PatientDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [nextVisits, setNextVisits] = useState([]);
  const [myDoctors, setMyDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  
  const [allDoctors, setAllDoctors] = useState([]);
  const [bookingForm, setBookingForm] = useState({ departmentId: '', doctorId: '', appointmentDate: '' });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [profRes, nvRes, myDocRes, apptRes, presRes, allDocRes] = await Promise.all([
        API.get('/patient/profile'),
        API.get('/patient/next-visits'),
        API.get('/patient/my-doctors'),
        API.get('/patient/appointments'),
        API.get('/patient/prescriptions'),
        API.get('/patient/doctors')
      ]);
      setProfile(profRes.data);
      setNextVisits(nvRes.data);
      setMyDoctors(myDocRes.data);
      setAppointments(apptRes.data);
      setPrescriptions(presRes.data);
      setAllDoctors(allDocRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    try {
      // Find the departmentId from the selected doctor if not explicitly set
      const selectedDoc = allDoctors.find(d => d.id.toString() === bookingForm.doctorId);
      if (!selectedDoc) return;
      
      const dateTimeStr = bookingForm.appointmentDate; // e.g. "2026-08-12T14:30"
      const formattedDate = dateTimeStr.split('T')[0]; // "2026-08-12"
      const formattedTime = dateTimeStr.split('T')[1]; // "14:30"

      const payload = {
        departmentId: selectedDoc.departmentId,
        doctorId: selectedDoc.id,
        appointmentDate: formattedDate,
        timeSlot: formattedTime
      };
      
      await API.post('/patient/appointments', payload);
      alert('Appointment requested successfully');
      setBookingForm({ departmentId: '', doctorId: '', appointmentDate: '' });
      loadDashboard();
    } catch (err) {
      alert(err.response?.data?.message || 'Error booking appointment');
    }
  };

  return (
    <div className="dashboard-container" style={{ maxWidth: '1000px', margin: '0 auto' }}>
      
      <div className="welcome-section" style={{marginBottom: '16px'}}>
        <h2>Hello, {profile?.name || 'Patient'} 👋</h2>
        <p>Welcome to your personal health portal.</p>
      </div>

      {nextVisits.length > 0 && (
        <div className="premium-card" style={{ background: 'linear-gradient(135deg, rgba(79, 197, 181, 0.15), rgba(117, 103, 248, 0.1))', borderColor: 'var(--secondary)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ background: 'var(--card-bg)', padding: '12px', borderRadius: '50%', color: 'var(--secondary)' }}>
            <Bell size={24} />
          </div>
          <div>
            <h4 style={{color: 'var(--text-primary)', marginBottom: '4px'}}>Upcoming Visit Reminder</h4>
            <p style={{fontSize: '0.95rem', color: 'var(--text-secondary)'}}>
              You have a visit scheduled on <strong>{new Date(nextVisits[0].nextVisitDate).toLocaleDateString()}</strong>. Reason: {nextVisits[0].notes}
            </p>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginTop: '16px' }}>
        
        {/* Left Column */}
        <div style={{display: 'flex', flexDirection: 'column', gap: '24px'}}>
          
          <div className="premium-card">
            <h3 className="mb-24 flex-center" style={{justifyContent: 'flex-start', gap: '8px'}}><CalendarCheck size={20} color="var(--primary)"/> Book Appointment</h3>
            <form onSubmit={handleBookAppointment} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label>Select Doctor & Department</label>
                <select className="search-input" required value={bookingForm.doctorId} onChange={e => setBookingForm({...bookingForm, doctorId: e.target.value})}>
                  <option value="">-- Select Doctor --</option>
                  {allDoctors.map(d => (
                    <option key={d.id} value={d.id}>Dr. {d.name} ({d.departmentName})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Preferred Date & Time</label>
                <input type="datetime-local" className="search-input" required value={bookingForm.appointmentDate} onChange={e => setBookingForm({...bookingForm, appointmentDate: e.target.value})} />
              </div>
              <button type="submit" className="primary-btn">Request Appointment</button>
            </form>
          </div>

          <div className="premium-card">
            <h3 className="mb-24 flex-center" style={{justifyContent: 'flex-start', gap: '8px'}}><Stethoscope size={20} color="var(--secondary)"/> My Doctors</h3>
            <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
              {myDoctors.length === 0 ? <p className="text-muted">No registered doctors yet.</p> : myDoctors.map(d => (
                <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '12px', background: 'rgba(100,100,140,0.03)', borderRadius: '12px' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary)', opacity: 0.8, color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>
                    {d.name.charAt(0)}
                  </div>
                  <div style={{flex: 1}}>
                    <h4 style={{fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap'}}>
                      Dr. {d.name}
                      {d.isAvailable ? (
                        <span style={{fontSize: '0.75rem', padding: '2px 8px', background: 'rgba(79, 197, 181, 0.1)', color: 'var(--primary)', borderRadius: '12px', whiteSpace: 'nowrap'}}>
                          Available {d.availableTime && `(${d.availableTime})`}
                        </span>
                      ) : (
                        <span style={{fontSize: '0.75rem', padding: '2px 8px', background: 'rgba(255, 100, 100, 0.1)', color: '#ff4d4f', borderRadius: '12px', whiteSpace: 'nowrap'}}>
                          Not Available
                        </span>
                      )}
                    </h4>
                    <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)'}}>{d.departmentName}</p>
                  </div>
                  <ChevronRight size={16} color="var(--text-secondary)" />
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div style={{display: 'flex', flexDirection: 'column', gap: '24px'}}>
          <div className="premium-card" style={{flex: 1}}>
            <h3 className="mb-24 flex-center" style={{justifyContent: 'flex-start', gap: '8px'}}><FileText size={20} color="var(--accent)"/> Prescription History</h3>
            
            <div style={{display: 'flex', flexDirection: 'column', gap: '16px', maxHeight: '400px', overflowY: 'auto', paddingRight: '8px'}}>
              {prescriptions.length === 0 ? <p className="text-muted">No prescriptions found.</p> : prescriptions.map(p => (
                <div key={p.id} style={{ position: 'relative', paddingLeft: '24px', borderLeft: '2px solid rgba(117, 103, 248, 0.2)' }}>
                  <div style={{ position: 'absolute', left: '-6px', top: '0', width: '10px', height: '10px', borderRadius: '50%', background: 'var(--primary)' }}></div>
                  <div style={{ background: 'var(--bg-main)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                    <div className="flex-between" style={{marginBottom: '8px'}}>
                      <strong style={{fontSize: '1.05rem', color: 'var(--text-primary)'}}>{p.diagnosis}</strong>
                      <span className="text-muted" style={{fontSize: '0.85rem'}}>{new Date(p.createdDate).toLocaleDateString()}</span>
                    </div>
                    <p style={{fontSize: '0.9rem', marginBottom: '8px', color: 'var(--primary)'}}>By: Dr. {p.doctorName}</p>
                    <p style={{fontSize: '0.9rem'}}><strong>Medicines:</strong> {p.medicines}</p>
                    {p.notes && <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px'}}>Note: {p.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PatientDashboard;
