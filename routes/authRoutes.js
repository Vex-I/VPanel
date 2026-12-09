import express from 'express';
import { register, login } from '../controllers/authController.js';
import { authenticateAdminToken, verifyAdminAccess } from '../middlewares/authMiddleware.js'

const router = express.Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a user to the database. Requires admin access.
 *     tags:
 *       - Authentication
 *       - Authentication required
 *     parameters:
 *       - in: header
 *         name: authorization
 *         required: true
 *         schema:
 *           type: string
 *         description: JWT token of an admin user.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: 
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: array
 *                 items:
 *                   type: string
 *                   enum: [admin, manage, edit]
 *     responses:
 *       201:
 *         description: User created.
 *       400:
 *         description: Missing fields, invalid role, or a user of that name already exists.
 *       401:
 *         description: Missing or invalid token.
 *       403:
 *         description: User has no admin access.
 */
router.post("/register", authenticateAdminToken, verifyAdminAccess, register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Retrieve a JWT token using the credential
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: 
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Token generated.
 *         content:
 *           application/json:
 *             schema: 
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   description: status message.
 *                 token: 
 *                   type: string
 *                   description: generated token. Valid for 1 hour.
 *       400:
 *         description: A user of that name already exist.
 */
router.post("/login", login);

export default router;
