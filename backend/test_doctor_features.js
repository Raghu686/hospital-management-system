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
    console.log("1. Doctor Login...");
    let loginRes = await request('POST', '/auth/login', { mobileNumber: '5555555555', password: 'password123' });
    if (loginRes.status !== 200) throw new Error("Failed to login: " + JSON.stringify(loginRes.data));
    const token = loginRes.data.token;
    console.log("Login successful! Role:", loginRes.data.role);

    console.log("2. Set daily availability...");
    let availRes = await request('PUT', '/doctor/availability', { isAvailable: true, availableTime: '10:00 AM - 02:00 PM' }, token);
    console.log("Availability set:", availRes.data.isAvailable, availRes.data.availableTime);

    console.log("Checking Receptionist doctor list to verify...");
    let recLogin = await request('POST', '/auth/login', { mobileNumber: '7777777777', password: 'rec123' });
    if (recLogin.status !== 200) throw new Error("Failed to login as receptionist: " + JSON.stringify(recLogin.data));
    let recToken = recLogin.data.token;
    let docsRes = await request('GET', '/receptionist/doctors/all', null, recToken);
    if (!docsRes.data) {
      console.log("DocsRes Data is null! Status:", docsRes.status, "Raw data:", docsRes.data);
      throw new Error("docsRes.data is null");
    }
    let myDoc = docsRes.data.find(d => d.mobileNumber === '5555555555');
    console.log("Receptionist sees availability:", myDoc?.isAvailable, myDoc?.availableTime);

    // Get doctor id
    const doctorId = myDoc.id;
    const departmentId = myDoc.departmentId;

    console.log("\n3. Creating a patient and an appointment for today...");
    const randMobile = '99' + Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
    let patRes = await request('POST', '/receptionist/patients', {
      name: 'Test Patient', mobileNumber: randMobile, age: 30, gender: 'MALE', address: '123 Main St'
    }, recToken);
    if (patRes.status !== 200) throw new Error("Failed to create patient: " + JSON.stringify(patRes.data));
    let patientId = patRes.data.id;
    let patientMobile = randMobile;
    console.log("Created patient:", patRes.data.name, patientId);

    // Get tomorrow's date for a future appointment test
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const todayStr = new Date().toISOString().split('T')[0];

    let apptResToday = await request('POST', '/receptionist/appointments', {
      patientId: patientId, doctorId: doctorId, departmentId: departmentId, appointmentDate: todayStr, timeSlot: '11:00 AM - 11:30 AM'
    }, recToken);
    if (apptResToday.status !== 200) throw new Error("Failed to create today's appointment: " + JSON.stringify(apptResToday.data));
    console.log("Created appointment for today:", apptResToday.data.id);
    let todayApptId = apptResToday.data.id;

    let apptResTomorrow = await request('POST', '/receptionist/appointments', {
      patientId: patientId, doctorId: doctorId, departmentId: departmentId, appointmentDate: tomorrowStr, timeSlot: '11:30 AM - 12:00 PM'
    }, recToken);
    if (apptResTomorrow.status !== 200) throw new Error("Failed to create tomorrow's appointment: " + JSON.stringify(apptResTomorrow.data));
    console.log("Created appointment for tomorrow:", apptResTomorrow.data.id);

    console.log("\nFetching Doctor's Today's Patient List...");
    let docAppts = await request('GET', '/doctor/appointments/today', null, token);
    console.log("Total appointments returned for today endpoint:", docAppts.data.length);
    let anyTomorrow = docAppts.data.find(a => a.appointmentDate !== todayStr);
    if (anyTomorrow) {
      console.log("FAILED: Found an appointment that is not for today! Date:", anyTomorrow.appointmentDate);
    } else {
      console.log("SUCCESS: All appointments are for today.");
    }
    
    // Now let's test fetching patient history
    console.log("\n4. Click a patient in Today's Patient List (Fetching History)...");
    let histRes = await request('GET', `/doctor/patients/${patientId}/history`, null, token);
    if (histRes.status !== 200) throw new Error("Failed to fetch history: " + JSON.stringify(histRes.data));
    console.log("Fetched history. Patient Name:", histRes.data.patient.name);

    console.log("\n5. Write Prescription and check patient history sync...");
    let rxRes = await request('POST', '/doctor/prescriptions', {
      patientId: patientId, appointmentId: todayApptId, diagnosis: 'Flu', medicines: 'Paracetamol', notes: 'Rest'
    }, token);
    if (rxRes.status !== 200) throw new Error("Failed to add prescription: " + JSON.stringify(rxRes.data));
    let rxId = rxRes.data.id;
    console.log("Prescription added. ID:", rxId);

    // Verify Patient endpoint
    console.log("Verifying Patient endpoint for prescription sync...");
    let patLogin = await request('POST', '/auth/patient-login', { mobileNumber: patientMobile, name: 'Test Patient' });
    let patToken = patLogin.data.token;
    if (patLogin.status === 200) {
      let patRxRes = await request('GET', '/patient/prescriptions', null, patToken);
      let foundRx = patRxRes.data?.find(p => p.id === rxId);
      if (foundRx) {
        console.log("SUCCESS: Prescription synced to Patient dashboard.");
      } else {
        console.log("FAILED: Prescription not found on Patient dashboard!");
      }
    } else {
      console.log("Failed to login as patient. Status:", patLogin.status, patLogin.data);
    }

    console.log("\n6. Confirm that saving a prescription automatically updates appointment status to Completed...");
    let docsApptsAfter = await request('GET', '/doctor/appointments/today', null, token);
    let myAppt = docsApptsAfter.data.find(a => a.id === todayApptId);
    if (myAppt && myAppt.status === 'COMPLETED') {
      console.log("SUCCESS: Appointment status is COMPLETED.");
    } else {
      console.log("FAILED: Appointment status is", myAppt?.status);
    }

    console.log("\n8. Test Edit and Delete Prescription...");
    let rxEditRes = await request('PUT', `/doctor/prescriptions/${rxId}`, {
      patientId: patientId, diagnosis: 'Severe Flu', medicines: 'Paracetamol + Antibiotics', notes: 'Rest for 3 days'
    }, token);
    if (rxEditRes.status === 200) console.log("SUCCESS: Prescription edited.");
    else console.log("FAILED to edit prescription:", rxEditRes.data);
    
    // Add another prescription to test delete
    let rxRes2 = await request('POST', '/doctor/prescriptions', {
      patientId: patientId, appointmentId: todayApptId, diagnosis: 'Headache', medicines: 'Aspirin', notes: 'None'
    }, token);
    let rxId2 = rxRes2.data.id;
    let rxDelRes = await request('DELETE', `/doctor/prescriptions/${rxId2}`, null, token);
    if (rxDelRes.status === 200) console.log("SUCCESS: Prescription deleted.");
    else console.log("FAILED to delete prescription:", rxDelRes.data);

    console.log("\n9. Schedule Next Visit...");
    let nvRes = await request('POST', '/doctor/next-visits', {
      patientId: patientId, nextVisitDate: tomorrowStr, notes: 'Follow up check'
    }, token);
    if (nvRes.status !== 200) throw new Error("Failed to schedule next visit: " + JSON.stringify(nvRes.data));
    let nvId = nvRes.data.id;
    console.log("SUCCESS: Scheduled next visit. ID:", nvId);

    // Verify Receptionist sees next visit
    let recPatDetail = await request('GET', `/receptionist/patients/${patientId}/detail`, null, recToken);
    let foundNvRec = recPatDetail.data.nextVisits?.find(nv => nv.id === nvId);
    if (foundNvRec) console.log("SUCCESS: Receptionist sees the next visit.");
    else console.log("FAILED: Receptionist cannot see the next visit.");

    // Verify Patient sees next visit
    let patNvRes2 = await request('GET', '/patient/next-visits', null, patToken);
    let foundNvPat = patNvRes2.data?.find(nv => nv.id === nvId);
    if (foundNvPat) console.log("SUCCESS: Patient sees the next visit.");
    else console.log("FAILED: Patient cannot see the next visit.");

    console.log("\n10. Edit an existing Next Visit...");
    const dayAfterTomorrow = new Date();
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
    const dayAfterTomorrowStr = dayAfterTomorrow.toISOString().split('T')[0];

    let nvEditRes = await request('PUT', `/doctor/next-visits/${nvId}`, {
      patientId: patientId, nextVisitDate: dayAfterTomorrowStr, notes: 'Follow up check revised'
    }, token);
    if (nvEditRes.status === 200) console.log("SUCCESS: Next visit edited.");
    else console.log("FAILED to edit next visit:", nvEditRes.data);

    let patNvRes3 = await request('GET', '/patient/next-visits', null, patToken);
    let editedNv = patNvRes3.data?.find(nv => nv.id === nvId);
    if (editedNv && editedNv.nextVisitDate === dayAfterTomorrowStr) console.log("SUCCESS: Edited next visit synced to Patient dashboard.");
    else console.log("FAILED: Edited next visit not synced properly.");

  } catch (err) {
    console.error(err);
  }
}

runTests();
