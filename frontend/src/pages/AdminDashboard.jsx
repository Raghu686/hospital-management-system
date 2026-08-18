import React, { useState, useEffect } from 'react';
import { Building2, Stethoscope, Users, Activity, Trash2, Plus } from 'lucide-react';
import API from '../api/axiosInstance';
import './DashboardOverview.css'; // Reusing dashboard styles
import './AdminDashboard.css';

const StatCard = ({ title, value, icon, colorClass }) => (
  <div className="premium-card stat-card">
    <div className="stat-header">
      <div className={`stat-icon-wrapper ${colorClass}`}>
        {icon}
      </div>
    </div>
    <div className="stat-content">
      <h3>{value}</h3>
      <p>{title}</p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview'); // overview, departments, doctors, receptionists, patients
  const [stats, setStats] = useState({ totalDepartments: 0, totalDoctors: 0, totalPatients: 0, totalAppointmentsToday: 0 });
  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [receptionists, setReceptionists] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPatientDetail, setSelectedPatientDetail] = useState(null);

  // Forms
  const [deptForm, setDeptForm] = useState({ name: '', description: '' });
  const [docForm, setDocForm] = useState({ name: '', mobileNumber: '', password: '', specialization: '', departmentId: '' });
  const [recForm, setRecForm] = useState({ name: '', mobileNumber: '', password: '' });

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [sRes, dRes, docRes, rRes, pRes] = await Promise.all([
        API.get('/admin/stats'),
        API.get('/admin/departments'),
        API.get('/admin/doctors'),
        API.get('/admin/receptionists'),
        API.get('/admin/patients'),
      ]);
      setStats(sRes.data);
      setDepartments(dRes.data);
      setDoctors(docRes.data);
      setReceptionists(rRes.data);
      setPatients(pRes.data);
    } catch (err) {
      console.error("Error loading admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    try {
      await API.post('/admin/departments', deptForm);
      setDeptForm({ name: '', description: '' });
      loadAllData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating department');
    }
  };

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    try {
      await API.post('/admin/doctors', docForm);
      setDocForm({ name: '', mobileNumber: '', password: '', specialization: '', departmentId: '' });
      loadAllData();
      alert('Doctor created successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating doctor');
    }
  };

  const handleCreateReceptionist = async (e) => {
    e.preventDefault();
    try {
      await API.post('/admin/receptionists', recForm);
      setRecForm({ name: '', mobileNumber: '', password: '' });
      loadAllData();
      alert('Receptionist created successfully');
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating receptionist');
    }
  };

  const handleDeleteDept = async (id) => {
    if(!window.confirm('Delete this department?')) return;
    try {
      await API.delete(`/admin/departments/${id}`);
      loadAllData();
    } catch (err) {
      alert('Error deleting department');
    }
  };

  const handlePatientClick = async (patientId) => {
    try {
      const res = await API.get(`/receptionist/patients/${patientId}/detail`);
      setSelectedPatientDetail(res.data);
    } catch (err) {
      console.error(err);
      alert('Error fetching patient details');
    }
  };

  if (loading) {
    return <div className="flex-center" style={{ height: '50vh' }}>Loading Admin Data...</div>;
  }

  return (
    <div className="dashboard-container">
      <div className="welcome-section">
        <h2>Hospital Administration</h2>
        <p>System Overview & Management</p>
      </div>

      <div className="admin-tabs premium-card">
        <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}>Overview</button>
        <button className={activeTab === 'departments' ? 'active' : ''} onClick={() => setActiveTab('departments')}>Departments</button>
        <button className={activeTab === 'doctors' ? 'active' : ''} onClick={() => setActiveTab('doctors')}>Doctors</button>
        <button className={activeTab === 'receptionists' ? 'active' : ''} onClick={() => setActiveTab('receptionists')}>Receptionists</button>
        <button className={activeTab === 'patients' ? 'active' : ''} onClick={() => setActiveTab('patients')}>Patients</button>
      </div>

      {activeTab === 'overview' && (
        <div className="stats-grid">
          <StatCard title="Total Departments" value={stats.totalDepartments} icon={<Building2 size={24} />} colorClass="icon-primary" />
          <StatCard title="Active Doctors" value={stats.totalDoctors} icon={<Stethoscope size={24} />} colorClass="icon-secondary" />
          <StatCard title="Total Patients" value={stats.totalPatients} icon={<Users size={24} />} colorClass="icon-highlight" />
          <StatCard title="Today's Appointments" value={stats.totalAppointmentsToday} icon={<Activity size={24} />} colorClass="icon-accent" />
        </div>
      )}

      {activeTab === 'departments' && (
        <div className="admin-section premium-card">
          <div className="flex-between mb-24">
            <h3>Department Management</h3>
          </div>
          <form className="admin-form" onSubmit={handleCreateDept}>
            <input type="text" placeholder="Department Name" required value={deptForm.name} onChange={e => setDeptForm({...deptForm, name: e.target.value})} />
            <input type="text" placeholder="Description" required value={deptForm.description} onChange={e => setDeptForm({...deptForm, description: e.target.value})} />
            <button type="submit" className="primary-btn flex-center"><Plus size={16} style={{marginRight: '8px'}}/> Add Dept</button>
          </form>

          <table className="admin-table">
            <thead><tr><th>ID</th><th>Name</th><th>Description</th><th>Actions</th></tr></thead>
            <tbody>
              {departments.map(d => (
                <tr key={d.id}>
                  <td>#{d.id}</td><td>{d.name}</td><td>{d.description}</td>
                  <td><button onClick={() => handleDeleteDept(d.id)} className="icon-btn-danger"><Trash2 size={16}/></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'doctors' && (
        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
          <div className="admin-section premium-card" style={{ flex: 1 }}>
            <h3>Doctor Management</h3>
            <p className="text-muted mb-24">Directory of active doctors.</p>
            <table className="admin-table">
              <thead><tr><th>ID</th><th>Name</th><th>Specialization</th><th>Dept</th></tr></thead>
              <tbody>
                {doctors.map(d => (
                  <tr key={d.id}>
                    <td>#{d.id}</td><td>{d.name}</td><td>{d.specialization}</td><td>{d.departmentName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin-section premium-card" style={{ flex: 1 }}>
            <h3>Register New Doctor</h3>
            <form className="login-form mt-24" onSubmit={handleCreateDoctor}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" className="search-input" value={docForm.name} onChange={e => setDocForm({...docForm, name: e.target.value})} required />
              </div>
              <div className="flex-between" style={{gap: '16px'}}>
                <div className="form-group" style={{flex: 1}}>
                  <label>Mobile Number</label>
                  <input type="text" className="search-input" value={docForm.mobileNumber} onChange={e => setDocForm({...docForm, mobileNumber: e.target.value})} required />
                </div>
                <div className="form-group" style={{flex: 1}}>
                  <label>Password</label>
                  <input type="password" className="search-input" value={docForm.password} onChange={e => setDocForm({...docForm, password: e.target.value})} required />
                </div>
              </div>
              <div className="form-group">
                <label>Specialization</label>
                <input type="text" className="search-input" value={docForm.specialization} onChange={e => setDocForm({...docForm, specialization: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Department</label>
                <select className="search-input" value={docForm.departmentId} onChange={e => setDocForm({...docForm, departmentId: e.target.value})} required>
                  <option value="">-- Select Department --</option>
                  {departments.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
              <button type="submit" className="primary-btn mt-24" style={{width: '100%'}}>Create Doctor</button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'receptionists' && (
        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
          <div className="admin-section premium-card" style={{ flex: 1 }}>
            <h3>Receptionist Directory</h3>
            <table className="admin-table mt-24">
              <thead><tr><th>ID</th><th>Name</th><th>Mobile</th></tr></thead>
              <tbody>
                {receptionists.map(r => (
                  <tr key={r.id}>
                    <td>#{r.id}</td><td>{r.name}</td><td>{r.mobileNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="admin-section premium-card" style={{ flex: 1 }}>
            <h3>Register Receptionist</h3>
            <form className="login-form mt-24" onSubmit={handleCreateReceptionist}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" className="search-input" value={recForm.name} onChange={e => setRecForm({...recForm, name: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Mobile Number</label>
                <input type="text" className="search-input" value={recForm.mobileNumber} onChange={e => setRecForm({...recForm, mobileNumber: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input type="password" className="search-input" value={recForm.password} onChange={e => setRecForm({...recForm, password: e.target.value})} required />
              </div>
              <button type="submit" className="primary-btn mt-24" style={{width: '100%'}}>Create Receptionist</button>
            </form>
          </div>
        </div>
      )}

      {activeTab === 'patients' && (
        <div className="admin-section premium-card">
          <h3>Patient Directory (Read-Only)</h3>
          <table className="admin-table mt-24">
            <thead><tr><th>ID</th><th>Name</th><th>Mobile</th><th>Age/Gender</th></tr></thead>
            <tbody>
              {patients.map(p => (
                <tr key={p.id} onClick={() => handlePatientClick(p.id)} style={{cursor: 'pointer'}}>
                  <td>#{p.id}</td><td>{p.name}</td><td>{p.mobileNumber}</td><td>{p.age} / {p.gender}</td>
                </tr>
              ))}
            </tbody>
          </table>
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

export default AdminDashboard;
