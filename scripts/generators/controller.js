#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const controllerName = process.argv[2];

if (!controllerName) {
  console.error('Usage: node scripts/generators/controller.js <ControllerName>');
  process.exit(1);
}

const template = `import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const ${controllerName}Controller = {
  // GET /${controllerName.toLowerCase()}s
  index: async (req, res) => {
    try {
      const items = await prisma.${controllerName.toLowerCase()}.findMany();
      
      res.json({
        success: true,
        data: { ${controllerName.toLowerCase()}s: items }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: { message: 'Failed to fetch ${controllerName.toLowerCase()}s' }
      });
    }
  },

  // GET /${controllerName.toLowerCase()}s/:id
  show: async (req, res) => {
    try {
      const { id } = req.params;
      const item = await prisma.${controllerName.toLowerCase()}.findUnique({
        where: { id }
      });
      
      if (!item) {
        return res.status(404).json({
          success: false,
          error: { message: '${controllerName} not found' }
        });
      }
      
      res.json({
        success: true,
        data: { ${controllerName.toLowerCase()}: item }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: { message: 'Failed to fetch ${controllerName.toLowerCase()}' }
      });
    }
  },

  // POST /${controllerName.toLowerCase()}s
  store: async (req, res) => {
    try {
      const item = await prisma.${controllerName.toLowerCase()}.create({
        data: req.body
      });
      
      res.status(201).json({
        success: true,
        data: { ${controllerName.toLowerCase()}: item }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: { message: 'Failed to create ${controllerName.toLowerCase()}' }
      });
    }
  },

  // PUT /${controllerName.toLowerCase()}s/:id
  update: async (req, res) => {
    try {
      const { id } = req.params;
      const item = await prisma.${controllerName.toLowerCase()}.update({
        where: { id },
        data: req.body
      });
      
      res.json({
        success: true,
        data: { ${controllerName.toLowerCase()}: item }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: { message: 'Failed to update ${controllerName.toLowerCase()}' }
      });
    }
  },

  // DELETE /${controllerName.toLowerCase()}s/:id
  destroy: async (req, res) => {
    try {
      const { id } = req.params;
      await prisma.${controllerName.toLowerCase()}.delete({
        where: { id }
      });
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({
        success: false,
        error: { message: 'Failed to delete ${controllerName.toLowerCase()}' }
      });
    }
  }
};
`;

const filePath = path.join(__dirname, '../../src/controllers', `${controllerName.toLowerCase()}.js`);

try {
  fs.writeFileSync(filePath, template);
  console.log(`✅ Controller created: src/controllers/${controllerName.toLowerCase()}.js`);
} catch (error) {
  console.error('❌ Error creating controller:', error.message);
}