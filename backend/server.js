import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import { testDatabaseConnection } from './src/config/db.js';
import campusRoutes from './src/routes/campus.routes.js';
import registrationRoutes from './src/routes/registration.routes.js';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 5000);

// Middleware
app.use(
  cors({
    origin: [
      process.env.FRONTEND_URL || 'http://localhost:5173',
      'http://127.0.0.1:5173',
    ],
    credentials: true,
  })
);

app.use(express.json());

// Root status endpoint
app.get('/', (req, res) => {
  res.json({
    project: 'Smart Campus OS — Backend API',
    version: '1.0.0',
    healthEndpoint: '/api/health',
  });
});

// Registration API
app.use('/api/auth', registrationRoutes);

// Existing Campus API Routes
app.use('/api', campusRoutes);

// Global error fallback
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);

  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
  });
});

// Start Backend Server
app.listen(PORT, async () => {
  console.log(
    `\n🚀 Smart Campus OS Backend running at http://localhost:${PORT}`
  );

  await testDatabaseConnection();
});