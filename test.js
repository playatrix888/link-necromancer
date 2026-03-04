const fs = require('fs');
const { execSync } = require('child_process');

console.log('Running tests...');

// Create a dummy markdown file
const testFile = 'test-doc.md';
fs.writeFileSync(testFile, '# Test Document\n\nHere is a good link: [Google](https://google.com)\n\nHere is a dead link: [Geocities](http://geocities.com/something/dead/123)\n');

try {
  console.log('Testing link-necro CLI...');
  execSync('node index.js test-doc.md', { stdio: 'inherit' });
  console.log('✅ Test passed: CLI executed successfully!');
} finally {
  // Cleanup
  if (fs.existsSync(testFile)) {
    fs.unlinkSync(testFile);
  }
}