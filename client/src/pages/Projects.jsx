import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, API_BASE } from '../context/AuthContext';
import { Plus, Users, PlusCircle, LayoutGrid, X } from 'lucide-react';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [modalError, setModalError] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);

  const { user, authFetch } = useAuth();
  const navigate = useNavigate();

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const res = await authFetch(`${API_BASE}/projects`);
      if (res.ok) {
        const data = await res.json();
        setProjects(data);
      } else {
        setError('Failed to fetch projects list.');
      }
    } catch (err) {
      console.error(err);
      setError('Network error loading projects.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!name) {
      setModalError('Project name is required');
      return;
    }
    setModalError('');
    setSubmitLoading(true);

    try {
      const res = await authFetch(`${API_BASE}/projects`, {
        method: 'POST',
        body: JSON.stringify({ name, description })
      });

      if (res.ok) {
        setName('');
        setDescription('');
        setShowModal(false);
        fetchProjects(); // reload list
      } else {
        const data = await res.json();
        setModalError(data.message || 'Error creating project');
      }
    } catch (err) {
      console.error(err);
      setModalError('Network error, failed to create project.');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ fontSize: '1.25rem', color: 'var(--text-secondary)' }}>Loading Projects...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Manage your collaborative project files and assign tasks.
          </p>
        </div>
        
        {user?.role === 'admin' && (
          <button 
            className="btn btn-primary"
            onClick={() => setShowModal(true)}
          >
            <Plus size={18} /> New Project
          </button>
        )}
      </div>

      {error && (
        <div style={{ background: 'rgba(239, 68, 68, 0.1)', padding: '1.5rem', borderRadius: '1rem', border: '1px solid rgba(239, 68, 68, 0.2)', marginBottom: '2rem' }}>
          <p style={{ color: '#fca5a5' }}>{error}</p>
        </div>
      )}

      {projects.length === 0 ? (
        <div className="glass-card empty-state">
          <LayoutGrid size={48} className="empty-state-icon" />
          <h3>No Projects Active</h3>
          <p>
            {user?.role === 'admin' 
              ? 'Get started by creating your first collaborative project workspace!' 
              : 'You have not been assigned to any project workspaces yet. Please contact an admin.'}
          </p>
          {user?.role === 'admin' && (
            <button 
              className="btn btn-primary" 
              style={{ marginTop: '1.5rem' }}
              onClick={() => setShowModal(true)}
            >
              Create Project
            </button>
          )}
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((proj) => {
            // Count total and completed tasks
            // Note: API returns populated project models.
            // Wait, we need project-specific task counts, let's verify if getProjects api includes tasks.
            // Let's check in projectController:
            // getProjects returns list with owners and members, but we can do a quick task calculation or just show details.
            // If the projects returned from API don't have tasks directly, we'll fetch them on details, 
            // but we can render member list size directly since members are included!
            const memberCount = proj.members?.length || 0;
            const ownerName = proj.owner?.name || 'Unknown';
            const isOwner = user?.id === proj.ownerId;

            return (
              <div 
                key={proj.id} 
                className="glass-card project-card"
                style={{ cursor: 'pointer' }}
                onClick={() => navigate(`/projects/${proj.id}`)}
              >
                <div className="project-card-header">
                  <div>
                    <h3 className="project-card-title">{proj.name}</h3>
                    <div className="project-card-owner">
                      Managed by {isOwner ? 'You' : ownerName}
                    </div>
                  </div>
                  <span className="badge badge-todo" style={{ textTransform: 'capitalize' }}>
                    Active
                  </span>
                </div>
                
                <p className="project-card-desc">
                  {proj.description || 'No description provided for this project.'}
                </p>
                
                <div className="project-card-footer">
                  <div className="project-members-count">
                    <Users size={16} />
                    <span>{memberCount} member{memberCount !== 1 ? 's' : ''}</span>
                  </div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-indigo)', fontWeight: '600' }}>
                    View Board &rarr;
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* New Project Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-container">
            <div className="modal-header">
              <h3>Create New Project</h3>
              <button 
                type="button" 
                onClick={() => { setShowModal(false); setModalError(''); }}
                style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleCreateProject}>
              <div className="modal-body">
                {modalError && (
                  <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '0.75rem 1rem', borderRadius: '0.5rem', fontSize: '0.85rem', marginBottom: '1rem' }}>
                    {modalError}
                  </div>
                )}
                
                <div className="form-group">
                  <label className="form-label" htmlFor="proj-name">Project Name</label>
                  <input
                    id="proj-name"
                    type="text"
                    className="input-field"
                    placeholder="e.g. Website Overhaul"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label" htmlFor="proj-desc">Description</label>
                  <textarea
                    id="proj-desc"
                    className="input-field"
                    rows="4"
                    placeholder="Provide a brief summary of the goals and deliverables..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>
              
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => { setShowModal(false); setModalError(''); }}
                  disabled={submitLoading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={submitLoading}
                >
                  {submitLoading ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
