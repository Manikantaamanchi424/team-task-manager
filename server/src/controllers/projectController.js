import { Project, User, ProjectMember, Task } from '../models/index.js';

// Get projects for current user
export const getProjects = async (req, res) => {
  try {
    let projects;

    if (req.user.role === 'admin') {
      // Admins see all projects
      projects = await Project.findAll({
        include: [
          { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
          { model: User, as: 'members', attributes: ['id', 'name', 'email'] }
        ],
        order: [['createdAt', 'DESC']]
      });
    } else {
      // Members see only projects they belong to
      projects = await Project.findAll({
        include: [
          { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
          {
            model: User,
            as: 'members',
            attributes: ['id', 'name', 'email'],
            where: { id: req.user.id },
            required: true // Forces inner join to match memberships
          }
        ],
        order: [['createdAt', 'DESC']]
      });

      // Fetch the complete member list for these projects so members can see their team
      for (let i = 0; i < projects.length; i++) {
        const fullProject = await Project.findByPk(projects[i].id, {
          include: [{ model: User, as: 'members', attributes: ['id', 'name', 'email'] }]
        });
        projects[i].setDataValue('members', fullProject.members);
      }
    }

    res.json(projects);
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ message: 'Server error fetching projects' });
  }
};

// Create a project (Admin only)
export const createProject = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Project name is required' });
    }

    const project = await Project.create({
      name,
      description,
      ownerId: req.user.id
    });

    // Automatically add the creator as a project member
    await ProjectMember.create({
      projectId: project.id,
      userId: req.user.id
    });

    // Fetch the project with associations to return
    const populatedProject = await Project.findByPk(project.id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'members', attributes: ['id', 'name', 'email'] }
      ]
    });

    res.status(201).json(populatedProject);
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ message: 'Server error creating project' });
  }
};

// Get single project details (with validation)
export const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findByPk(id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'members', attributes: ['id', 'name', 'email'] },
        {
          model: Task,
          as: 'tasks',
          include: [
            { model: User, as: 'assignedTo', attributes: ['id', 'name', 'email'] },
            { model: User, as: 'createdBy', attributes: ['id', 'name'] }
          ]
        }
      ]
    });

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Authorization check: members must belong to the project
    if (req.user.role !== 'admin') {
      const isMember = project.members.some(member => member.id === req.user.id);
      if (!isMember) {
        return res.status(403).json({ message: 'Access denied: You are not a member of this project' });
      }
    }

    res.json(project);
  } catch (error) {
    console.error('Get project by id error:', error);
    res.status(500).json({ message: 'Server error fetching project details' });
  }
};

// Update project (Admin only)
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description } = req.body;

    const project = await Project.findByPk(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    project.name = name || project.name;
    project.description = description !== undefined ? description : project.description;
    await project.save();

    const updated = await Project.findByPk(id, {
      include: [
        { model: User, as: 'owner', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'members', attributes: ['id', 'name', 'email'] }
      ]
    });

    res.json(updated);
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({ message: 'Server error updating project' });
  }
};

// Delete project (Admin only)
export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    const project = await Project.findByPk(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await project.destroy();
    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({ message: 'Server error deleting project' });
  }
};

// Add member to project (Admin only)
export const addProjectMember = async (req, res) => {
  try {
    const { id } = req.params; // Project ID
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const project = await Project.findByPk(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if membership already exists
    const existingMember = await ProjectMember.findOne({
      where: { projectId: id, userId }
    });

    if (existingMember) {
      return res.status(400).json({ message: 'User is already a member of this project' });
    }

    await ProjectMember.create({
      projectId: id,
      userId
    });

    const updatedProject = await Project.findByPk(id, {
      include: [{ model: User, as: 'members', attributes: ['id', 'name', 'email'] }]
    });

    res.json({
      message: 'Member added successfully',
      members: updatedProject.members
    });
  } catch (error) {
    console.error('Add project member error:', error);
    res.status(500).json({ message: 'Server error adding member' });
  }
};

// Remove member from project (Admin only)
export const removeProjectMember = async (req, res) => {
  try {
    const { id, userId } = req.params;

    const project = await Project.findByPk(id);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Don't allow removing the project owner unless they manually reassign
    if (project.ownerId === userId) {
      return res.status(400).json({ message: 'Cannot remove the project owner from members' });
    }

    const membership = await ProjectMember.findOne({
      where: { projectId: id, userId }
    });

    if (!membership) {
      return res.status(404).json({ message: 'User is not a member of this project' });
    }

    await membership.destroy();

    // Also unassign tasks in this project assigned to this user
    await Task.update(
      { assignedToId: null },
      { where: { projectId: id, assignedToId: userId } }
    );

    const updatedProject = await Project.findByPk(id, {
      include: [{ model: User, as: 'members', attributes: ['id', 'name', 'email'] }]
    });

    res.json({
      message: 'Member removed successfully',
      members: updatedProject.members
    });
  } catch (error) {
    console.error('Remove project member error:', error);
    res.status(500).json({ message: 'Server error removing member' });
  }
};

// Helper: Get list of all users in the system (for task assignment / adding members)
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role'],
      order: [['name', 'ASC']]
    });
    res.json(users);
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ message: 'Server error listing users' });
  }
};
