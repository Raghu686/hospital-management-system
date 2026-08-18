import React, { useState, useEffect } from 'react';
import { Users, ClipboardList, Plus, Search, Calendar, Stethoscope, Building2 } from 'lucide-react';
import API from '../api/axiosInstance';
import './DashboardOverview.css';
import './AdminDashboard.css'; // Reusing some admin table styles

const ReceptionistDashboard = () => {
  const [activeTab, setActiveTab] = useState('queue'); // queue, register, lookup, staff, history
  
  // Data states
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatientDetail, setSelectedPatientDetail] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState(null);

  // Forms
  const [patientForm, setPatientForm] = useState({ name: '', mobileNumber: '', age: '', gender: 'MALE', assignments: [] });
  const [doctorForm, setDoctorForm] = useState({ name: '', mobileNumber: '', password: '', specialization: '', departmentId: '' });
  const [deptForm, setDeptForm] = useState({ name: '', description: '' });

  // History Tab States
  const [historyDate, setHistoryDate] = useState('');
  const [historyAppointments, setHistoryAppointments] = useState([]);
  const [historySelectedDept, setHistorySelectedDept] = useState('');

  useEffect(() => {
    loadDashboardData();
  }, [activeTab]);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'queue') {
        const todayStr = new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
        const res = await API.get(`/receptionist/appointments/today?date=${todayStr}`);
        setTodayAppointments(res.data);
      } else if (activeTab === 'lookup') {
        const res = await API.get('/receptionist/patients');
        setPatients(res.data);
      } else if (activeTab === 'staff') {
        const [dRes, docRes] = await Promise.all([
          API.get('/admin/departments'), // Receptionist is allowed to call this per controller
          API.get('/receptionist/doctors/all')
        ]);
        setDepartments(dRes.data);
        setDoctors(docRes.data);
      } else if (activeTab === 'register') {
        const [dRes, docRes] = await Promise.all([
          API.get('/admin/departments'),
          API.get('/receptionist/doctors/all')
        ]);
        setDepartments(dRes.data);
        setDoctors(docRes.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadPatientDetail = async (patientId) => {
    try {
      const res = await API.get(`/receptionist/patients/${patientId}/detail`);
      setSelectedPatientDetail(res.data);
    } catch (err) {
      console.error(err);
      alert('Error fetching patient details');
    }
  };

  const handleRegisterPatient = async (e) => {
    e.preventDefault();
    try {
      await API.post('/receptionist/patients', patientForm);
      alert('Patient Registered Successfully');
      setPatientForm({ name: '', mobileNumber: '', age: '', gender: 'MALE', assignments: [] });
      setActiveTab('queue'); // redirect to queue
    } catch (err) {
      const msg = err.response?.data?.message || '';
      if (msg.startsWith('DUPLICATE_MOBILE')) {
        const parts = msg.split(':');
        const patientId = parts[1];
        alert('Patient with this mobile number already exists. Loading profile...');
        loadPatientDetail(patientId);
      } else {
        alert(msg || 'Error registering patient');
      }
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      await API.post('/receptionist/doctors', doctorForm);
      alert('Doctor Added Successfully');
      setDoctorForm({ name: '', mobileNumber: '', password: '', specialization: '', departmentId: '' });
      loadDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding doctor');
    }
  };

  const handleAddDepartment = async (e) => {
    e.preventDefault();
    try {
      await API.post('/admin/departments', deptForm);
      alert('Department Added Successfully');
      setDeptForm({ name: '', description: '' });
      loadDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding department');
    }
  };

  const handleUpdateStatus = async (id, status) => {
    try {
      await API.put(`/receptionist/appointments/${id}/status`, { status });
      loadDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSelectDepartment = async (deptId) => {
    if (deptId === selectedDepartment) {
      setSelectedDepartment(null);
    } else {
      setSelectedDepartment(deptId);
      // Refetch doctors to guarantee fresh availability
      try {
        const res = await API.get('/receptionist/doctors/all');
        setDoctors(res.data);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const fetchHistoryAppointments = async (dateStr) => {
    try {
      const res = await API.get(`/receptionist/appointments/today?date=${dateStr}`);
      setHistoryAppointments(res.data);
      setHistorySelectedDept('');
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="welcome-section">
        <h2>Reception Desk</h2>
        <p>Manage patient queue, registrations, and staff.</p>
      </div>

      <div className="admin-tabs premium-card">
        <button className={activeTab === 'queue' ? 'active' : ''} onClick={() => setActiveTab('queue')}>Today's Queue</button>
        <button className={activeTab === 'register' ? 'active' : ''} onClick={() => setActiveTab('register')}>Register Patient</button>
        <button className={activeTab === 'lookup' ? 'active' : ''} onClick={() => setActiveTab('lookup')}>Patient Lookup</button>
        <button className={activeTab === 'staff' ? 'active' : ''} onClick={() => setActiveTab('staff')}>Manage Staff & Depts</button>
        <button className={activeTab === 'history' ? 'active' : ''} onClick={() => setActiveTab('history')}>Patient History</button>
      </div>

      {activeTab === 'queue' && (
        <div className="admin-section premium-card">
          <h3>Today's Patient Queue</h3>
          <p className="text-muted mb-24">Appointments scheduled for today.</p>
          
          {loading ? <p>Loading...</p> : (
            <div className="appointment-list">
              {todayAppointments.length === 0 ? <p>No appointments today.</p> : todayAppointments.map(appt => (
                <div key={appt.id} className="appointment-item" style={{cursor: 'pointer'}} onClick={() => loadPatientDetail(appt.patientId)}>
                  <div className="appt-time">
                    <span className="time">{appt.timeSlot}</span>
                  </div>
                  <div className="appt-details">
                    <h4>{appt.patientName}</h4>
                    <p>Dr. {appt.doctorName} ({appt.departmentName})</p>
                  </div>
                  <div className={`appt-status status-${appt.status.toLowerCase()}`}>{appt.status}</div>
                  
                  {appt.status === 'BOOKED' && (
                    <div style={{display: 'flex', gap: '8px'}}>
                      <button onClick={(e) => { e.stopPropagation(); handleUpdateStatus(appt.id, 'ARRIVED'); }} className="primary-btn" style={{padding: '6px 12px', fontSize: '0.8rem', backgroundColor: 'var(--accent)'}}>Mark Arrived</button>
                      <button onClick={(e) => { e.stopPropagation(); handleUpdateStatus(appt.id, 'CANCELLED'); }} className="icon-btn-danger" style={{padding: '6px 12px', fontSize: '0.8rem'}}>Cancel</button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'register' && (
        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
          {/* Register Patient Form */}
          <div className="admin-section premium-card" style={{ flex: 1 }}>
            <h3>Register New Patient</h3>
            <form className="login-form mt-24" onSubmit={handleRegisterPatient}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" className="search-input" value={patientForm.name} onChange={e => setPatientForm({...patientForm, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Mobile Number (For Login)</label>
                <input type="text" className="search-input" value={patientForm.mobileNumber} onChange={e => setPatientForm({...patientForm, mobileNumber: e.target.value})} required />
              </div>
              <div className="flex-between" style={{gap: '16px'}}>
                <div className="form-group" style={{flex: 1}}>
                  <label>Age</label>
                  <input type="number" className="search-input" value={patientForm.age} onChange={e => setPatientForm({...patientForm, age: e.target.value})} required />
                </div>
                <div className="form-group" style={{flex: 1}}>
                  <label>Gender</label>
                  <select className="search-input" value={patientForm.gender} onChange={e => setPatientForm({...patientForm, gender: e.target.value})}>
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              </div>
              <div className="form-group mt-24">
                <label>Assign Departments & Doctors (Optional)</label>
                {patientForm.assignments.map((assignment, index) => (
                  <div key={index} className="flex-between" style={{gap: '12px', marginBottom: '12px'}}>
                    <select className="search-input" style={{flex: 1}} value={assignment.departmentId || ''} onChange={e => {
                      const newAssignments = [...patientForm.assignments];
                      newAssignments[index].departmentId = e.target.value;
                      newAssignments[index].doctorId = ''; // reset doctor
                      setPatientForm({...patientForm, assignments: newAssignments});
                    }}>
                      <option value="">Select Department</option>
                      {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    
                    <select className="search-input" style={{flex: 1}} value={assignment.doctorId || ''} onChange={e => {
                      const newAssignments = [...patientForm.assignments];
                      newAssignments[index].doctorId = e.target.value;
                      setPatientForm({...patientForm, assignments: newAssignments});
                    }}>
                      <option value="">Select Doctor</option>
                      {doctors.filter(doc => doc.departmentId.toString() === assignment.departmentId.toString()).map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                    
                    <button type="button" className="icon-btn-danger" onClick={() => {
                      const newAssignments = patientForm.assignments.filter((_, i) => i !== index);
                      setPatientForm({...patientForm, assignments: newAssignments});
                    }}>X</button>
                  </div>
                ))}
                <button type="button" className="primary-btn" style={{padding: '6px 12px', fontSize: '0.8rem', background: 'var(--secondary)'}} onClick={() => {
                  setPatientForm({...patientForm, assignments: [...patientForm.assignments, { departmentId: '', doctorId: '' }]});
                }}>+ Add Assignment</button>
              </div>
              <button type="submit" className="primary-btn mt-24">Complete Registration</button>
            </form>
          </div>

          {/* Add Doctor Form */}
          <div className="admin-section premium-card" style={{ flex: 1 }}>
            <h3>Add New Doctor</h3>
            <form className="login-form mt-24" onSubmit={handleAddDoctor}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" className="search-input" value={doctorForm.name} onChange={e => setDoctorForm({...doctorForm, name: e.target.value})} required />
              </div>
              <div className="flex-between" style={{gap: '16px'}}>
                <div className="form-group" style={{flex: 1}}>
                  <label>Mobile Number</label>
                  <input type="text" className="search-input" value={doctorForm.mobileNumber} onChange={e => setDoctorForm({...doctorForm, mobileNumber: e.target.value})} required />
                </div>
                <div className="form-group" style={{flex: 1}}>
                  <label>Password</label>
                  <input type="password" className="search-input" value={doctorForm.password} onChange={e => setDoctorForm({...doctorForm, password: e.target.value})} required />
                </div>
              </div>
              <div className="form-group">
                <label>Specialization</label>
                <input type="text" className="search-input" value={doctorForm.specialization} onChange={e => setDoctorForm({...doctorForm, specialization: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Department</label>
                <select className="search-input" value={doctorForm.departmentId} onChange={e => setDoctorForm({...doctorForm, departmentId: e.target.value})} required>
                  <option value="">-- Select Department --</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="secondary-btn mt-24" style={{width: '100%'}}>Register Doctor</button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'lookup' && (
        <div className="admin-section premium-card">
          <div className="flex-between mb-24">
            <h3>Patient Lookup</h3>
            <div className="search-box">
              <Search size={18} className="icon"/>
              <input type="text" placeholder="Search name or mobile..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
            </div>
          </div>
          <table className="admin-table">
            <thead><tr><th>ID</th><th>Name</th><th>Mobile</th><th>Age/Gender</th></tr></thead>
            <tbody>
              {patients.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.mobileNumber.includes(searchQuery)).map(p => (
                <tr key={p.id} onClick={() => loadPatientDetail(p.id)} style={{cursor: 'pointer'}}>
                  <td>#{p.id}</td><td>{p.name}</td><td>{p.mobileNumber}</td><td>{p.age} / {p.gender}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'staff' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
            <div className="admin-section premium-card" style={{ flex: 1 }}>
              <h3>Departments</h3>
              <table className="admin-table mt-24">
                <thead><tr><th>Name</th><th>Description</th></tr></thead>
                <tbody>
                  {departments.map(d => (
                    <tr key={d.id} onClick={() => handleSelectDepartment(d.id)} className={d.id === selectedDepartment ? 'selected-row' : ''} style={{cursor: 'pointer'}}>
                      <td>{d.name}</td><td>{d.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-section premium-card" style={{ flex: 1 }}>
              <h3>Add New Department</h3>
              <form className="login-form mt-24" onSubmit={handleAddDepartment}>
                <div className="form-group">
                  <label>Department Name</label>
                  <input type="text" className="search-input" value={deptForm.name} onChange={e => setDeptForm({...deptForm, name: e.target.value})} required />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <input type="text" className="search-input" value={deptForm.description} onChange={e => setDeptForm({...deptForm, description: e.target.value})} required />
                </div>
                <button type="submit" className="primary-btn mt-24" style={{width: '100%'}}>Create Department</button>
              </form>
            </div>
          </div>

          <div className="admin-section premium-card">
            <h3>Doctors</h3>
            <table className="admin-table mt-24">
              <thead><tr><th>Name</th><th>Specialization</th><th>Dept</th><th>Availability</th></tr></thead>
              <tbody>
                {doctors.filter(d => !selectedDepartment || d.departmentId === selectedDepartment).map(d => (
                  <tr key={d.id}>
                    <td>{d.name}</td>
                    <td>{d.specialization}</td>
                    <td>{d.departmentName}</td>
                    <td>
                      {d.isAvailable ? (
                        <span style={{fontSize: '0.85rem', padding: '4px 8px', background: 'rgba(79, 197, 181, 0.1)', color: 'var(--primary)', borderRadius: '12px', whiteSpace: 'nowrap'}}>
                          Available {d.availableTime && `(${d.availableTime})`}
                        </span>
                      ) : (
                        <span style={{fontSize: '0.85rem', padding: '4px 8px', background: 'rgba(255, 100, 100, 0.1)', color: '#ff4d4f', borderRadius: '12px', whiteSpace: 'nowrap'}}>
                          Not Available
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
        <div className="admin-section premium-card">
          <h3>Patient History by Date</h3>
          <p className="text-muted mb-24">Select a date and department to view patient records.</p>
          <div style={{display: 'flex', gap: '24px', flexWrap: 'wrap'}}>
            <div style={{flex: 1, minWidth: '300px'}}>
               <div className="form-group">
                 <label>Select Date</label>
                 <input type="date" className="search-input" value={historyDate} onChange={e => {
                    setHistoryDate(e.target.value);
                    fetchHistoryAppointments(e.target.value);
                 }} />
               </div>
               
               {historyDate && historyAppointments.length === 0 && (
                 <p className="mt-24 text-muted">No appointments found for this date.</p>
               )}

               {historyDate && historyAppointments.length > 0 && (
                 <div className="mt-24">
                   <h4 style={{marginBottom: '12px'}}>Select Department</h4>
                   <div style={{display: 'flex', flexDirection: 'column', gap: '8px'}}>
                     {Array.from(new Set(historyAppointments.map(a => a.departmentName))).map(dept => (
                       <button 
                         key={dept} 
                         className={historySelectedDept === dept ? 'primary-btn' : 'secondary-btn'} 
                         style={{justifyContent: 'space-between', padding: '12px 16px'}}
                         onClick={() => setHistorySelectedDept(dept)}
                       >
                         <span>{dept}</span>
                         <span style={{fontSize: '0.8rem', background: 'rgba(255,255,255,0.2)', padding: '2px 8px', borderRadius: '12px'}}>
                           {historyAppointments.filter(a => a.departmentName === dept).length}
                         </span>
                       </button>
                     ))}
                   </div>
                 </div>
               )}
            </div>

            {historySelectedDept && (
              <div style={{flex: 2, minWidth: '300px'}}>
                <h4>Patients for {historySelectedDept}</h4>
                <div className="appointment-list mt-24">
                  {historyAppointments.filter(a => a.departmentName === historySelectedDept)
                    .sort((a,b) => a.timeSlot.localeCompare(b.timeSlot))
                    .map(appt => (
                      <div key={appt.id} className="appointment-item" style={{cursor: 'pointer'}} onClick={() => loadPatientDetail(appt.patientId)}>
                        <div className="appt-time"><span className="time">{appt.timeSlot}</span></div>
                        <div className="appt-details">
                          <h4>{appt.patientName}</h4>
                          <p>Dr. {appt.doctorName}</p>
                        </div>
                        <div className={`appt-status status-${appt.status.toLowerCase()}`}>{appt.status}</div>
                      </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {selectedPatientDetail && (
        <div className="modal-overlay" onClick={() => setSelectedPatientDetail(null)} style={{position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000}}>
          <div className="modal-content premium-card" onClick={e => e.stopPropagation()} style={{width: '90%', maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto'}}>
            <div className="flex-between mb-24">
              <h2>Patient Profile: {selectedPatientDetail.patient.name}</h2>
              <button className="icon-btn-danger" onClick={() => setSelectedPatientDetail(null)}>X</button>
            </div>
            <div style={{display: 'flex', gap: '24px', flexWrap: 'wrap'}}>
              <div style={{flex: 1, minWidth: '300px'}}>
                <h4>Details</h4>
                <p><strong>ID:</strong> {selectedPatientDetail.patient.uniquePatientCode}</p>
                <p><strong>Mobile:</strong> {selectedPatientDetail.patient.mobileNumber}</p>
                <p><strong>Age/Gender:</strong> {selectedPatientDetail.patient.age} / {selectedPatientDetail.patient.gender}</p>
                
                <h4 className="mt-24">Registered Under</h4>
                {selectedPatientDetail.assignments?.length > 0 ? (
                  <ul>
                    {selectedPatientDetail.assignments.map((a, i) => (
                      <li key={i}>{a.departmentName} - Dr. {a.doctorName}</li>
                    ))}
                  </ul>
                ) : <p>No assignments.</p>}
                
                <h4 className="mt-24">Upcoming Visits</h4>
                {selectedPatientDetail.nextVisits?.length > 0 ? (
                  <ul>
                    {selectedPatientDetail.nextVisits.map((nv, i) => (
                      <li key={i}>{new Date(nv.nextVisitDate).toLocaleDateString()} with Dr. {nv.doctorName} - {nv.reason}</li>
                    ))}
                  </ul>
                ) : <p>No upcoming visits.</p>}
              </div>
              
              <div style={{flex: 1, minWidth: '300px'}}>
                <h4>Visit History</h4>
                {selectedPatientDetail.visitHistory?.length > 0 ? (
                  <div style={{display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '12px'}}>
                    {selectedPatientDetail.visitHistory.map((v, i) => (
                      <div key={i} style={{padding: '12px', background: 'var(--bg-main)', borderRadius: '8px', border: '1px solid var(--border-color)'}}>
                        <div className="flex-between"><strong style={{color: 'var(--primary)'}}>{v.date}</strong><span className={`status-${v.status.toLowerCase()}`}>{v.status}</span></div>
                        <p style={{margin: '8px 0'}}>Dr. {v.doctorName} ({v.departmentName})</p>
                        {v.prescriptionText && (
                          <div style={{background: 'var(--card-bg)', padding: '8px', borderRadius: '4px', fontSize: '0.9rem', marginTop: '8px'}}>
                            <strong>Prescription:</strong> {v.prescriptionText}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : <p>No past visits.</p>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReceptionistDashboard;
