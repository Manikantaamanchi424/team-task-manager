import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth, API_BASE } from '../context/AuthContext';
import { 
  Users, 
  Plus, 
  Trash2, 
  Calendar, 
  UserPlus, 
  UserMinus, 
  Edit, 
  CheckSquare, 
  Clock, 
  ArrowLeft,
  X,
  User as UserIcon,
  AlertCircle
} from 'lucide-react';

const ProjectDetails = () => {
  const { id: projectId } = useParams();
  const navigate = useNavigate();
  const { user, authFetch } = useAuth();

  const [project, setProject] = useState(null);
  const [systemUsers, setSystemUsers] = useState([]); // for adding team members
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modals state
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null); // stores task object if editing
  const [showMemberModal, setShowMemberModal] = useState(false);
  
  // New/Edit Task form state
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('medium');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [taskAssignee, setTaskAssignee] = useState('');
  const [taskModalError, setTaskModalError] = useState('');
  const [taskSubmitLoading, setTaskSubmitLoading] = useState(false);

  // Add Member form state
  const [selectedUserToAdd, setSelectedUserToAdd] = useState('');
  const [memberError, setMemberError] = useState('');

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      const res = await authFetch(`${API_BASE}/projects/${projectId}`);
      if (res.ok) {
        const data = await res.json();
        setProject(data);
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to load project details.');
      }
    } catch (err) {
      console.error(err);
      setError('Network error loading project details.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSystemUsers = async () => {
    if (user?.role !== 'admin') return;
    try {
      const res = await authFetch(`${API_BASE}/users`);
      if (res.ok) {
        const data = await res.json();
        setSystemUsers(data);
      }
    } catch (err) {
      console.error('Error fetching system users:', err);
    }
  };

  useEffect(() => {
    fetchProjectDetails();
    fetchSystemUsers();
  }, [projectId]);

  // Handle task status quick change (works for Admins always, and Members if assigned to them)
  const handleTaskStatusUpdate = async (task, newStatus) => {
    try {
      const res = await authFetch(`${API_BASE}/tasks/${task.id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: newStatus })
      });
      
      if (res.ok) {
        fetchProjectDetails(); // refresh board
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to update status.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error, failed to update task.');
    }
  };

  // Handle task deletion (Admin only)
  const handleDeleteTask = async (taskId, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    
    try {
      const res = await authFetch(`${API_BASE}/tasks/${taskId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchProjectDetails();
      } else {
        alert('Failed to delete task.');
      }
    } catch (err) {
      console.error(err);
      alert('Network error, failed to delete task.');
    }
  };

  // Open task modal for creation
  const openCreateTaskModal = () => {
    setEditingTask(null);
    setTaskTitle('');
    setTaskDesc('');
    setTaskPriority('medium');
    setTaskDueDate('');
    setTaskAssignee('');
    setTaskModalError('');
    setShowTaskModal(true);
  };

  // Open task modal for editing (Admin only)
  const openEditTaskModal = (task, e) => {
    e.stopPropagation();
    setEditingTask(task);
    setTaskTitle(task.title);
    setTaskDesc(task.description || '');
    setTaskPriority(task.priority);
    setTaskDueDate(task.dueDate || '');
    setTaskAssignee(task.assignedToId || '');
    setTaskModalError('');
    setShowTaskModal(true);
  };

  // Submit task creation or edit
  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!taskTitle) {
      setTaskModalError('Task title is required');
      return;
    }
    
    setTaskModalError('');
    setTaskSubmitLoading(true);

    try {
      let res;
      const body = {
        title: taskTitle,
        description: taskDesc,
        priority: taskPriority,
        dueDate: taskDueDate || null,
        assignedToId: taskAssignee || null
      };

      if (editingTask) {
        // Edit API
        res = await authFetch(`${API_BASE}/tasks/${editingTask.id}`, {
          method: 'PUT',
          body: JSON.stringify(body)
        });
      } else {
        // Create API
        res = await authFetch(`${API_BASE}/projects/${projectId}/tasks`, {
          method: 'POST',
          body: JSON.stringify(body)
        });
      }

      if (res.ok) {
        setShowTaskModal(false);
        fetchProjectDetails();
      } else {
        const data = await res.json();
        setTaskModalError(data.message || 'Error saving task');
      }
    } catch (err) {
      console.error(err);
      setTaskModalError('Network error, failed to save task.');
    } finally {
      setTaskSubmitLoading(false);
    }
  };

  // Add Member to Project (Admin only)
  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!selectedUserToAdd) {
      setMemberError('Please select a user');
      return;
    }
    
    setMemberError('');
    try {
      const res = await authFetch(`${API_BASE}/projects/${projectId}/members`, {
        method: 'POST',
        body: JSON.stringify({ userId: selectedUserToAdd })
      });

      if (res.ok) {
        setSelectedUserToAdd('');
        fetchProjectDetails();
      } else {
        const data = await res.json();
        setMemberError(data.message || 'Failed to add member');
      }
    } catch (err) {
      console.error(err);
      setMemberError('Error connecting to server.');
    }
  };

  // Remove Member from Project (Admin only)
  const handleRemoveMember = async (userId) => {
    if (!window.confirm('Are you sure you want to remove this member? This will also unassign their tasks.')) return;
    
    try {
      const res = await authFetch(`${API_BASE}/projects/${projectId}/members/${userId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        fetchProjectDetails();
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to remove member');
      }
    } catch (err) {
      console.error(err);
      alert('Error connecting to server.');
    }
  };

  // Delete Project (Admin only)
  const handleDeleteProject = async () => {
    if (!window.confirm('CRITICAL WARNING: This will permanently delete this project and ALL its tasks. Are you absolutely sure?')) return;
    
    try {
      const res = await authFetch(`${API_BASE}/projects/${projectId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        navigate('/projects');
      } else {
        alert('Failed to delete project.');
      }
    } catch (err) {
      console.error(err);
      alert('Error deleting project.');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>Loading Project Board...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
        <h3 style={{ color: '#ffffff', marginBottom: '0.5rem' }}>Access Denied</h3>
        <p style={{ color: '#fca5a5' }}>{error}</p>
        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
          <Link to="/projects" className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <ArrowLeft size={14} /> Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  if (!project) return null;

  // Filter tasks by columns
  const todoTasks = project.tasks?.filter(t => t.status === 'todo') || [];
  const inProgressTasks = project.tasks?.filter(t => t.status === 'in_progress') || [];
  const completedTasks = project.tasks?.filter(t => t.status === 'completed') || [];

  // Filter users that are NOT yet members of this project
  const nonMembers = systemUsers.filter(
    u => !project.members?.some(m => m.id === u.id)
  );

  return (
    <div>
      {/* Back navigation and controls */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/projects" style={{ color: 'var(--text-secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.35rem', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500' }}>
          <ArrowLeft size={16} /> Back to Projects
        </Link>
      </div>

      <div className="board-header">
        <div style={{ flex: 1, minWidth: '300px' }}>
          <h1 style={{ fontSize: '2.25rem', marginBottom: '0.5rem' }}>{project.name}</h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '800px', fontSize: '1rem', lineHeight: '1.6' }}>
            {project.description || 'No description provided.'}
          </p>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.75rem' }}>
            Owned by <strong style={{ color: 'var(--text-secondary)' }}>{project.owner?.name}</strong>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem' }}>
          {user?.role === 'admin' && (
            <>
              <button onClick={openCreateTaskModal} className="btn btn-primary">
                <Plus size={18} /> Add Task
              </button>
              <button onClick={handleDeleteProject} className="btn btn-secondary" style={{ borderColor: 'rgba(239, 68, 68, 0.3)', color: '#fca5a5' }} title="Delete Project">
                <Trash2 size={16} /> Delete Project
              </button>
            </>
          )}
        </div>
      </div>

      <div className="dashboard-grid" style={{ gridTemplateColumns: '3fr 1fr' }}>
        {/* Kanban Board columns */}
        <div>
          <div className="board-columns">
            {/* Column Todo */}
            <div className="board-column">
              <div className="board-column-header">
                <span className="board-column-title">
                  <span style={{ color: 'var(--text-muted)' }}>●</span> Todo
                </span>
                <span className="board-column-count">{todoTasks.length}</span>
              </div>
              <div className="task-list">
                {todoTasks.length === 0 ? (
                  <div style={{ textalign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem', border: '1px dashed rgba(255,255,255,0.05)', borderRadius: '0.75rem' }}>
                    No tasks in Todo
                  </div>
                ) : (
                  todoTasks.map(t => (
                    <TaskCard 
                      key={t.id} 
                      task={t} 
                      user={user} 
                      onEdit={(task, e) => openEditTaskModal(task, e)}
                      onDelete={(id, e) => handleDeleteTask(id, e)}
                      onStatusChange={(task, status) => handleTaskStatusUpdate(task, status)}
                    />
                  ))
                )}
              </div>
            </div>

            {/* Column In Progress */}
            <div className="board-column">
              <div className="board-column-header">
                <span className="board-column-title">
                  <span style={{ color: 'var(--color-indigo)' }}>●</span> In Progress
                </span>
                <span className="board-column-count">{inProgressTasks.length}</span>
              </div>
              <div className="task-list">
                {inProgressTasks.length === 0 ? (
                  <div style={{ textalign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem', border: '1px dashed rgba(255,255,255,0.05)', borderRadius: '0.75rem' }}>
                    No active tasks
                  </div>
                ) : (
                  inProgressTasks.map(t => (
                    <TaskCard 
                      key={t.id} 
                      task={t} 
                      user={user} 
                      onEdit={(task, e) => openEditTaskModal(task, e)}
                      onDelete={(id, e) => handleDeleteTask(id, e)}
                      onStatusChange={(task, status) => handleTaskStatusUpdate(task, status)}
                    />
                  ))
                )}
              </div>
            </div>

            {/* Column Completed */}
            <div className="board-column">
              <div className="board-column-header">
                <span className="board-column-title">
                  <span style={{ color: 'var(--color-success)' }}>●</span> Completed
                </span>
                <span className="board-column-count">{completedTasks.length}</span>
              </div>
              <div className="task-list">
                {completedTasks.length === 0 ? (
                  <div style={{ textalign: 'center', padding: '2rem 1rem', color: 'var(--text-muted)', fontSize: '0.85rem', border: '1px dashed rgba(255,255,255,0.05)', borderRadius: '0.75rem' }}>
                    No completed tasks
                  </div>
                ) : (
                  completedTasks.map(t => (
                    <TaskCard 
                      key={t.id} 
                      task={t} 
                      user={user} 
                      onEdit={(task, e) => openEditTaskModal(task, e)}
                      onDelete={(id, e) => handleDeleteTask(id, e)}
                      onStatusChange={(task, status) => handleTaskStatusUpdate(task, status)}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Members Panel */}
        <div className="glass-card" style={{ height: 'fit-content' }}>
          <h3 className="panel-title">
            <Users size={18} /> Team Members ({project.members?.length || 0})
          </h3>
          
          <div className="members-list">
            {project.members?.map(member => (
              <div key={member.id} className="member-row">
                <div>
                  <div className="member-row-name">
                    {member.name} {member.id === project.ownerId && <span style={{ fontSize: '0.7rem', color: 'var(--color-indigo)', verticalAlign: 'middle' }}>(Owner)</span>}
                  </div>
                  <div className="member-row-email">{member.email}</div>
                </div>
                {user?.role === 'admin' && member.id !== project.ownerId && (
                  <button 
                    onClick={() => handleRemoveMember(member.id)}
                    style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                    title="Remove member"
                  >
                    <UserMinus size={16} className="logout-icon" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {user?.role === 'admin' && (
            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
              <h4 style={{ fontSize: '0.9rem', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <UserPlus size={14} /> Add Team Member
              </h4>
              {memberError && (
                <div style={{ fontSize: '0.8rem', color: '#fca5a5', marginBottom: '0.5rem' }}>{memberError}</div>
              )}
              {nonMembers.length === 0 ? (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  All registered users are already members of this project.
                </p>
              ) : (
                <form onSubmit={handleAddMember}>
                  <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                    <select
                      className="input-field select-field"
                      style={{ fontSize: '0.85rem', padding: '0.5rem 0.75rem' }}
                      value={selectedUserToAdd}
                      onChange={(e) => setSelectedUserToAdd(e.target.value)}
                    >
                      <option value="">Select User...</option>
                      {nonMembers.map(u => (
                        <option key={u.id} value={u.id}>{u.name} ({u.role})</option>
                      ))}
                    </select>
                  </div>
                  <button type="submit" className="btn btn-secondary btn-sm" style={{ width: '100%' }}>
                    Add to Project
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Task Creation/Editing Modal (Admin only) */}
      {showTaskModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3>{editingTask ? 'Edit Task' : 'Add Project Task'}</h3>
              <button 
                type="button" 
                onClick={() => setShowTaskModal(false)}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleTaskSubmit}>
              <div className="modal-body">
                {taskModalError && (
                  <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '0.75rem 1rem', borderRadius: '0.5rem', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    {taskModalError}
                  </div>
                )}
                
                <div className="form-group">
                  <label className="form-label" htmlFor="task-title">Task Title</label>
                  <input
                    id="task-title"
                    type="text"
                    className="input-field"
                    placeholder="e.g. Design Settings Panel"
                    value={taskTitle}
                    onChange={(e) => setTaskTitle(e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label" htmlFor="task-desc">Description</label>
                  <textarea
                    id="task-desc"
                    className="input-field"
                    rows="3"
                    placeholder="Detailed task guidelines..."
                    value={taskDesc}
                    onChange={(e) => setTaskDesc(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="task-priority">Priority</label>
                    <select
                      id="task-priority"
                      className="input-field select-field"
                      value={taskPriority}
                      onChange={(e) => setTaskPriority(e.target.value)}
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="task-due">Due Date</label>
                    <input
                      id="task-due"
                      type="date"
                      className="input-field"
                      value={taskDueDate}
                      onChange={(e) => setTaskDueDate(e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="task-assignee">Assignee</label>
                  <select
                    id="task-assignee"
                    className="input-field select-field"
                    value={taskAssignee}
                    onChange={(e) => setTaskAssignee(e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {project.members?.map(m => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setShowTaskModal(false)}
                  disabled={taskSubmitLoading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={taskSubmitLoading}
                >
                  {taskSubmitLoading ? 'Saving...' : (editingTask ? 'Save Changes' : 'Create Task')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

// TaskCard component inside details (allows status toggle or edits based on authorization)
const TaskCard = ({ task, user, onEdit, onDelete, onStatusChange }) => {
  const isOverdue = task.status !== 'completed' && task.dueDate && task.dueDate < new Date().toISOString().split('T')[0];
  const isAssignedToMe = task.assignedToId === user?.id;
  const canUpdateStatus = user?.role === 'admin' || isAssignedToMe;

  return (
    <div className="task-card">
      <div className="task-card-header">
        <span className={`badge badge-priority-${task.priority}`} style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}>
          {task.priority}
        </span>
        
        {user?.role === 'admin' && (
          <div style={{ display: 'flex', gap: '0.35rem' }}>
            <button 
              onClick={(e) => onEdit(task, e)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              title="Edit Task"
            >
              <Edit size={14} className="logout-icon" />
            </button>
            <button 
              onClick={(e) => onDelete(task.id, e)}
              style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              title="Delete Task"
            >
              <Trash2 size={14} className="logout-icon" />
            </button>
          </div>
        )}
      </div>

      <div className="task-card-title">{task.title}</div>
      {task.description && (
        <div className="task-card-desc">{task.description}</div>
      )}

      {/* Task card status selector for authorized members/admins */}
      {canUpdateStatus ? (
        <div className="form-group" style={{ marginBottom: '0.75rem', marginTop: '0.5rem' }}>
          <select
            className="input-field select-field"
            style={{ 
              fontSize: '0.8rem', 
              padding: '0.25rem 0.5rem', 
              height: 'auto', 
              background: 'rgba(0,0,0,0.15)',
              borderColor: 'rgba(255,255,255,0.05)'
            }}
            value={task.status}
            onChange={(e) => onStatusChange(task, e.target.value)}
          >
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      ) : (
        <div style={{ marginTop: '0.5rem', marginBottom: '0.5rem' }}>
          <span className={`badge badge-${isOverdue ? 'overdue' : task.status}`} style={{ fontSize: '0.75rem', textTransform: 'capitalize' }}>
            {isOverdue ? 'overdue' : task.status.replace('_', ' ')}
          </span>
        </div>
      )}

      <div className="task-card-footer">
        <div className="task-card-assignee">
          <UserIcon size={12} style={{ color: 'var(--text-muted)' }} />
          <span style={{ fontSize: '0.75rem', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '100px' }}>
            {task.assignedTo?.name || 'Unassigned'}
          </span>
        </div>

        {task.dueDate && (
          <div className={`task-card-due ${isOverdue ? 'overdue' : ''}`}>
            <Calendar size={12} />
            <span>
              {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectDetails;
