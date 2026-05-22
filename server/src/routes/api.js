import { Router } from 'express';
import { signup, login, getMe } from '../controllers/authController.js';
import { 
  getProjects, 
  createProject, 
  getProjectById, 
  updateProject, 
  deleteProject, 
  addProjectMember, 
  removeProjectMember,
  getAllUsers 
} from '../controllers/projectController.js';
import { 
  createTask, 
  updateTask, 
  deleteTask 
} from '../controllers/taskController.js';
import { getDashboardStats } from '../controllers/dashboardController.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const router = Router();

// --- Auth Routes ---
router.post('/auth/signup', signup);
router.post('/auth/login', login);
router.get('/auth/me', authenticateToken, getMe);

// --- User Routes (Helper) ---
router.get('/users', authenticateToken, getAllUsers);

// --- Dashboard Routes ---
router.get('/dashboard', authenticateToken, getDashboardStats);

// --- Project Routes ---
router.get('/projects', authenticateToken, getProjects);
router.post('/projects', authenticateToken, requireAdmin, createProject);
router.get('/projects/:id', authenticateToken, getProjectById);
router.put('/projects/:id', authenticateToken, requireAdmin, updateProject);
router.delete('/projects/:id', authenticateToken, requireAdmin, deleteProject);

// --- Project Members Routes ---
router.post('/projects/:id/members', authenticateToken, requireAdmin, addProjectMember);
router.delete('/projects/:id/members/:userId', authenticateToken, requireAdmin, removeProjectMember);

// --- Task Routes ---
router.post('/projects/:projectId/tasks', authenticateToken, requireAdmin, createTask);
router.put('/tasks/:id', authenticateToken, updateTask);
router.delete('/tasks/:id', authenticateToken, requireAdmin, deleteTask);

export default router;
