#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const routeName = process.argv[2];

if (!routeName) {
  console.error('Usage: node scripts/generators/route.js <routeName>');
  process.exit(1);
}

const template = `import express from 'express';
import { ${routeName}Controller } from '../controllers/${routeName.toLowerCase()}.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// GET /${routeName.toLowerCase()}s
router.get('/', authenticate, ${routeName}Controller.index);

// GET /${routeName.toLowerCase()}s/:id
router.get('/:id', authenticate, ${routeName}Controller.show);

// POST /${routeName.toLowerCase()}s
router.post('/', authenticate, ${routeName}Controller.store);

// PUT /${routeName.toLowerCase()}s/:id
router.put('/:id', authenticate, ${routeName}Controller.update);

// DELETE /${routeName.toLowerCase()}s/:id
router.delete('/:id', authenticate, authorize('ADMIN'), ${routeName}Controller.destroy);

export default router;
`;

const filePath = path.join(__dirname, '../../src/routes', `${routeName.toLowerCase()}.js`);

try {
  fs.writeFileSync(filePath, template);
  console.log(`✅ Route created: src/routes/${routeName.toLowerCase()}.js`);
  console.log(`📝 Next step: Add this line to src/app.js:`);
  console.log(`   import ${routeName.toLowerCase()}Routes from './routes/${routeName.toLowerCase()}.js';`);
  console.log(`   app.use('/api/${routeName.toLowerCase()}s', ${routeName.toLowerCase()}Routes);`);
} catch (error) {
  console.error('❌ Error creating route:', error.message);
}