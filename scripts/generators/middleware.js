#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const middlewareName = process.argv[2];

if (!middlewareName) {
  console.error('Usage: node scripts/generators/middleware.js <middlewareName>');
  process.exit(1);
}

const template = `export const ${middlewareName} = (req, res, next) => {
  // TODO: Implement your middleware logic here
  
  try {
    // Your middleware logic goes here
    console.log('${middlewareName} middleware executed');
    
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: 'Middleware error: ${middlewareName}' }
    });
  }
};
`;

const filePath = path.join(__dirname, '../../src/middleware', `${middlewareName}.js`);

try {
  fs.writeFileSync(filePath, template);
  console.log(`✅ Middleware created: src/middleware/${middlewareName}.js`);
} catch (error) {
  console.error('❌ Error creating middleware:', error.message);
}