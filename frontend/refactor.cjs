const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(dirPath);
  });
}

let filesChanged = [];

walkDir('src', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    // 1. Replace http://localhost:3000/api with ${import.meta.env.VITE_API_BASE_URL}/api
    content = content.replace(/["']http:\/\/localhost:3000(\/api\/.*?)["']/g, '`${import.meta.env.VITE_API_BASE_URL}$1`');
    content = content.replace(/`http:\/\/localhost:3000(\/api\/[^`]+)`/g, '`${import.meta.env.VITE_API_BASE_URL}$1`');
    
    // 2. Replace /api/ with ${import.meta.env.VITE_API_BASE_URL}/api
    // Tránh bị thay thế nếu đã có VITE_API_BASE_URL hoặc bị match nhầm
    content = content.replace(/["'](\/api\/.*?)["']/g, '`${import.meta.env.VITE_API_BASE_URL}$1`');
    // Với backtick, có thể có chứa biến bên trong như /api/reports/${id}
    content = content.replace(/`(\/api\/[^`]+)`/g, (match, p1) => {
      // nếu match đã chứa VITE_API_BASE_URL thì bỏ qua
      if (match.includes('VITE_API_BASE_URL')) return match;
      return '`${import.meta.env.VITE_API_BASE_URL}' + p1 + '`';
    });

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      filesChanged.push(filePath);
    }
  }
});

console.log("FILES_CHANGED:");
console.log(filesChanged.join('\n'));
