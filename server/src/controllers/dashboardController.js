import { Op } from 'sequelize';
import { Project, Task, User, ProjectMember } from '../models/index.js';

export const getDashboardStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    let projectCount = 0;
    let taskStats = { todo: 0, in_progress: 0, completed: 0, total: 0 };
    let overdueTasks = [];
    let myTasks = [];
    let projectProgress = [];

    if (req.user.role === 'admin') {
      // Admin global statistics
      projectCount = await Project.count();

      // Tasks breakdown
      const tasks = await Task.findAll({
        attributes: ['status', 'dueDate', 'id', 'title'],
        include: [{ model: Project, as: 'project', attributes: ['name'] }]
      });

      taskStats.total = tasks.length;
      tasks.forEach(t => {
        taskStats[t.status] = (taskStats[t.status] || 0) + 1;
        // Overdue task check
        if (t.status !== 'completed' && t.dueDate && t.dueDate < today) {
          overdueTasks.push(t);
        }
      });

      // Fetch projects with their task progress
      const projects = await Project.findAll({
        include: [{ model: Task, as: 'tasks', attributes: ['status'] }]
      });

      projectProgress = projects.map(p => {
        const total = p.tasks.length;
        const completed = p.tasks.filter(t => t.status === 'completed').length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
        return {
          id: p.id,
          name: p.name,
          totalTasks: total,
          completedTasks: completed,
          percentage: percent
        };
      });

      // Admin's own tasks
      myTasks = await Task.findAll({
        where: { assignedToId: req.user.id },
        include: [{ model: Project, as: 'project', attributes: ['name'] }],
        order: [['dueDate', 'ASC']]
      });

    } else {
      // Member-specific statistics
      // Projects where the user is a member
      const memberProjects = await ProjectMember.findAll({
        where: { userId: req.user.id },
        attributes: ['projectId']
      });
      const projectIds = memberProjects.map(mp => mp.projectId);
      projectCount = projectIds.length;

      // Tasks in projects the user belongs to
      const tasks = await Task.findAll({
        where: { projectId: { [Op.in]: projectIds } },
        attributes: ['id', 'status', 'dueDate', 'assignedToId', 'title'],
        include: [{ model: Project, as: 'project', attributes: ['name'] }]
      });

      taskStats.total = tasks.length;
      tasks.forEach(t => {
        taskStats[t.status] = (taskStats[t.status] || 0) + 1;
        // Overdue check (only tasks assigned to this member)
        if (t.assignedToId === req.user.id && t.status !== 'completed' && t.dueDate && t.dueDate < today) {
          overdueTasks.push(t);
        }
      });

      // Projects they belong to progress
      const projects = await Project.findAll({
        where: { id: { [Op.in]: projectIds } },
        include: [{ model: Task, as: 'tasks', attributes: ['status'] }]
      });

      projectProgress = projects.map(p => {
        const total = p.tasks.length;
        const completed = p.tasks.filter(t => t.status === 'completed').length;
        const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
        return {
          id: p.id,
          name: p.name,
          totalTasks: total,
          completedTasks: completed,
          percentage: percent
        };
      });

      // Member's assigned tasks
      myTasks = await Task.findAll({
        where: { assignedToId: req.user.id },
        include: [{ model: Project, as: 'project', attributes: ['name'] }],
        order: [['dueDate', 'ASC']]
      });
    }

    res.json({
      projectCount,
      taskStats,
      overdueCount: overdueTasks.length,
      overdueTasks,
      myTasks,
      projectProgress
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error generating dashboard statistics' });
  }
};
