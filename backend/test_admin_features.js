const http = require('http');

async function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 8081,
      path: '/api' + path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };
    if (token) options.headers['Authorization'] = 'Bearer ' + token;
    
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: data ? JSON.parse(data) : null });
        } catch (e) {
          resolve({ status: res.statusCode, data: data });
        }
      });
    });
    
    req.on('error', (e) => reject(e));
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  try {
    console.log("=== Setting up Admin 1 (Hospital A) ===");
    let rand = Math.floor(Math.random() * 100000);
    let admin1Mobile = "111" + String(rand).padStart(7, '0');
    let admin1Res = await request('POST', '/auth/register-hospital', { name: 'Hospital A', mobileNumber: admin1Mobile, password: 'adminpassword' });
    if (admin1Res.status !== 200) throw new Error("Failed to register admin 1: " + JSON.stringify(admin1Res.data));

    console.log("1. Login as Admin 1...");
    let admin1Login = await request('POST', '/auth/login', { mobileNumber: admin1Mobile, password: 'adminpassword' });
    if (admin1Login.status !== 200) throw new Error("Failed to log in as Admin 1.");
    let a1Token = admin1Login.data.token;
    console.log("SUCCESS: Admin 1 logged in.");

    console.log("\n2. Add Receptionist...");
    let rec1Mobile = "222" + String(rand).padStart(7, '0');
    let rec1Res = await request('POST', '/admin/receptionists', { name: 'Rec A', mobileNumber: rec1Mobile, password: 'recpassword' }, a1Token);
    if (rec1Res.status !== 200) throw new Error("Failed to add receptionist.");
    console.log("SUCCESS: Receptionist added. ID:", rec1Res.data.id);
    
    // Login as Receptionist 1
    let rec1Login = await request('POST', '/auth/login', { mobileNumber: rec1Mobile, password: 'recpassword' });
    if (rec1Login.status !== 200) throw new Error("Failed to log in as Receptionist 1.");
    let r1Token = rec1Login.data.token;
    console.log("SUCCESS: Receptionist 1 logged in immediately.");

    console.log("\n4. Add Department...");
    let dept1Res = await request('POST', '/admin/departments', { name: 'Cardio A', description: 'Heart stuff' }, a1Token);
    if (dept1Res.status !== 200) throw new Error("Failed to add department.");
    let dept1Id = dept1Res.data.id;
    console.log("SUCCESS: Department added. ID:", dept1Id);

    // Edit Department
    await request('PUT', `/admin/departments/${dept1Id}`, { name: 'Cardiology A', description: 'Heart stuff updated' }, a1Token);
    let deptsRes = await request('GET', '/admin/departments', null, a1Token);
    if (deptsRes.data.find(d => d.name === 'Cardiology A')) console.log("SUCCESS: Department edited correctly.");

    console.log("\n3. Add Doctor...");
    let doc1Mobile = "333" + String(rand).padStart(7, '0');
    let doc1Res = await request('POST', '/admin/doctors', { 
      name: 'Doc A', mobileNumber: doc1Mobile, password: 'docpassword', departmentId: dept1Id, specialization: 'Surgeon', availableTime: '10AM - 5PM'
    }, a1Token);
    if (doc1Res.status !== 200) throw new Error("Failed to add doctor.");
    console.log("SUCCESS: Doctor added. ID:", doc1Res.data.id);

    // Login as Doctor 1
    let doc1Login = await request('POST', '/auth/login', { mobileNumber: doc1Mobile, password: 'docpassword' });
    if (doc1Login.status !== 200) throw new Error("Failed to log in as Doctor 1.");
    console.log("SUCCESS: Doctor 1 logged in immediately.");

    // Add Patient 1 via Receptionist 1
    let pat1Mobile = "444" + String(rand).padStart(7, '0');
    await request('POST', '/receptionist/patients', {
      name: 'Patient A', mobileNumber: pat1Mobile, age: 30, gender: 'MALE', address: '123 A St'
    }, r1Token);

    console.log("\n5. View All Patients...");
    let a1PatRes = await request('GET', '/admin/patients', null, a1Token);
    let patA = a1PatRes.data.find(p => p.mobileNumber === pat1Mobile);
    if (patA) console.log("SUCCESS: Patient A visible in Admin 1 dashboard.");
    else throw new Error("Patient A NOT found in Admin 1 dashboard!");

    let a1PatDetailRes = await request('GET', `/admin/patients/${patA.id}/detail`, null, a1Token);
    if (a1PatDetailRes.data.patient.name === 'Patient A') console.log("SUCCESS: Admin can view Patient detail view.");
    else throw new Error("Failed to fetch patient detail for Admin.");

    console.log("\n6. Overview/Reports stats...");
    let a1StatsRes = await request('GET', '/admin/stats', null, a1Token);
    let stats = a1StatsRes.data;
    if (stats.totalDepartments === 1 && stats.totalDoctors === 1 && stats.totalPatients === 1) {
      console.log("SUCCESS: Admin 1 stats accurately reflect 1 Dept, 1 Doc, 1 Patient.");
    } else {
      console.log("FAILED: Admin 1 stats are incorrect:", stats);
    }

    console.log("\n7. CRITICAL — Multi-hospital data isolation...");
    console.log("=== Setting up Admin 2 (Hospital B) ===");
    let admin2Mobile = "555" + String(rand).padStart(7, '0');
    await request('POST', '/auth/register-hospital', { name: 'Hospital B', mobileNumber: admin2Mobile, password: 'adminpassword' });
    let admin2Login = await request('POST', '/auth/login', { mobileNumber: admin2Mobile, password: 'adminpassword' });
    let a2Token = admin2Login.data.token;

    let a2StatsBefore = await request('GET', '/admin/stats', null, a2Token);
    if (a2StatsBefore.data.totalDepartments === 0 && a2StatsBefore.data.totalDoctors === 0 && a2StatsBefore.data.totalPatients === 0) {
      console.log("SUCCESS: Admin 2 starts completely empty (0 leakage from Admin 1).");
    } else {
      console.log("FAILED: Admin 2 stats are NOT empty! Leakage detected:", a2StatsBefore.data);
    }

    // Populate Hospital B
    let rec2Mobile = "666" + String(rand).padStart(7, '0');
    await request('POST', '/admin/receptionists', { name: 'Rec B', mobileNumber: rec2Mobile, password: 'recpassword' }, a2Token);
    let r2Login = await request('POST', '/auth/login', { mobileNumber: rec2Mobile, password: 'recpassword' });
    let r2Token = r2Login.data.token;

    let dept2Res = await request('POST', '/admin/departments', { name: 'Neuro B', description: 'Brain' }, a2Token);
    let doc2Mobile = "777" + String(rand).padStart(7, '0');
    await request('POST', '/admin/doctors', { 
      name: 'Doc B', mobileNumber: doc2Mobile, password: 'docpassword', departmentId: dept2Res.data.id, specialization: 'Brain', availableTime: '9-5'
    }, a2Token);

    let pat2Mobile = "888" + String(rand).padStart(7, '0');
    await request('POST', '/receptionist/patients', {
      name: 'Patient B', mobileNumber: pat2Mobile, age: 20, gender: 'FEMALE', address: '456 B St'
    }, r2Token);

    // Verify Isolation
    let a1PatResFinal = await request('GET', '/admin/patients', null, a1Token);
    if (a1PatResFinal.data.length === 1 && a1PatResFinal.data[0].name === 'Patient A') {
      console.log("SUCCESS: Admin 1 only sees Patient A.");
    } else {
      console.log("FAILED: Admin 1 patient list contaminated!");
    }

    let a2PatResFinal = await request('GET', '/admin/patients', null, a2Token);
    if (a2PatResFinal.data.length === 1 && a2PatResFinal.data[0].name === 'Patient B') {
      console.log("SUCCESS: Admin 2 only sees Patient B.");
    } else {
      console.log("FAILED: Admin 2 patient list contaminated!");
    }

    let r2Docs = await request('GET', '/receptionist/doctors/all', null, r2Token);
    if (r2Docs.data.length === 1 && r2Docs.data[0].name === 'Doc B') {
      console.log("SUCCESS: Receptionist 2 only sees Doc B (cross-role isolation works).");
    } else {
      console.log("FAILED: Receptionist 2 sees contaminated doctor list:", r2Docs.data);
    }

  } catch (err) {
    console.error(err);
  }
}

runTests();
