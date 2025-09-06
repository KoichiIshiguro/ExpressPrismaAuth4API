import express from 'express';
import bcrypt from 'bcryptjs';
import Joi from 'joi';
import { PrismaClient } from '@prisma/client';
import { validate } from '../middleware/validation.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
const prisma = new PrismaClient();

const registerSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

router.post('/register', validate(registerSchema), async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });
    
    if (existingUser) {
      return res.status(409).json({
        success: false,
        error: { message: 'User already exists' }
      });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
      }
    });
    
    const { password: _, ...userWithoutPassword } = user;
    
    res.status(201).json({
      success: true,
      data: { user: userWithoutPassword }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: { message: 'Registration failed' }
    });
  }
});

router.get('/me', authenticate, (req, res) => {
  res.json({
    success: true,
    data: { user: req.user }
  });
});

export default router;