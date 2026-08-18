import React, { useState, useEffect } from 'react';
import { CalendarCheck, Users, Activity, Save, FileText, Clock, ToggleLeft, ToggleRight } from 'lucide-react';
import API from '../api/axiosInstance';
import './DashboardOverview.css';
import './AdminDashboard.css';

const DoctorDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [availability, setAvailability] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [profile, setProfile] = useState(null);
  const [selectedPatient, setSelectedPatient] = useState(null);
  
  // Patient details state
  const [history, setHistory] = useState(null);
  const [prescriptionForm, setPrescriptionForm] = useState({ diagnosis: '', medicines: '', notes: '' });
  const [nextVisitForm, setNextVisitForm] = useState({ nextVisitDate: '', notes: '' });
  const [editingPrescriptionId, setEditingPrescriptionId] = useState(null);
  const [editingNextVisitId, setEditingNextVisitId] = useState(null);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState(null);

  const pendingAppts = appointments.filter(a => a.status !== 'COMPLETED');
  const completedAppts = appointments.filter(a => a.status === 'COMPLETED');

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [profRes, apptRes] = await Promise.all([
        API.get('/doctor/profile'),
        API.get('/doctor/appointments/today')
      ]);
      setProfile(profRes.data);
      setAvailability(profRes.data.availableTime || '');
      setIsAvailable(profRes.data.isAvailable);
      setAppointments(apptRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const updateAvailability = async () => {
    try {
      await API.put('/doctor/availability', { availableTime: availability, isAvailable });
      alert('Availability updated');
    } catch (err) {
      console.error(err);
    }
  };

  const selectPatient = async (patientId, apptId) => {
    try {
      const res = await API.get(`/doctor/patients/${patientId}/history`);
      setHistory(res.data);
      setSelectedPatient(patientId);
      if (apptId) setSelectedAppointmentId(apptId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddPrescription = async (e) => {
    e.preventDefault();
    try {
      if (editingPrescriptionId) {
        await API.put(`/doctor/prescriptions/${editingPrescriptionId}`, prescriptionForm);
        alert('Prescription updated');
        setEditingPrescriptionId(null);
      } else {
        await API.post('/doctor/prescriptions', { patientId: selectedPatient, appointmentId: selectedAppointmentId, ...prescriptionForm });
        alert('Prescription saved');
        loadDashboard(); // Refresh queue to move to completed
      }
      setPrescriptionForm({ diagnosis: '', medicines: '', notes: '' });
      selectPatient(selectedPatient, selectedAppointmentId); // reload history
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePrescription = async (id) => {
    if (!window.confirm("Are you sure you want to delete this prescription?")) return;
    try {
      await API.delete(`/doctor/prescriptions/${id}`);
      alert('Prescription deleted');
      selectPatient(selectedPatient);
    } catch (err) {
      console.error(err);
    }
  };

  const handleScheduleNextVisit = async (e) => {
    e.preventDefault();
    try {
      if (editingNextVisitId) {
        await API.put(`/doctor/next-visits/${editingNextVisitId}`, { patientId: selectedPatient, ...nextVisitForm });
        alert('Next visit updated');
        setEditingNextVisitId(null);
      } else {
        await API.post('/doctor/next-visits', { patientId: selectedPatient, ...nextVisitForm });
        alert('Next visit scheduled');
        loadDashboard(); // Refresh queue
      }
      setNextVisitForm({ nextVisitDate: '', notes: '' });
      selectPatient(selectedPatient, selectedAppointmentId);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteNextVisit = async (id) => {
    if (!window.confirm("Are you sure you want to delete this next visit?")) return;
    try {
      await API.delete(`/doctor/next-visits/${id}`);
      alert('Next visit deleted');
      selectPatient(selectedPatient, selectedAppointmentId);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="welcome-section flex-between">
        <div>
          <h2>Doctor Portal</h2>
          <p>Clinical overview and patient queue.</p>
        </div>
        <div className="premium-card flex-center" style={{gap: '12px', padding: '12px 24px'}}>
          <span style={{fontWeight: 600}}>My Availability:</span>
          <div style={{display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer'}} onClick={() => setIsAvailable(!isAvailable)}>
            {isAvailable ? <ToggleRight size={24} color="var(--primary)" /> : <ToggleLeft size={24} color="var(--text-secondary)" />}
            <span>{isAvailable ? 'Available' : 'Not Available'}</span>
          </div>
          <input 
            type="text" 
            className="search-input" 
            style={{width: '200px'}} 
            value={availability} 
            onChange={e => setAvailability(e.target.value)} 
            placeholder="e.g. 09:00 AM - 05:00 PM"
            disabled={!isAvailable}
          />
          <button className="primary-btn" onClick={updateAvailability} style={{padding: '8px 16px'}}>Update</button>
        </div>
      </div>

      <div className="dashboard-main-grid">
        {/* Left Column: Queue */}
        <div className="premium-card upcoming-appointments">
          <h3>Today's Patient List</h3>
          <p className="text-muted mb-24">Appointments assigned to you today.</p>
          
          <div className="appointment-list" style={{marginBottom: '32px'}}>
            {pendingAppts.length === 0 ? <p>No pending appointments.</p> : pendingAppts.map(appt => (
              <div 
                key={appt.id} 
                className={`appointment-item ${selectedPatient === appt.patientId ? 'active-item' : ''}`}
                onClick={() => selectPatient(appt.patientId, appt.id)}
                style={{ cursor: 'pointer', border: selectedPatient === appt.patientId ? '1px solid var(--primary)' : '' }}
              >
                <div className="appt-time">
                  <span className="time">{appt.timeSlot}</span>
                </div>
                <div className="appt-details">
                  <h4>{appt.patientName}</h4>
                  <p>Status: <span className={`status-${appt.status.toLowerCase()}`} style={{fontWeight: 600}}>{appt.status}</span></p>
                </div>
              </div>
            ))}
          </div>
          
          <h3>Today's Visit History</h3>
          <p className="text-muted mb-24">Completed visits for today.</p>
          <div className="appointment-list">
            {completedAppts.length === 0 ? <p>No completed visits today.</p> : completedAppts.map(appt => (
              <div 
                key={appt.id} 
                className={`appointment-item ${selectedPatient === appt.patientId ? 'active-item' : ''}`}
                onClick={() => selectPatient(appt.patientId, appt.id)}
                style={{ cursor: 'pointer', border: selectedPatient === appt.patientId ? '1px solid var(--primary)' : '', opacity: 0.8 }}
              >
                <div className="appt-time">
                  <span className="time" style={{color: 'var(--text-secondary)'}}>{appt.timeSlot}</span>
                </div>
                <div className="appt-details">
                  <h4>{appt.patientName}</h4>
                  <p>Status: <span className={`status-${appt.status.toLowerCase()}`} style={{fontWeight: 600}}>{appt.status}</span></p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Clinical Details */}
        <div className="premium-card chart-section" style={{ padding: '0', overflow: 'hidden' }}>
          {selectedPatient ? (
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ padding: '24px', background: 'rgba(117, 103, 248, 0.05)', borderBottom: '1px solid var(--border-color)' }}>
                <h3 style={{marginBottom: '4px'}}>Clinical Record</h3>
                <p className="text-muted">Patient ID: #{selectedPatient}</p>
              </div>

              <div style={{ padding: '24px', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '32px' }}>
                
                {/* Prescription Form */}
                <div>
                  <div className="flex-between" style={{marginBottom: '16px'}}>
                    <h4 className="flex-center" style={{gap: '8px'}}><FileText size={18}/> {editingPrescriptionId ? 'Edit Prescription' : 'Write Prescription'}</h4>
                    {editingPrescriptionId && (
                      <button className="icon-btn-danger" onClick={() => {
                        setEditingPrescriptionId(null);
                        setPrescriptionForm({ diagnosis: '', medicines: '', notes: '' });
                      }} style={{padding: '4px 8px', fontSize: '0.8rem'}}>Cancel Edit</button>
                    )}
                  </div>
                  <form onSubmit={handleAddPrescription} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <input type="text" className="search-input" placeholder="Diagnosis" required value={prescriptionForm.diagnosis} onChange={e => setPrescriptionForm({...prescriptionForm, diagnosis: e.target.value})} />
                    <textarea className="search-input" placeholder="Medicines (e.g. Paracetamol 500mg 1x3)" rows="3" required value={prescriptionForm.medicines} onChange={e => setPrescriptionForm({...prescriptionForm, medicines: e.target.value})}></textarea>
                    <input type="text" className="search-input" placeholder="Additional Notes" value={prescriptionForm.notes} onChange={e => setPrescriptionForm({...prescriptionForm, notes: e.target.value})} />
                    <button type="submit" className="primary-btn" style={{alignSelf: 'flex-start'}}>{editingPrescriptionId ? 'Update Prescription' : 'Save Prescription'}</button>
                  </form>
                </div>

                {/* Next Visit Form */}
                <div>
                  <div className="flex-between" style={{marginBottom: '16px'}}>
                    <h4 className="flex-center" style={{gap: '8px'}}><CalendarCheck size={18}/> {editingNextVisitId ? 'Edit Next Visit' : 'Schedule Next Visit'}</h4>
                    {editingNextVisitId && (
                      <button className="icon-btn-danger" onClick={() => {
                        setEditingNextVisitId(null);
                        setNextVisitForm({ nextVisitDate: '', notes: '' });
                      }} style={{padding: '4px 8px', fontSize: '0.8rem'}}>Cancel Edit</button>
                    )}
                  </div>
                  <form onSubmit={handleScheduleNextVisit} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                    <input type="date" className="search-input" required value={nextVisitForm.nextVisitDate} onChange={e => setNextVisitForm({...nextVisitForm, nextVisitDate: e.target.value})} />
                    <input type="text" className="search-input" placeholder="Notes/Reason" required value={nextVisitForm.notes || ''} onChange={e => setNextVisitForm({...nextVisitForm, notes: e.target.value})} style={{flex: 1}} />
                    <button type="submit" className="primary-btn" style={{whiteSpace: 'nowrap'}}>{editingNextVisitId ? 'Update' : 'Schedule'}</button>
                  </form>
                  
                  {history?.nextVisits?.length > 0 && (
                    <div style={{marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '8px'}}>
                      {history.nextVisits.map(nv => (
                        <div key={nv.id} className="flex-between" style={{padding: '12px', background: 'var(--bg-main)', borderRadius: '8px', border: '1px solid var(--border-color)'}}>
                          <div>
                            <strong style={{color: 'var(--primary)'}}>{new Date(nv.nextVisitDate).toLocaleDateString()}</strong>
                            <p style={{fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px'}}>{nv.notes}</p>
                          </div>
                          <div style={{display: 'flex', gap: '8px'}}>
                            <button className="primary-btn" style={{padding: '4px 12px', fontSize: '0.8rem', background: 'var(--accent)'}} onClick={() => {
                              setEditingNextVisitId(nv.id);
                              setNextVisitForm({ nextVisitDate: nv.nextVisitDate, notes: nv.notes || '' });
                            }}>Edit</button>
                            <button className="icon-btn-danger" style={{padding: '4px 12px', fontSize: '0.8rem'}} onClick={() => handleDeleteNextVisit(nv.id)}>Delete</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* History Section */}
                <div>
                  <h4 className="flex-center" style={{justifyContent: 'flex-start', gap: '8px', marginBottom: '16px'}}><Clock size={18}/> Past History</h4>
                  {history?.prescriptions?.length > 0 ? (
                    <div style={{display: 'flex', flexDirection: 'column', gap: '12px'}}>
                      {history.prescriptions.map(p => (
                        <div key={p.id} style={{padding: '16px', background: 'var(--bg-main)', borderRadius: '12px', border: '1px solid var(--border-color)'}}>
                          <div className="flex-between" style={{marginBottom: '8px'}}>
                            <strong style={{color: 'var(--primary)'}}>{p.diagnosis}</strong>
                            <div className="flex-center" style={{gap: '8px'}}>
                              <small className="text-muted">{new Date(p.createdDate).toLocaleDateString()}</small>
                              {new Date(p.createdDate).toDateString() === new Date().toDateString() && (
                                <div style={{display: 'flex', gap: '4px'}}>
                                  <button className="primary-btn" style={{padding: '2px 6px', fontSize: '0.7rem', background: 'var(--accent)'}} onClick={() => {
                                    setEditingPrescriptionId(p.id);
                                    setPrescriptionForm({ diagnosis: p.diagnosis || '', medicines: p.medicines || '', notes: p.notes || '' });
                                  }}>Edit</button>
                                  <button className="icon-btn-danger" style={{padding: '2px 6px', fontSize: '0.7rem'}} onClick={() => handleDeletePrescription(p.id)}>Delete</button>
                                </div>
                              )}
                            </div>
                          </div>
                          <p style={{fontSize: '0.9rem', marginBottom: '4px'}}><strong>Meds:</strong> {p.medicines}</p>
                          <p style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>{p.notes}</p>
                        </div>
                      ))}
                    </div>
                  ) : <p className="text-muted">No past history found.</p>}
                </div>

              </div>
            </div>
          ) : (
            <div className="flex-center" style={{ height: '100%', flexDirection: 'column', color: 'var(--text-secondary)' }}>
              <Users size={48} style={{opacity: 0.3, marginBottom: '16px'}} />
              <p>Select a patient from the queue to view details and write prescriptions.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
