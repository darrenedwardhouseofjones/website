/**
 * Test the duplicate check endpoint
 *
 * Run with: npx tsx scripts/test-duplicate-check.ts
 */

import { getPortalClient, isPortalConfigured, checkPortalDuplicate } from '../src/lib/services/portal-client-service';

async function testDuplicateCheck() {
  console.log('🔍 Testing Duplicate Check Endpoint...\n');

  // Check if portal is configured
  if (!isPortalConfigured()) {
    console.log('❌ Portal not configured. Set PORTAL_API_URL, PORTAL_API_KEY, and PORTAL_SECRET_KEY');
    return;
  }

  console.log('✅ Portal is configured');
  console.log('Portal URL:', process.env.PORTAL_API_URL);

  const client = getPortalClient();

  // Test 1: Check an email that doesn't exist
  console.log('\n1. Testing non-existent email...');
  const result1 = await client.checkDuplicate('nonexistent' + Date.now() + '@example.com');
  console.log('Result:', JSON.stringify(result1, null, 2));

  if (!result1.exists) {
    console.log('   ✅ Correctly identified as new email');
  } else {
    console.log('   ❌ Should not have found duplicate');
  }

  // Test 2: Check an email that might exist
  console.log('\n2. Testing potentially existing email...');
  const result2 = await client.checkDuplicate('test@example.com');
  console.log('Result:', JSON.stringify(result2, null, 2));

  if (result2.exists) {
    console.log('   ✅ Found existing user:', result2.userName);
    console.log('   PA#:', result2.peaceAmbassadorNumber);
  } else {
    console.log('   ℹ️ No existing user found with test@example.com');
  }

  // Test 3: Using convenience function
  console.log('\n3. Testing convenience function...');
  const result3 = await checkPortalDuplicate('another@example.com');
  console.log('Result:', JSON.stringify(result3, null, 2));

  console.log('\n✅ Duplicate check test complete!');
}

testDuplicateCheck();
