#!/usr/bin/env node

/**
 * Bundle Analysis Script
 * Analyzes the frontend bundle and provides optimization recommendations
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Starting Bundle Analysis...\n');

// Check if dist folder exists
const distPath = path.join(__dirname, 'dist');
if (!fs.existsSync(distPath)) {
  console.log('❌ Dist folder not found. Building project first...');
  try {
    execSync('npm run build', { stdio: 'inherit' });
  } catch (error) {
    console.error('❌ Build failed:', error.message);
    process.exit(1);
  }
}

// Analyze bundle sizes
console.log('📊 Analyzing Bundle Sizes...\n');

const jsFiles = [];
const cssFiles = [];
const otherFiles = [];

function analyzeDirectory(dirPath, relativePath = '') {
  const items = fs.readdirSync(dirPath);
  
  items.forEach(item => {
    const fullPath = path.join(dirPath, item);
    const relativeItemPath = path.join(relativePath, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      analyzeDirectory(fullPath, relativeItemPath);
    } else {
      const size = stat.size;
      const sizeKB = (size / 1024).toFixed(2);
      const sizeMB = (size / (1024 * 1024)).toFixed(2);
      
      const fileInfo = {
        path: relativeItemPath,
        size,
        sizeKB,
        sizeMB
      };
      
      if (item.endsWith('.js')) {
        jsFiles.push(fileInfo);
      } else if (item.endsWith('.css')) {
        cssFiles.push(fileInfo);
      } else {
        otherFiles.push(fileInfo);
      }
    }
  });
}

analyzeDirectory(distPath);

// Sort files by size (largest first)
jsFiles.sort((a, b) => b.size - a.size);
cssFiles.sort((a, b) => b.size - a.size);
otherFiles.sort((a, b) => b.size - a.size);

// Calculate totals
const totalJS = jsFiles.reduce((sum, file) => sum + file.size, 0);
const totalCSS = cssFiles.reduce((sum, file) => sum + file.size, 0);
const totalOther = otherFiles.reduce((sum, file) => sum + file.size, 0);
const totalSize = totalJS + totalCSS + totalOther;

console.log('📦 Bundle Summary:');
console.log(`Total Size: ${(totalSize / (1024 * 1024)).toFixed(2)} MB`);
console.log(`JavaScript: ${(totalJS / (1024 * 1024)).toFixed(2)} MB (${((totalJS / totalSize) * 100).toFixed(1)}%)`);
console.log(`CSS: ${(totalCSS / (1024 * 1024)).toFixed(2)} MB (${((totalCSS / totalSize) * 100).toFixed(1)}%)`);
console.log(`Other: ${(totalOther / (1024 * 1024)).toFixed(2)} MB (${((totalOther / totalSize) * 100).toFixed(1)}%)\n`);

// JavaScript files analysis
console.log('🔧 JavaScript Files (Top 10):');
jsFiles.slice(0, 10).forEach((file, index) => {
  const icon = index < 3 ? '🔴' : index < 6 ? '🟡' : '🟢';
  console.log(`${icon} ${file.path}: ${file.sizeMB} MB (${file.sizeKB} KB)`);
});

if (jsFiles.length > 10) {
  console.log(`... and ${jsFiles.length - 10} more files\n`);
} else {
  console.log('');
}

// CSS files analysis
console.log('🎨 CSS Files:');
cssFiles.forEach(file => {
  console.log(`📄 ${file.path}: ${file.sizeKB} KB`);
});
console.log('');

// Other files analysis
if (otherFiles.length > 0) {
  console.log('📁 Other Files:');
  otherFiles.forEach(file => {
    console.log(`📄 ${file.path}: ${file.sizeKB} KB`);
  });
  console.log('');
}

// Optimization recommendations
console.log('💡 Optimization Recommendations:');

// Check for large JS files
const largeJSFiles = jsFiles.filter(file => file.size > 500 * 1024); // > 500KB
if (largeJSFiles.length > 0) {
  console.log('⚠️  Large JavaScript files detected:');
  largeJSFiles.forEach(file => {
    console.log(`   - ${file.path} (${file.sizeMB} MB)`);
    console.log('     Consider: Code splitting, lazy loading, tree shaking');
  });
  console.log('');
}

// Check for large CSS files
const largeCSSFiles = cssFiles.filter(file => file.size > 100 * 1024); // > 100KB
if (largeCSSFiles.length > 0) {
  console.log('⚠️  Large CSS files detected:');
  largeCSSFiles.forEach(file => {
    console.log(`   - ${file.path} (${file.sizeKB} KB)`);
    console.log('     Consider: CSS purging, critical CSS extraction');
  });
  console.log('');
}

// Bundle size recommendations
if (totalSize > 5 * 1024 * 1024) { // > 5MB
  console.log('🚨 Bundle size is large (>5MB):');
  console.log('   - Implement aggressive code splitting');
  console.log('   - Use dynamic imports for routes');
  console.log('   - Consider using a CDN for large libraries');
  console.log('   - Implement tree shaking for all dependencies');
} else if (totalSize > 2 * 1024 * 1024) { // > 2MB
  console.log('⚠️  Bundle size could be optimized:');
  console.log('   - Review and remove unused dependencies');
  console.log('   - Implement lazy loading for non-critical components');
  console.log('   - Consider code splitting by feature');
} else {
  console.log('✅ Bundle size looks good!');
}

console.log('\n🎯 Next Steps:');
console.log('1. Run "npm run build:analyze" for detailed bundle analysis');
console.log('2. Use the Performance Dashboard to monitor runtime performance');
console.log('3. Implement the caching strategies for better user experience');
console.log('4. Monitor Core Web Vitals in production');

console.log('\n✨ Bundle analysis complete!');
