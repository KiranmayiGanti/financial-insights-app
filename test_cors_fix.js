#!/usr/bin/env node

// Test CORS Fix
// Verifies that the frontend can now connect to the backend without CORS issues

const http = require('http');

const API_BASE = 'http://localhost:8000';
const FRONTEND_ORIGIN = 'http://localhost:5173';

async function testCORSFix() {
  console.log('🧪 Testing CORS Fix for Frontend Integration...\n');
  
  // Test 1: CORS Preflight Request
  console.log('📍 Test 1: CORS Preflight Request');
  try {
    const preflightResponse = await fetch(`${API_BASE}/health`, {
      method: 'OPTIONS',
      headers: {
        'Origin': FRONTEND_ORIGIN,
        'Access-Control-Request-Method': 'GET',
        'Access-Control-Request-Headers': 'Content-Type'
      }
    });
    
    if (preflightResponse.ok) {
      console.log('   ✅ CORS Preflight: Success');
      console.log(`   📋 Allow-Origin: ${preflightResponse.headers.get('access-control-allow-origin')}`);
      console.log(`   📋 Allow-Methods: ${preflightResponse.headers.get('access-control-allow-methods')}`);
      console.log(`   📋 Allow-Credentials: ${preflightResponse.headers.get('access-control-allow-credentials')}`);
    } else {
      console.log(`   ❌ CORS Preflight Failed: ${preflightResponse.status}`);
    }
  } catch (error) {
    console.log(`   ❌ CORS Preflight Error: ${error.message}`);
  }
  
  // Test 2: Actual API Call with Origin Header
  console.log('\n📍 Test 2: API Call with Origin Header');
  try {
    const response = await fetch(`${API_BASE}/health`, {
      headers: {
        'Origin': FRONTEND_ORIGIN,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('   ✅ API Call: Success');
      console.log(`   📊 Response: ${data.status}`);
      console.log(`   📋 Allow-Origin: ${response.headers.get('access-control-allow-origin')}`);
    } else {
      console.log(`   ❌ API Call Failed: ${response.status}`);
    }
  } catch (error) {
    console.log(`   ❌ API Call Error: ${error.message}`);
  }
  
  // Test 3: LangChain Endpoint
  console.log('\n📍 Test 3: LangChain Endpoint');
  try {
    const response = await fetch(`${API_BASE}/api/v1/langchain/`, {
      headers: {
        'Origin': FRONTEND_ORIGIN,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('   ✅ LangChain Endpoint: Success');
      console.log(`   📊 Message: ${data.message}`);
      console.log(`   📋 Allow-Origin: ${response.headers.get('access-control-allow-origin')}`);
    } else {
      console.log(`   ❌ LangChain Endpoint Failed: ${response.status}`);
    }
  } catch (error) {
    console.log(`   ❌ LangChain Endpoint Error: ${error.message}`);
  }
  
  // Test 4: API Status Endpoint
  console.log('\n📍 Test 4: API Status Endpoint');
  try {
    const response = await fetch(`${API_BASE}/api/v1/status`, {
      headers: {
        'Origin': FRONTEND_ORIGIN,
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      console.log('   ✅ API Status Endpoint: Success');
      console.log(`   📊 Status: ${data.status}`);
      console.log(`   📊 Endpoints: ${data.available_endpoints?.length || 0}`);
      console.log(`   📋 Allow-Origin: ${response.headers.get('access-control-allow-origin')}`);
    } else {
      console.log(`   ❌ API Status Endpoint Failed: ${response.status}`);
    }
  } catch (error) {
    console.log(`   ❌ API Status Endpoint Error: ${error.message}`);
  }
  
  console.log('\n🎯 CORS Test Summary:');
  console.log('   If all tests passed, your frontend should now work without CORS errors!');
  console.log('   Open http://localhost:5173 and check the browser console.');
}

// Simple fetch polyfill for Node.js
global.fetch = (url, options = {}) => {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const requestOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: options.headers || {}
    };
    
    const req = http.request(requestOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
            headers: res.headers,
            json: () => Promise.resolve(jsonData)
          });
        } catch (error) {
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
            headers: res.headers,
            json: () => Promise.resolve({})
          });
        }
      });
    });
    
    req.on('error', reject);
    req.end();
  });
};

// Run the test
testCORSFix().catch(console.error);
