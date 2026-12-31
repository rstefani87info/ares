const fs = require('fs');
const path = require('path');

function shouldSkipFile(file) {
  return file === 'node_modules' || file === 'dist' || file.startsWith('.');
}

function processFoundFile(file, filePath, ext, fileList) {
  if (file.endsWith(ext) && !file.endsWith('.test.js') && !file.endsWith('.test.jsx')) {
    fileList.push(filePath);
  }
}

function findFiles(dir, ext, fileList = []) {
  if (!fs.existsSync(dir)) {return fileList;}
  const files = fs.readdirSync(dir);
  for (const file of files) {
    if (shouldSkipFile(file)) {continue;}
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory()) {
      findFiles(filePath, ext, fileList);
    } else {
      processFoundFile(file, filePath, ext, fileList);
    }
  }
  return fileList;
}

function extractIdentifiers(content) {
  const identifiers = new Set();
  
  // match function declarations: function foo(
  const fnRegex = /function\s+([a-zA-Z0-9_$]+)\s*\(/g;
  let match;
  while ((match = fnRegex.exec(content)) !== null) {
    identifiers.add(match[1]);
  }

  // match class declarations: class Foo
  const classRegex = /class\s+([a-zA-Z0-9_$]+)[\s{]/g;
  while ((match = classRegex.exec(content)) !== null) {
    identifiers.add(match[1]);
  }

  // match arrow functions: const foo = (
  const arrowRegex = /(?:const|let|var)\s+([a-zA-Z0-9_$]+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[a-zA-Z0-9_$]+)\s*=>/g;
  while ((match = arrowRegex.exec(content)) !== null) {
    identifiers.add(match[1]);
  }
  
  // match class methods: foo(
  // A bit harder, let's look for standard method patterns inside classes.
  // We'll skip this for now and rely on main functions/classes to be tested.

  return Array.from(identifiers);
}

const workspaces = [
  "core", "flow", "coding", "data", "models", "payments", "utilities", "web"
];

let totalFiles = 0;
const missingTestsFiles = [];
const incompleteTests = [];

for (const ws of workspaces) {
  const wsPath = path.join(__dirname, ws);
  if (!fs.existsSync(wsPath)) {continue;}
  
  // Handle wildcard workspaces like "coding/*"
  const dirsToCheck = [];
  const stat = fs.statSync(wsPath);
  if (stat.isDirectory()) {
    const subdirs = fs.readdirSync(wsPath);
    const hasSrc = subdirs.includes('src');
    if (hasSrc) {
      dirsToCheck.push(wsPath);
    } else {
      for (const sub of subdirs) {
        const subPath = path.join(wsPath, sub);
        // eslint-disable-next-line max-depth
        if (fs.statSync(subPath).isDirectory() && fs.existsSync(path.join(subPath, 'src'))) {
          dirsToCheck.push(subPath);
        } else if (fs.statSync(subPath).isDirectory()) {
           // check 1 more level for data/documents/*
           const subsubdirs = fs.readdirSync(subPath);
           // eslint-disable-next-line max-depth
           for (const subsub of subsubdirs) {
             const subsubPath = path.join(subPath, subsub);
             // eslint-disable-next-line max-depth
             if (fs.statSync(subsubPath).isDirectory() && fs.existsSync(path.join(subsubPath, 'src'))) {
               dirsToCheck.push(subsubPath);
             }
           }
        }
      }
    }
  }

  for (const dir of dirsToCheck) {
    const srcPath = path.join(dir, 'src');
    const jsFiles = findFiles(srcPath, '.js');
    const jsxFiles = findFiles(srcPath, '.jsx');
    const allFiles = [...jsFiles, ...jsxFiles];

    for (const file of allFiles) {
      const content = fs.readFileSync(file, 'utf-8');
      const identifiers = extractIdentifiers(content);
      
      if (identifiers.length === 0) {continue;} // No functions/classes
      
      totalFiles++;
      const testFile = file.replace(/\.jsx?$/, '.test.js');
      
      if (!fs.existsSync(testFile)) {
        missingTestsFiles.push(file);
      } else {
        const testContent = fs.readFileSync(testFile, 'utf-8');
        const untested = [];
        // eslint-disable-next-line max-depth
        for (const id of identifiers) {
          // eslint-disable-next-line max-depth
          if (!testContent.includes(id)) {
            untested.push(id);
          }
        }
        // eslint-disable-next-line max-depth
        if (untested.length > 0) {
          incompleteTests.push({ file, untested });
        }
      }
    }
  }
}

console.log(`Total files with logic: ${totalFiles}`);
console.log(`\nFiles missing tests entirely (${missingTestsFiles.length}):`);
missingTestsFiles.forEach(f => console.log(f.replace(__dirname, '')));

console.log(`\nFiles with incomplete tests (${incompleteTests.length}):`);
incompleteTests.forEach(t => console.log(`${t.file.replace(__dirname, '')} -> missing coverage for: ${t.untested.join(', ')}`));


