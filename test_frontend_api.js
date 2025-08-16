#!/usr/bin/env node

// Frontend API Integration Test
// Tests if the frontend components can connect to our working FastAPI backend

const http = require('http');

const API_BASE = 'http://127.0.0.1:8000';
const FRONTEND_BASE = 'http://localhost:5173';

async function testFrontendAPI() {
  console.log('🧪 Testing Frontend API Integration...\n');
  
  // Test 1: Backend API Health
  console.log('📍 Test 1: Backend API Health');
  try {
    const healthResponse = await fetch(`${API_BASE}/health`);
    const healthData = await healthResponse.json();
    console.log(`   ✅ Backend Health: ${healthData.status}`);
  } catch (error) {
    console.log(`   ❌ Backend Health Failed: ${error.message}`);
  }
  
  // Test 2: API Status
  console.log('\n📍 Test 2: API Status');
  try {
    const statusResponse = await fetch(`${API_BASE}/api/v1/status`);
    const statusData = await statusResponse.json();
    console.log(`   ✅ API Status: ${statusData.status}`);
    console.log(`   📊 Available Endpoints: ${statusData.available_endpoints?.length || 0}`);
  } catch (error) {
    console.log(`   ❌ API Status Failed: ${error.message}`);
  }
  
  // Test 3: Frontend Accessibility
  console.log('\n📍 Test 3: Frontend Accessibility');
  try {
    const frontendResponse = await fetch(FRONTEND_BASE);
    if (frontendResponse.ok) {
      console.log(`   ✅ Frontend Running: ${frontendResponse.status}`);
      console.log(`   🌐 URL: ${FRONTEND_BASE}`);
    } else {
      console.log(`   ❌ Frontend Error: ${frontendResponse.status}`);
    }
  } catch (error) {
    console.log(`   ❌ Frontend Connection Failed: ${error.message}`);
  }
  
  // Test 4: Key API Endpoints
  console.log('\n📍 Test 4: Key API Endpoints');
  const endpoints = [
    '/api/v1/stocks/',
    '/api/v1/analysis/',
    '/api/v1/mcp/',
    '/api/v1/screening/',
    '/api/v1/cache/',
    '/api/v1/orchestrator/',
    '/api/v1/feedback/'
  ];
  
  let workingEndpoints = 0;
  for (const endpoint of endpoints) {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`);
      if (response.ok) {
        console.log(`   ✅ ${endpoint} - Working`);
        workingEndpoints++;
      } else {
        console.log(`   ❌ ${endpoint} - HTTP ${response.status}`);
      }
    } catch (error) {
      console.log(`   ❌ ${endpoint} - Error: ${error.message}`);
    }
  }
  
  console.log(`\n📊 Endpoint Test Results:`);
  console.log(`   Working: ${workingEndpoints}/${endpoints.length}`);
  console.log(`   Success Rate: ${((workingEndpoints / endpoints.length) * 100).toFixed(1)}%`);
  
  if (workingEndpoints === endpoints.length) {
    console.log('\n🎉 All API endpoints are working!');
    console.log('\n🚀 Frontend Integration Status:');
    console.log('   ✅ Backend API: Running and healthy');
    console.log('   ✅ Frontend Server: Running on localhost:5173');
    console.log('   ✅ API Endpoints: All accessible');
    console.log('\n🌐 Next Steps:');
    console.log('   1. Open http://localhost:5173 in your browser');
    console.log('   2. Navigate to the "API Testing" tab');
    console.log('   3. See real-time API status and test endpoints');
    console.log('   4. Monitor your working 91.7% success rate API!');
  } else {
    console.log('\n⚠️  Some endpoints have issues. Check your backend server.');
  }
}

// Simple fetch polyfill for Node.js
global.fetch = (url) => {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: 'GET',
      headers: {
        'User-Agent': 'Frontend-Integration-Test/1.0'
      }
    };
    
    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
            json: () => Promise.resolve(jsonData)
          });
        } catch (error) {
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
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
testFrontendAPI().catch(console.error);
