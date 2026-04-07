const axios = require('axios');
const { User, FinancialRecord, sequelize } = require('./src/models');

const API_URL = 'http://localhost:3000/api';

async function setup() {
  console.log('Setting up database...');
  await sequelize.sync({ force: true });
  
  // Create Admin
  await User.create({
    username: 'admin',
    email: 'admin@example.com',
    password: 'password123', // In real app this would be hashed
    role: 'Admin',
    status: 'active'
  });

  // Create Viewer
  await User.create({
    username: 'viewer',
    email: 'viewer@example.com',
    password: 'password123',
    role: 'Viewer',
    status: 'active'
  });

  console.log('Database setup complete.');
}

async function login(username) {
  const response = await axios.post(`${API_URL}/auth/login`, { username, password: 'password123' });
  return response.data.token;
}

async function runTests() {
  try {
    await setup();

    console.log('\n--- Testing Admin Access ---');
    const adminToken = await login('admin');
    console.log('Admin logged in successfully.');

    const record = {
      amount: 1000,
      type: 'income',
      category: 'Salary',
      date: new Date().toISOString(),
      description: 'Monthly Salary'
    };

    const createRes = await axios.post(`${API_URL}/financial-records`, record, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    console.log('Admin created record successfully:', createRes.data.id);

    const record2 = {
      amount: 200,
      type: 'expense',
      category: 'Food',
      date: new Date().toISOString(),
      description: 'Dinner'
    };
    await axios.post(`${API_URL}/financial-records`, record2, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });

    console.log('\n--- Testing Viewer Access ---');
    const viewerToken = await login('viewer');
    console.log('Viewer logged in successfully.');

    try {
      await axios.post(`${API_URL}/financial-records`, record, {
        headers: { Authorization: `Bearer ${viewerToken}` }
      });
      console.error('❌ ERROR: Viewer was able to create a record!');
    } catch (err) {
      console.log('✅ SUCCESS: Viewer forbidden from creating record (Status:', err.response?.status, ')');
    }

    const viewRes = await axios.get(`${API_URL}/financial-records`, {
      headers: { Authorization: `Bearer ${viewerToken}` }
    });
    console.log('✅ SUCCESS: Viewer can view records. Count:', viewRes.data.length);

    console.log('\n--- Testing Dashboard Summary ---');
    const summaryRes = await axios.get(`${API_URL}/financial-records/summary`, {
      headers: { Authorization: `Bearer ${viewerToken}` }
    });
    console.log('✅ SUCCESS: Dashboard summary retrieved:');
    console.log(JSON.stringify(summaryRes.data, null, 2));

  } catch (error) {
    console.error('Test failed:', error.response ? error.response.data : error.message);
  } finally {
    process.exit();
  }
}

runTests();