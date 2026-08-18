// using built-in fetch

async function runTests() {
  const BASE_URL = 'http://localhost:8081/api';
  
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mobileNumber: '7777777777', password: 'rec123' })
  });
  const token = (await loginRes.json()).token;
  const headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };

  const depts = await (await fetch(`${BASE_URL}/admin/departments`, { headers })).json();
  const docs = await (await fetch(`${BASE_URL}/receptionist/doctors/all`, { headers })).json();

  console.log("5. Register Patient");
  const payload = {
    name: 'Jane Patient',
    mobileNumber: '5551234567',
    age: 30,
    gender: 'FEMALE',
    assignments: [
      { departmentId: depts[0].id, doctorId: docs[0].id }
    ]
  };

  const regRes = await fetch(`${BASE_URL}/receptionist/patients`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  
  if (!regRes.ok) {
     console.error("Failed to register patient:", await regRes.text());
  } else {
     const patientAdded = await regRes.json();
     console.log("Added patient:", patientAdded.name, "Code:", patientAdded.uniquePatientCode);
  }

  console.log("Registering DUPLICATE mobile number...");
  const dupRes = await fetch(`${BASE_URL}/receptionist/patients`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });

  if (!dupRes.ok) {
     const err = await dupRes.json();
     console.log("Duplicate register returned error (Expected):", err.message);
  } else {
     console.log("Wait, duplicate didn't error?");
  }
}

runTests().catch(console.error);
