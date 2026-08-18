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
    console.log("0. Login as Receptionist to set up test data...");
    let recLogin = await request('POST', '/auth/login', { mobileNumber: '7777777777', password: 'rec123' });
    if (recLogin.status !== 200) throw new Error("Failed to login as receptionist: " + JSON.stringify(recLogin.data));
    let recToken = recLogin.data.token;
    
    // Create new patient
    const randId = Math.floor(Math.random() * 100000);
    const patName = "Jane Patient " + randId;
    const patMobile = "888" + String(randId).padStart(7, '0');
    
    console.log(`Creating patient: ${patName} with mobile: ${patMobile}`);
    let patRes = await request('POST', '/receptionist/patients', {
      name: patName, mobileNumber: patMobile, age: 28, gender: 'FEMALE', address: '123 Test Ave'
    }, recToken);
    if (patRes.status !== 200) throw new Error("Failed to create patient: " + JSON.stringify(patRes.data));
    let patientId = patRes.data.id;

    console.log("\n1. Patient Login (Name + Mobile)");
    console.log("Testing exact match...");
    let patLogin = await request('POST', '/auth/patient-login', { name: patName, mobileNumber: patMobile });
    if (patLogin.status === 200) {
      console.log("SUCCESS: Logged in properly.");
    } else {
      console.log("FAILED to log in with correct credentials:", patLogin.data);
    }
    const patToken = patLogin.data.token;

    console.log("Testing slightly wrong name...");
    let patLoginWrongName = await request('POST', '/auth/patient-login', { name: patName + "x", mobileNumber: patMobile });
    if (patLoginWrongName.status === 200) {
      console.log("FAILED: Logged in with wrong name!");
    } else {
      console.log("SUCCESS: Correctly failed to log in with wrong name.");
    }

    console.log("Testing slightly wrong mobile...");
    let patLoginWrongMobile = await request('POST', '/auth/patient-login', { name: patName, mobileNumber: patMobile.slice(0, -1) + (patMobile.endsWith('1') ? '2' : '1') });
    if (patLoginWrongMobile.status === 200) {
      console.log("FAILED: Logged in with wrong mobile!");
    } else {
      console.log("SUCCESS: Correctly failed to log in with wrong mobile.");
    }

    console.log("\n2. and 3. Dashboard shows all Doctors & Departments, and Doctor availability...");
    // Find two different doctors
    let docsRes = await request('GET', '/receptionist/doctors/all', null, recToken);
    if (docsRes.data.length < 2) throw new Error("Need at least 2 doctors in the DB to test this.");
    let doc1 = docsRes.data.find(d => d.mobileNumber === '5555555555') || docsRes.data[0];
    let doc2 = docsRes.data.find(d => d.id !== doc1.id);

    console.log(`Assigning patient to Doctor 1 (${doc1.name}) and Doctor 2 (${doc2.name})...`);
    await request('POST', '/receptionist/assign', { patientId: patientId, departmentId: doc1.departmentId, doctorId: doc1.id }, recToken);
    await request('POST', '/receptionist/assign', { patientId: patientId, departmentId: doc2.departmentId, doctorId: doc2.id }, recToken);

    let myDocsRes = await request('GET', '/patient/my-doctors', null, patToken);
    let myDocs = myDocsRes.data;
    if (myDocs.length >= 2) {
      console.log(`SUCCESS: Found ${myDocs.length} assigned doctors on patient dashboard.`);
    } else {
      console.log(`FAILED: Found only ${myDocs.length} assigned doctors. Expected at least 2.`);
    }

    let foundDoc1 = myDocs.find(d => d.id === doc1.id);
    let foundDoc2 = myDocs.find(d => d.id === doc2.id);
    if (foundDoc1 && foundDoc2) {
      console.log("SUCCESS: Both assigned doctors are shown correctly.");
      if (foundDoc1.isAvailable === doc1.isAvailable && foundDoc1.availableTime === doc1.availableTime) {
        console.log("SUCCESS: Doctor 1 availability matches live status.");
      } else {
        console.log("FAILED: Doctor 1 availability mismatch.");
      }
    } else {
      console.log("FAILED: Did not find both newly assigned doctors in the response.");
    }

    console.log("\n4. Book Appointment...");
    let todayStr = new Date().toISOString().split('T')[0];
    let bookRes = await request('POST', '/patient/appointments', {
      doctorId: doc1.id, departmentId: doc1.departmentId, appointmentDate: todayStr, timeSlot: '02:00 PM - 02:30 PM'
    }, patToken);
    
    if (bookRes.status !== 200) throw new Error("Failed to book appointment: " + JSON.stringify(bookRes.data));
    let apptId = bookRes.data.id;
    console.log("SUCCESS: Appointment booked via Patient endpoint. ID:", apptId);
    if (bookRes.data.appointmentDate !== todayStr) {
      console.log(`FAILED: Date mismatch! Expected ${todayStr}, got ${bookRes.data.appointmentDate}`);
    } else {
      console.log("SUCCESS: Date perfectly matches with no timezone bug.");
    }

    console.log("\n5. CRITICAL: Confirm patient-booked appointment syncs to Receptionist and Doctor endpoints...");
    
    // Check Receptionist endpoint
    let recApptsRes = await request('GET', '/receptionist/appointments/today', null, recToken);
    let recFound = recApptsRes.data?.find(a => a.id === apptId);
    if (recFound) {
      console.log("SUCCESS: Found in Receptionist queue.");
      if (recFound.patientName === patName) console.log("SUCCESS: Patient name is correct in Receptionist queue.");
      else console.log("FAILED: Patient name is WRONG or BLANK in Receptionist queue. Found:", recFound.patientName);
    } else {
      console.log("FAILED: Not found in Receptionist queue.");
    }

    // Check Doctor endpoint
    let docToken = null;
    let doc1Login = await request('POST', '/auth/login', { mobileNumber: doc1.mobileNumber, password: 'password123' });
    if (doc1Login.status === 200) {
      docToken = doc1Login.data.token;
      let docApptsRes = await request('GET', '/doctor/appointments/today', null, docToken);
      let docFound = docApptsRes.data?.find(a => a.id === apptId);
      if (docFound) {
        console.log("SUCCESS: Found in Doctor's patient list.");
        if (docFound.patientName === patName) console.log("SUCCESS: Patient name is correct in Doctor's list.");
        else console.log("FAILED: Patient name is WRONG or BLANK in Doctor's list. Found:", docFound.patientName);
      } else {
        console.log("FAILED: Not found in Doctor's list.");
      }
    } else {
      console.log("Could not login as Doctor 1 to verify sync. Status:", doc1Login.status);
    }

    console.log("\n6. Prescription History (Checking Cross-Contamination)...");
    
    // Add prescription for main patient
    let rxRes = await request('POST', '/doctor/prescriptions', {
      patientId: patientId, appointmentId: apptId, diagnosis: 'Main Patient Test Rx', medicines: 'Med 1', notes: 'Note 1'
    }, docToken);
    let rxId = rxRes.data.id;

    // Create a SECOND patient to test cross contamination
    let patRes2 = await request('POST', '/receptionist/patients', {
      name: "Other Patient", mobileNumber: "8880009999", age: 30, gender: 'MALE', address: 'Unknown'
    }, recToken);
    let patientId2 = patRes2.data.id;
    let rxRes2 = await request('POST', '/doctor/prescriptions', {
      patientId: patientId2, appointmentId: null, diagnosis: 'Other Patient Test Rx', medicines: 'Med 2', notes: 'Note 2'
    }, docToken);
    let rxId2 = rxRes2.data.id;

    let patRxRes = await request('GET', '/patient/prescriptions', null, patToken);
    let rxList = patRxRes.data;
    if (rxList.find(r => r.id === rxId) && !rxList.find(r => r.id === rxId2)) {
      console.log("SUCCESS: Main patient's prescription found, and OTHER patient's prescription is NOT found.");
    } else {
      console.log("FAILED: Prescription visibility is wrong! Found main:", !!rxList.find(r => r.id === rxId), "Found other:", !!rxList.find(r => r.id === rxId2));
    }

    console.log("\n7. Next Visit reminder...");
    let nvRes = await request('POST', '/doctor/next-visits', {
      patientId: patientId, nextVisitDate: '2026-10-10', notes: 'Patient Dashboard Test Next Visit'
    }, docToken);
    let nvId = nvRes.data.id;

    let patNvRes = await request('GET', '/patient/next-visits', null, patToken);
    let foundNv = patNvRes.data?.find(n => n.id === nvId);
    if (foundNv && foundNv.notes === 'Patient Dashboard Test Next Visit') {
      console.log("SUCCESS: Next visit displays correctly with notes.");
    } else {
      console.log("FAILED: Next visit missing or notes are blank.");
    }

    console.log("\n8. Doctor edits or deletes a prescription...");
    // Edit prescription
    await request('PUT', `/doctor/prescriptions/${rxId}`, {
      patientId: patientId, diagnosis: 'Main Patient Test Rx EDITED', medicines: 'Med 1', notes: 'Note 1'
    }, docToken);
    
    let patRxRes2 = await request('GET', '/patient/prescriptions', null, patToken);
    let foundRx2 = patRxRes2.data.find(r => r.id === rxId);
    if (foundRx2 && foundRx2.diagnosis === 'Main Patient Test Rx EDITED') {
      console.log("SUCCESS: Prescription edit correctly reflected on patient dashboard.");
    } else {
      console.log("FAILED: Prescription edit not reflected.");
    }

    // Delete prescription
    await request('DELETE', `/doctor/prescriptions/${rxId}`, null, docToken);
    let patRxRes3 = await request('GET', '/patient/prescriptions', null, patToken);
    let foundRx3 = patRxRes3.data.find(r => r.id === rxId);
    if (!foundRx3) {
      console.log("SUCCESS: Prescription delete correctly reflected on patient dashboard.");
    } else {
      console.log("FAILED: Prescription delete not reflected.");
    }

  } catch (err) {
    console.error(err);
  }
}

runTests();
