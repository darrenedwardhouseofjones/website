/**
 * Test Portal Connection
 *
 * This script tests the portal integration directly without authentication.
 * Run with: npx tsx scripts/test-portal-connection.ts
 */

import crypto from 'crypto';

const PORTAL_API_URL = process.env.PORTAL_API_URL || 'http://localhost:3001';
const PORTAL_API_KEY = process.env.PORTAL_API_KEY || 'nwa_website_8148e6e467be7fb6b4d2b9018d1755f0';
const PORTAL_SECRET_KEY = process.env.PORTAL_SECRET_KEY || '739fbfce0a87d5fd2f7d5bb19c3007c95dda44bddecd5f6b6ceffc9560ab59a8';

// Generate HMAC-SHA256 signature
function generateSignature(secretKey: string, timestamp: number, body: string): string {
  const signingString = `${timestamp}.${body}`;
  const hmac = crypto.createHmac('sha256', secretKey);
  hmac.update(signingString);
  return hmac.digest('hex');
}

async function testPortalConnection() {
  console.log('🔍 Testing Portal Connection...\n');
  console.log('Portal URL:', PORTAL_API_URL);
  console.log('API Key:', PORTAL_API_KEY.substring(0, 20) + '...');
  console.log('Secret Key:', PORTAL_SECRET_KEY.substring(0, 20) + '...\n');

  // Test 1: Health check
  console.log('1. Testing health check (GET /api/info)...');
  try {
    const healthResponse = await fetch(`${PORTAL_API_URL}/api/info`);
    if (healthResponse.ok) {
      const healthData = await healthResponse.json();
      console.log('   ✅ Portal is reachable');
      console.log('   Name:', healthData.name);
      console.log('   Version:', healthData.version);
    } else {
      console.log('   ❌ Health check failed:', healthResponse.status);
    }
  } catch (error) {
    console.log('   ❌ Cannot reach portal:', error);
    return;
  }

  // Test 2: Register a test user
  console.log('\n2. Testing user registration (POST /api/register)...');

  // Generate a minimal valid 1x1 pixel PNG in base64
  const testPhotoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  const testUser = {
    firstName: 'Test',
    lastName: 'User',
    dateOfBirth: '1990-01-15',
    country: {
      id: '2',  // US has numeric ID 2 in portal database - must be string that parses to number
    },
    photoBase64: testPhotoBase64,
    email: `test${Date.now()}@example.com`,
  };

  const body = JSON.stringify(testUser);
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = generateSignature(PORTAL_SECRET_KEY, timestamp, body);

  console.log('   Request body:', body.substring(0, 100) + '...');
  console.log('   Timestamp:', timestamp);
  console.log('   Signature:', signature.substring(0, 20) + '...');

  try {
    const registerResponse = await fetch(`${PORTAL_API_URL}/api/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${PORTAL_API_KEY}`,
        'X-Signature': signature,
        'X-Timestamp': timestamp.toString(),
      },
      body,
    });

    const responseData = await registerResponse.json();
    console.log('   Response status:', registerResponse.status);
    console.log('   Response:', JSON.stringify(responseData, null, 2));

    if (registerResponse.ok && responseData.success) {
      console.log('\n   ✅ User registration successful!');
      console.log('   Peace Ambassador Number:', responseData.peaceAmbassadorNumber);
      console.log('   Portal User ID:', responseData.userId);

      // Test 3: Try to register the same user again (should detect duplicate)
      console.log('\n3. Testing duplicate detection...');
      const duplicateResponse = await fetch(`${PORTAL_API_URL}/api/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${PORTAL_API_KEY}`,
          'X-Signature': signature,
          'X-Timestamp': timestamp.toString(),
        },
        body,
      });

      const duplicateData = await duplicateResponse.json();
      console.log('   Response status:', duplicateResponse.status);
      console.log('   Response:', JSON.stringify(duplicateData, null, 2));

      if (duplicateData.success && duplicateData.peaceAmbassadorNumber === responseData.peaceAmbassadorNumber) {
        console.log('\n   ✅ Duplicate detection works - returned same PA number');
      } else if (duplicateData.error?.includes('already exists') || duplicateData.error?.includes('duplicate')) {
        console.log('\n   ✅ Duplicate detection works - rejected duplicate');
      } else {
        console.log('\n   ⚠️ Duplicate detection might not be working');
      }
    } else {
      console.log('\n   ❌ User registration failed');
      console.log('   Error:', responseData.error || 'Unknown error');
    }
  } catch (error) {
    console.log('   ❌ Registration request failed:', error);
  }

  console.log('\n✅ Portal connection test complete!');
}

testPortalConnection();
