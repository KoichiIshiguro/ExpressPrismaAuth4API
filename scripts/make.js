#!/usr/bin/env node

const command = process.argv[2];
const name = process.argv[3];

const commands = {
  controller: 'node scripts/generators/controller.js',
  route: 'node scripts/generators/route.js',
  service: 'node scripts/generators/service.js',
  middleware: 'node scripts/generators/middleware.js'
};

if (!command || !commands[command]) {
  console.log('Available commands:');
  console.log('  npm run make controller <Name>   # Create a controller');
  console.log('  npm run make route <name>        # Create a route');
  console.log('  npm run make service <Name>      # Create a service');
  console.log('  npm run make middleware <name>   # Create a middleware');
  process.exit(1);
}

if (!name) {
  console.error(`Usage: npm run make ${command} <name>`);
  process.exit(1);
}

import { spawn } from 'child_process';

const child = spawn('node', [`scripts/generators/${command}.js`, name], {
  stdio: 'inherit'
});

child.on('close', (code) => {
  process.exit(code);
});