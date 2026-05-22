import { Task, Project, User, ProjectMember } from '../models/index.js';

// Create a task (Admin only)
export const createTask = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { title, description, priority, dueDate, assignedToId } = req.body;

    if (!title) {
      return res.status(400).json({ message: 'Task title is required' });
    }

    const project = await Project.findByPk(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Verify assigned user is actually a member of the project
    if (assignedToId) {
      const isMember = await ProjectMember.findOne({
        where: { projectId, userId: assignedToId }
      });
      if (!isMember) {
        return res.status(400).json({ message: 'Assigned user is not a member of this project' });
      }
    }

    const task = await Task.create({
      title,
      description,
      priority: priority || 'medium',
      dueDate: dueDate || null,
      projectId,
      assignedToId: assignedToId || null,
      createdById: req.user.id
    });

    const populatedTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignedTo', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'createdBy', attributes: ['id', 'name'] }
      ]
    });

    res.status(201).json(populatedTask);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error creating task' });
  }
};

// Update a task (Role-based permissions)
export const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findByPk(id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (req.user.role !== 'admin') {
      // Role-based verification for Member:
      // 1. Task must be assigned to them.
      if (task.assignedToId !== req.user.id) {
        return res.status(403).json({ message: 'Access denied: You can only update tasks assigned to you' });
      }

      // 2. Members can ONLY update status.
      const requestedKeys = Object.keys(req.body);
      const isOnlyStatus = requestedKeys.every(key => key === 'status');
      if (!isOnlyStatus) {
        return res.status(403).json({ message: 'Access denied: Members are only permitted to update task status' });
      }

      const { status } = req.body;
      if (status && !['todo', 'in_progress', 'completed'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status value' });
      }

      task.status = status;
    } else {
      // Admin update: can update any fields.
      const { title, description, status, priority, dueDate, assignedToId } = req.body;

      // If reassigning, verify the user is a member of the task's project
      if (assignedToId && assignedToId !== task.assignedToId) {
        const isMember = await ProjectMember.findOne({
          where: { projectId: task.projectId, userId: assignedToId }
        });
        if (!isMember) {
          return res.status(400).json({ message: 'Assigned user is not a member of this project' });
        }
      }

      task.title = title !== undefined ? title : task.title;
      task.description = description !== undefined ? description : task.description;
      task.status = status !== undefined ? status : task.status;
      task.priority = priority !== undefined ? priority : task.priority;
      task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;
      task.assignedToId = assignedToId !== undefined ? assignedToId : task.assignedToId;
    }

    await task.save();

    const updatedTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'assignedTo', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'createdBy', attributes: ['id', 'name'] }
      ]
    });

    res.json(updatedTask);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error updating task' });
  }
};

// Delete task (Admin only)
export const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findByPk(id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await task.destroy();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error deleting task' });
  }
};
