// using built-in fetch

async function runTests() {
  const BASE_URL = 'http://localhost:8081/api';
  
  // 1. Login as Receptionist
  console.log("1. Login as Receptionist");
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mobileNumber: '7777777777', password: 'rec123' })
  });
  if (!loginRes.ok) throw new Error("Login failed");
  const loginData = await loginRes.json();
  const token = loginData.token;
  console.log("Login successful. Token length:", token.length);
  
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };

  // 2. Departments list
  console.log("\n2. Departments list");
  const deptRes = await fetch(`${BASE_URL}/admin/departments`, { headers });
  const depts = await deptRes.json();
  console.log(`Loaded ${depts.length} departments.`);

  // 3. Add Department
  console.log("\n3. Add Department");
  const newDeptRes = await fetch(`${BASE_URL}/admin/departments`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ name: 'DermatologyTest', description: 'Skin stuff' })
  });
  if (!newDeptRes.ok) {
     console.error("Failed to add department", await newDeptRes.text());
  } else {
     const deptAdded = await newDeptRes.json();
     console.log("Added department:", deptAdded.name, deptAdded.id);
  }

  // 4. Add Doctor
  console.log("\n4. Add Doctor");
  const deptsAfterAdd = await (await fetch(`${BASE_URL}/admin/departments`, { headers })).json();
  const testDept = deptsAfterAdd.find(d => d.name === 'DermatologyTest') || deptsAfterAdd[0];
  
  const newDocRes = await fetch(`${BASE_URL}/receptionist/doctors`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ 
      name: 'Dr. Test Derma', 
      mobileNumber: '5555555555', 
      password: 'password123', 
      specialization: 'Skin Specialist', 
      departmentId: testDept.id,
      availableTime: '10 AM - 4 PM'
    })
  });
  if (!newDocRes.ok) {
     console.error("Failed to add doctor", await newDocRes.text());
  } else {
     const docAdded = await newDocRes.json();
     console.log("Added doctor:", docAdded.name);
  }
}

runTests().catch(console.error);
