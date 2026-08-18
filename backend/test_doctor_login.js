// using built-in fetch

async function runTests() {
  const BASE_URL = 'http://localhost:8081/api';
  
  // 1. Login as Doctor
  console.log("Testing Doctor Login...");
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mobileNumber: '5555555555', password: 'password123' })
  });
  if (!loginRes.ok) throw new Error("Doctor login failed: " + await loginRes.text());
  const loginData = await loginRes.json();
  console.log("Doctor login successful. Role:", loginData.role);
}

runTests().catch(console.error);
