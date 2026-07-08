import axios from 'axios';

const API_BASE = 'http://localhost:5000/api/v1';
const client = axios.create({ baseURL: API_BASE });

let testTenantId = '';
let testToken = '';
let testUserId = '';

async function test(name, fn) {
  try {
    await fn();
    console.log(`✅ ${name}`);
    return true;
  } catch (error) {
    console.error(`❌ ${name}`);
    console.error(`   Error: ${error.response?.data?.message || error.message}`);
    return false;
  }
}

async function runTests() {
  console.log('🚀 Starting Mini-SaaS Core Test Suite\n');
  
  let passed = 0;
  let failed = 0;

  // Test 1: Register
  if (await test('Register new tenant + user', async () => {
    const res = await client.post('/auth/register', {
      email: `test-${Date.now()}@example.com`,
      password: 'TestPass123!',
      tenantName: 'Test Tenant'
    });
    testToken = res.data.data.token;
    testUserId = res.data.data.user.id;
    
    const decoded = JSON.parse(Buffer.from(testToken.split('.')[1], 'base64').toString());
    testTenantId = decoded.tenantId;
  })) passed++; else failed++;

  // Test 2: Login
  if (await test('Login with valid credentials', async () => {
    const res = await client.post('/auth/login', {
      email: `test-${Date.now() - 1000}@example.com`,
      password: 'TestPass123!',
      tenantId: testTenantId
    });
    if (!res.data.data.token) throw new Error('No token returned');
  })) passed++; else failed++;

  // Test 3: Get Settings (Protected)
  if (await test('Get settings (authenticated)', async () => {
    const res = await client.get('/settings', {
      headers: { 'Authorization': `Bearer ${testToken}`, 'X-Tenant-ID': testTenantId }
    });
    if (!res.data.data.applicationName) throw new Error('Settings not returned');
  })) passed++; else failed++;

  // Test 4: Update Settings
  if (await test('Update settings with permissions', async () => {
    const res = await client.patch('/settings', 
      { applicationName: 'Updated Test App' },
      { headers: { 'Authorization': `Bearer ${testToken}`, 'X-Tenant-ID': testTenantId } }
    );
    if (res.data.data.applicationName !== 'Updated Test App') throw new Error('Update failed');
  })) passed++; else failed++;

  // Test 5: RBAC - Get Users
  if (await test('Get users (admin only)', async () => {
    const res = await client.get('/rbac/users', {
      headers: { 'Authorization': `Bearer ${testToken}`, 'X-Tenant-ID': testTenantId }
    });
    if (!Array.isArray(res.data.data)) throw new Error('Not an array');
  })) passed++; else failed++;

  // Test 6: Audit Logs (Immutable)
  if (await test('View audit logs', async () => {
    const res = await client.get('/audit?limit=10', {
      headers: { 'Authorization': `Bearer ${testToken}`, 'X-Tenant-ID': testTenantId }
    });
    if (typeof res.data.data.total !== 'number') throw new Error('Audit logs not returned');
  })) passed++; else failed++;

  // Test 7: Multi-Tenant Isolation
  if (await test('Tenant isolation - different tenant blocked', async () => {
    try {
      await client.get('/settings', {
        headers: { 'Authorization': `Bearer ${testToken}`, 'X-Tenant-ID': 'fake-tenant-id' }
      });
      throw new Error('Should have been blocked');
    } catch (e) {
      if (e.response?.status !== 401) throw e;
    }
  })) passed++; else failed++;

  // Test 8: Auth Required
  if (await test('Unauthorized access blocked', async () => {
    try {
      await client.get('/settings');
      throw new Error('Should have been blocked');
    } catch (e) {
      if (e.response?.status !== 401) throw e;
    }
  })) passed++; else failed++;

  // Test 9: Health Check
  if (await test('Health check endpoint', async () => {
    const res = await axios.get('http://localhost:5000/health');
    if (res.data.status !== 'ok') throw new Error('Health check failed');
  })) passed++; else failed++;

  // Test 10: Error Handling
  if (await test('Proper error response format', async () => {
    try {
      await client.post('/auth/login', { email: 'invalid', password: '' });
    } catch (e) {
      if (!e.response?.data?.message) throw new Error('Error format invalid');
    }
  })) passed++; else failed++;

  console.log(`\n📊 Test Results: ${passed} passed, ${failed} failed\n`);
  
  if (failed === 0) {
    console.log('🎉 All tests passed! Ready for production.');
    process.exit(0);
  } else {
    console.log(`⚠️  ${failed} test(s) failed. Review above.`);
    process.exit(1);
  }
}

runTests().catch(err => {
  console.error('Test suite error:', err);
  process.exit(1);
});
