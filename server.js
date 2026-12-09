import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import contentRoutes from './routes/contentRoutes.js';
import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import userRoutes from './routes/userRoutes.js';
import { swaggerUi, specs } from './swagger.js';
import { authenticateAdminToken, determineAccess } from './middlewares/authMiddleware.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

dotenv.config();

for (const name of ["MONGO_URI", "JWT_SECRET"]) {
  if (!process.env[name]) {
    console.error(`Missing required environment variable: ${name}`);
    process.exit(1);
  }
}

// PUBLIC_URI / ADMIN_URI: a JSON array of origins (or a single JSON string). Defaults to "*".
const parseOrigins = (name) => {
  const raw = process.env[name];
  if (!raw) return "*";
  try {
    return JSON.parse(raw);
  } catch {
    console.error(`${name} must be valid JSON, e.g. ["https://example.com"]. Got: ${raw}`);
    process.exit(1);
  }
};

const public_URL = parseOrigins("PUBLIC_URI");
const admin_URL = parseOrigins("ADMIN_URI");

console.log("whitelisted read URLs:", public_URL);
console.log("whitelisted admin URLs:", admin_URL);

//CORS for read-only browser access.
const publicAccess = cors({
  origin: public_URL,
  methods: ["GET", "PATCH"],
});

//CORS for more routes.
const admin = cors({
  origin: admin_URL,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
});

const app = express();

//Middleware to parse JSON
app.use(express.json());

//Docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));

app.get('/', (req, res) => { res.send("API is running :)") });
app.use('/api/auth', admin, authRoutes);
app.use('/api/auth', admin, adminRoutes);
app.use('/api/content', publicAccess, determineAccess, contentRoutes);
app.use('/api/users', admin, authenticateAdminToken, userRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

console.log("MONGO_URI:", process.env.MONGO_URI.replace(/:[^:@/]+@/, ":<hidden>@"));

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
} catch (err) {
  console.error('MongoDB connection error:', err);
  process.exit(1);
}

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
