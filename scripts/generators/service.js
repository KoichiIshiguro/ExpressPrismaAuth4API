#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__dirname);

const serviceName = process.argv[2];

if (!serviceName) {
  console.error('Usage: node scripts/generators/service.js <ServiceName>');
  process.exit(1);
}

const template = `import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class ${serviceName}Service {
  static async findAll(options = {}) {
    try {
      return await prisma.${serviceName.toLowerCase()}.findMany(options);
    } catch (error) {
      throw new Error(\`Failed to fetch ${serviceName.toLowerCase()}s: \${error.message}\`);
    }
  }

  static async findById(id) {
    try {
      const item = await prisma.${serviceName.toLowerCase()}.findUnique({
        where: { id }
      });
      
      if (!item) {
        throw new Error('${serviceName} not found');
      }
      
      return item;
    } catch (error) {
      throw error;
    }
  }

  static async create(data) {
    try {
      return await prisma.${serviceName.toLowerCase()}.create({
        data
      });
    } catch (error) {
      throw new Error(\`Failed to create ${serviceName.toLowerCase()}: \${error.message}\`);
    }
  }

  static async update(id, data) {
    try {
      return await prisma.${serviceName.toLowerCase()}.update({
        where: { id },
        data
      });
    } catch (error) {
      throw new Error(\`Failed to update ${serviceName.toLowerCase()}: \${error.message}\`);
    }
  }

  static async delete(id) {
    try {
      return await prisma.${serviceName.toLowerCase()}.delete({
        where: { id }
      });
    } catch (error) {
      throw new Error(\`Failed to delete ${serviceName.toLowerCase()}: \${error.message}\`);
    }
  }
}
`;

const filePath = path.join(__dirname, '../src/services', `${serviceName.toLowerCase()}.js`);

try {
  fs.writeFileSync(filePath, template);
  console.log(`✅ Service created: src/services/${serviceName.toLowerCase()}.js`);
} catch (error) {
  console.error('❌ Error creating service:', error.message);
}