import bcrypt from 'bcryptjs';
import sequelize from './config/db.js';
import { User, Project, ProjectMember, Task } from './models/index.js';

const seed = async () => {
  try {
    console.log('Starting database seeding...');
    
    // Connect and force-sync database (drop old tables and rebuild)
    await sequelize.authenticate();
    await sequelize.sync({ force: true });
    console.log('Database synced (all tables recreated).');

    // Create passwords
    const adminPassword = await bcrypt.hash('admin123', 10);
    const memberPassword = await bcrypt.hash('member123', 10);
    const alicePassword = await bcrypt.hash('alice123', 10);

    // 1. Create Users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@example.com',
      password: adminPassword,
      role: 'admin'
    });

    const member = await User.create({
      name: 'Bob Member',
      email: 'member@example.com',
      password: memberPassword,
      role: 'member'
    });

    const alice = await User.create({
      name: 'Alice Member',
      email: 'alice@example.com',
      password: alicePassword,
      role: 'member'
    });

    console.log('Users created: Admin (admin@example.com), Bob (member@example.com), Alice (alice@example.com)');

    // 2. Create Projects
    const project1 = await Project.create({
      name: 'Acme Website Redesign',
      description: 'Overhaul the corporate website to improve user engagement, responsiveness, and performance.',
      ownerId: admin.id
    });

    const project2 = await Project.create({
      name: 'Mobile App Launch',
      description: 'Develop and launch the iOS and Android applications for customers to track their metrics on-the-go.',
      ownerId: admin.id
    });

    console.log('Projects created: "Acme Website Redesign" and "Mobile App Launch".');

    // 3. Add Members to Projects
    // Project 1 members: Admin, Bob
    await ProjectMember.create({ projectId: project1.id, userId: admin.id });
    await ProjectMember.create({ projectId: project1.id, userId: member.id });

    // Project 2 members: Admin, Bob, Alice
    await ProjectMember.create({ projectId: project2.id, userId: admin.id });
    await ProjectMember.create({ projectId: project2.id, userId: member.id });
    await ProjectMember.create({ projectId: project2.id, userId: alice.id });

    console.log('Project memberships created.');

    // 4. Create Tasks
    const today = new Date();
    
    // Future due dates
    const in3Days = new Date();
    in3Days.setDate(today.getDate() + 3);
    
    const in7Days = new Date();
    in7Days.setDate(today.getDate() + 7);
    
    // Past due dates (overdue)
    const ago3Days = new Date();
    ago3Days.setDate(today.getDate() - 3);

    const ago1Day = new Date();
    ago1Day.setDate(today.getDate() - 1);

    // Project 1 Tasks
    await Task.create({
      title: 'Design high-fidelity wireframes',
      description: 'Create Figma designs for Home, Dashboard, and Settings views.',
      status: 'completed',
      priority: 'high',
      dueDate: ago1Day.toISOString().split('T')[0], // was due yesterday, but completed
      projectId: project1.id,
      assignedToId: member.id,
      createdById: admin.id
    });

    await Task.create({
      title: 'Setup Express API routes',
      description: 'Implement auth routes, project details endpoints, and validation schemas.',
      status: 'in_progress',
      priority: 'high',
      dueDate: in3Days.toISOString().split('T')[0],
      projectId: project1.id,
      assignedToId: member.id,
      createdById: admin.id
    });

    await Task.create({
      title: 'Configure Production SQLite Volume',
      description: 'Review database storage configurations for Railway deployment.',
      status: 'todo',
      priority: 'medium',
      dueDate: in7Days.toISOString().split('T')[0],
      projectId: project1.id,
      assignedToId: admin.id,
      createdById: admin.id
    });

    await Task.create({
      title: 'Draft landing page copy',
      description: 'Write compelling header, features list, and customer testimonials.',
      status: 'todo',
      priority: 'low',
      dueDate: ago3Days.toISOString().split('T')[0], // Overdue task (status = todo, past due date)
      projectId: project1.id,
      assignedToId: member.id,
      createdById: admin.id
    });

    // Project 2 Tasks
    await Task.create({
      title: 'Setup React Native boilerplate',
      description: 'Configure Vite React Native environment and state managers.',
      status: 'completed',
      priority: 'high',
      dueDate: ago3Days.toISOString().split('T')[0],
      projectId: project2.id,
      assignedToId: alice.id,
      createdById: admin.id
    });

    await Task.create({
      title: 'Integrate push notifications',
      description: 'Setup Firebase Cloud Messaging and handle notifications in background state.',
      status: 'in_progress',
      priority: 'high',
      dueDate: ago1Day.toISOString().split('T')[0], // Overdue task (status = in_progress, past due date)
      projectId: project2.id,
      assignedToId: member.id,
      createdById: admin.id
    });

    await Task.create({
      title: 'Apple Developer Account Setup',
      description: 'Register enterprise account and request push credentials.',
      status: 'todo',
      priority: 'medium',
      dueDate: in7Days.toISOString().split('T')[0],
      projectId: project2.id,
      assignedToId: alice.id,
      createdById: admin.id
    });

    console.log('Tasks created. DB Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seed();
