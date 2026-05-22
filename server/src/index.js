import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import sequelize from './config/db.js';
import apiRouter from './routes/api.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());

// Log API requests
app.use(morgan('dev'));

// Parse incoming JSON payloads
app.use(express.json());

// API Routes
app.use('/api', apiRouter);

// Resolve directory paths for serving built frontend in production
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// In production, serve the React build folder
if (process.env.NODE_ENV === 'production' || process.env.SERVE_CLIENT === 'true') {
  const clientBuildPath = path.join(__dirname, '../../client/dist');
  app.use(express.static(clientBuildPath));
  
  // Wildcard handler for SPA routing
  app.get('*', (req, res) => {
    // If request has /api prefix and was not matched above, return 404
    if (req.originalUrl.startsWith('/api')) {
      return res.status(404).json({ message: 'API Route Not Found' });
    }
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
  console.log(`Serving static client files from: ${clientBuildPath}`);
} else {
  // Simple welcome root route for development testing
  app.get('/', (req, res) => {
    res.json({ message: 'Team Task Manager REST API is online.' });
  });
}

// Database Connection & Server Startup
const startServer = async () => {
  try {
    // Connect and Sync Database models (automatically creates tables)
    await sequelize.authenticate();
    console.log('Database connected successfully.');
    
    // sync() will create tables if they do not exist
    await sequelize.sync({ alter: true });
    console.log('Database models synchronized.');

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
