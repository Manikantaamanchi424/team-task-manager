import React, { useState, useEffect } from 'react';
import { useAuth, API_BASE } from '../context/AuthContext';
import { 
  ListTodo, 
  CheckCircle, 
  AlertTriangle, 
  Calendar, 
  Sparkles,
  Play,
  RotateCcw
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { user, authFetch } = useAuth();

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await authFetch(`${API_BASE}/dashboard`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      } else {
        setError('Failed to fetch dashboard statistics.');
      }
    } catch (err) {
      console.error(err);
      setError('Network error loading dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleStatusToggle = async (taskId, currentStatus) => {
    let nextStatus = 'todo';
    if (currentStatus === 'todo') nextStatus = 'in_progress';
    else if (currentStatus === 'in_progress') nextStatus = 'completed';
    else if (currentStatus === 'completed') nextStatus = 'todo';

    try {
      const res = await authFetch(`${API_BASE}/tasks/${taskId}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        // Refresh dashboard data
        fetchDashboardData();
      } else {
        const data = await res.json();
        alert(data.message || 'Error updating status');
      }
    } catch (err) {
      console.error(err);
      alert('Failed to update task status.');
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>Loading Dashboard Analytics...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
        <h3 style={{ color: '#ffffff', marginBottom: '0.5rem' }}>Failed to Load Dashboard</h3>
        <p style={{ color: '#fca5a5' }}>{error}</p>
        <button onClick={fetchDashboardData} className="btn btn-secondary btn-sm" style={{ marginTop: '1rem' }}>Retry</button>
      </div>
    );
  }

  const { projectCount, taskStats, overdueCount, overdueTasks, myTasks, projectProgress } = stats || {
    projectCount: 0,
    taskStats: { todo: 0, in_progress: 0, completed: 0, total: 0 },
    overdueCount: 0,
    overdueTasks: [],
    myTasks: [],
    projectProgress: []
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            Welcome back, {user?.name} <Sparkles size={20} style={{ color: 'var(--color-purple)' }} />
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Here is your team's workspace activity summary.
          </p>
        </div>
      </div>

      {/* Overdue alert */}
      {overdueCount > 0 && (
        <div className="overdue-alert">
          <AlertTriangle size={24} style={{ flexShrink: 0, color: 'var(--color-danger)' }} />
          <div>
            <h4>Critical Attention Needed</h4>
            <p>You have {overdueCount} task{overdueCount > 1 ? 's' : ''} overdue. Please review and update their status.</p>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="glass-card stat-card">
          <div>
            <div className="stat-title">Projects</div>
            <div className="stat-value">{projectCount}</div>
          </div>
          <div className="stat-icon-wrapper stat-icon-indigo">
            🪐
          </div>
        </div>

        <div className="glass-card stat-card">
          <div>
            <div className="stat-title">Active Tasks</div>
            <div className="stat-value">{(taskStats.todo || 0) + (taskStats.in_progress || 0)}</div>
          </div>
          <div className="stat-icon-wrapper stat-icon-purple">
            <ListTodo size={22} />
          </div>
        </div>

        <div className="glass-card stat-card">
          <div>
            <div className="stat-title">Completed</div>
            <div className="stat-value">{taskStats.completed || 0}</div>
          </div>
          <div className="stat-icon-wrapper stat-icon-success">
            <CheckCircle size={22} />
          </div>
        </div>

        <div className="glass-card stat-card">
          <div>
            <div className="stat-title">Overdue Tasks</div>
            <div className="stat-value">{overdueCount}</div>
          </div>
          <div className="stat-icon-wrapper stat-icon-danger">
            <AlertTriangle size={22} />
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Left Side: Tasks Assigned to Me */}
        <div className="glass-card">
          <h2 className="dashboard-section-title">
            <ListTodo size={20} style={{ color: 'var(--color-indigo)' }} />
            Tasks Assigned to Me
          </h2>

          {myTasks.length === 0 ? (
            <div className="empty-state">
              <CheckCircle size={48} className="empty-state-icon" style={{ color: 'var(--color-success)' }} />
              <h3>All caught up!</h3>
              <p>You don't have any pending tasks assigned to you.</p>
            </div>
          ) : (
            <div className="task-table-container">
              <table className="task-table">
                <thead>
                  <tr>
                    <th>Task</th>
                    <th>Project</th>
                    <th>Due Date</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {myTasks.map(task => {
                    const isOverdue = task.status !== 'completed' && task.dueDate && task.dueDate < new Date().toISOString().split('T')[0];
                    return (
                      <tr key={task.id}>
                        <td>
                          <div className="task-row-title">{task.title}</div>
                          {task.description && (
                            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                              {task.description}
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="task-row-project">{task.project?.name}</div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: isOverdue ? 'var(--color-danger)' : 'var(--text-secondary)' }}>
                            <Calendar size={14} />
                            <span style={{ fontWeight: isOverdue ? '600' : 'normal' }}>
                              {task.dueDate ? new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'No due date'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span className={`badge badge-priority-${task.priority}`}>
                            {task.priority}
                          </span>
                        </td>
                        <td>
                          <span className={`badge badge-${isOverdue ? 'overdue' : task.status}`}>
                            {isOverdue ? 'overdue' : task.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td>
                          <button 
                            onClick={() => handleStatusToggle(task.id, task.status)}
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '0.25rem 0.5rem', display: 'flex', gap: '0.25rem', fontSize: '0.8rem' }}
                            title="Toggle status"
                          >
                            {task.status === 'todo' && <Play size={12} />}
                            {task.status === 'in_progress' && <CheckCircle size={12} />}
                            {task.status === 'completed' && <RotateCcw size={12} />}
                            {task.status === 'todo' && 'Start'}
                            {task.status === 'in_progress' && 'Complete'}
                            {task.status === 'completed' && 'Reopen'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Side: Project Progress Breakdown */}
        <div className="glass-card">
          <h2 className="dashboard-section-title">
            🪐 Project Track
          </h2>

          {projectProgress.length === 0 ? (
            <div className="empty-state" style={{ padding: '2rem 1rem' }}>
              <h3>No projects found</h3>
              <p>Create a project to start tracking your team progress.</p>
            </div>
          ) : (
            <div className="progress-list">
              {projectProgress.map(proj => (
                <div key={proj.id} className="progress-item">
                  <div className="progress-item-header">
                    <span className="project-progress-name">{proj.name}</span>
                    <span className="project-progress-val">
                      {proj.percentage}% ({proj.completedTasks}/{proj.totalTasks})
                    </span>
                  </div>
                  <div className="progress-track">
                    <div 
                      className="progress-bar" 
                      style={{ 
                        width: `${proj.percentage}%`,
                        background: proj.percentage === 100 
                          ? 'var(--grad-success)' 
                          : 'var(--grad-primary)'
                      }} 
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
