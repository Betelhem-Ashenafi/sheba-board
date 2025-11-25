import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Briefcase, Settings, Plus, Kanban, Users, UserPlus } from 'lucide-react';
import api from '../api/axios';
import CreateProjectModal from '../components/CreateProjectModal';

const WorkspaceView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('boards');

  const fetchWorkspace = async () => {
    try {
      const res = await api.get(`/workspaces/${id}`);
      setWorkspace(res.data);
    } catch (err) {
      console.error("Failed to fetch workspace", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspace();
  }, [id]);

  const handleProjectCreated = () => {
    fetchWorkspace();
    setIsProjectModalOpen(false);
  };

  if (loading) return <div className="p-8 text-center">Loading workspace...</div>;
  if (!workspace) return <div className="p-8 text-center">Workspace not found</div>;

  const renderBoards = () => (
    <div>
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-800 flex items-center">
                <Kanban size={20} className="mr-2 text-gray-500" />
                Boards
            </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {workspace.projects && workspace.projects.map(project => (
              <Link 
                key={project.id} 
                to={`/project/${project.id}`}
                className="block group"
              >
                <div className="bg-white h-40 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all p-5 relative overflow-hidden group-hover:border-blue-500 flex flex-col justify-between">
                    <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div>
                        <h3 className="font-bold text-gray-800 truncate text-lg mb-2">{project.title}</h3>
                        <p className="text-sm text-gray-500 line-clamp-3">{project.description}</p>
                    </div>
                    <div className="flex items-center text-xs text-gray-400 mt-4">
                        <span className="bg-gray-100 px-2 py-1 rounded text-gray-600 font-medium">
                            {project.templateType || 'Kanban'}
                        </span>
                    </div>
                </div>
              </Link>
            ))}
            
            <button 
                onClick={() => setIsProjectModalOpen(true)}
                className="bg-gray-50 h-40 rounded-xl border-2 border-dashed border-gray-300 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-all flex flex-col items-center justify-center text-gray-500 group"
            >
                <div className="bg-white p-3 rounded-full shadow-sm mb-3 group-hover:scale-110 transition-transform">
                    <Plus size={24} />
                </div>
                <span className="text-sm font-medium">Create new board</span>
            </button>
        </div>
    </div>
  );

  const renderMembers = () => (
    <div className="max-w-4xl">
        <div className="flex items-center justify-between mb-6">
            <div>
                <h2 className="text-xl font-bold text-gray-800">Workspace Members</h2>
                <p className="text-sm text-gray-500 mt-1">Manage who has access to this workspace.</p>
            </div>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center text-sm font-medium">
                <UserPlus size={16} className="mr-2" /> Invite Workspace Members
            </button>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden border border-gray-200">
            <div className="p-6 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Workspace Members (1)</h3>
            </div>
            <ul className="divide-y divide-gray-200">
                <li className="p-6 flex items-center justify-between hover:bg-gray-50">
                    <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-lg">
                            A
                        </div>
                        <div className="ml-4">
                            <p className="text-sm font-medium text-gray-900">Admin User</p>
                            <p className="text-sm text-gray-500">admin@example.com</p>
                        </div>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            Workspace Admin
                        </span>
                        <button className="text-gray-400 hover:text-gray-600">
                            <Settings size={16} />
                        </button>
                    </div>
                </li>
                {/* Placeholder for more members */}
            </ul>
        </div>
    </div>
  );

  const renderSettings = () => (
    <div className="max-w-2xl">
        <h2 className="text-xl font-bold text-gray-800 mb-6">Workspace Settings</h2>
        
        <div className="bg-white rounded-lg shadow border border-gray-200 p-6 mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Workspace Details</h3>
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input 
                        type="text" 
                        defaultValue={workspace.name}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea 
                        defaultValue={workspace.description}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Website (Optional)</label>
                    <input 
                        type="text" 
                        placeholder="https://"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>
                <div className="pt-4">
                    <button className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 text-sm font-medium">
                        Save Changes
                    </button>
                </div>
            </div>
        </div>

        <div className="bg-white rounded-lg shadow border border-red-200 p-6">
            <h3 className="text-lg font-medium text-red-600 mb-2">Delete Workspace</h3>
            <p className="text-sm text-gray-500 mb-4">
                Permanently delete this workspace and all of its boards. This action cannot be undone.
            </p>
            <button className="bg-red-50 text-red-600 border border-red-200 px-4 py-2 rounded-md hover:bg-red-100 text-sm font-medium">
                Delete this workspace?
            </button>
        </div>
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-8 border-b pb-6">
        <div className="flex items-center">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 rounded-xl shadow-lg mr-5">
                <Briefcase size={32} />
            </div>
            <div>
                <h1 className="text-3xl font-bold text-gray-900">{workspace.name}</h1>
                <p className="text-gray-500 mt-1">{workspace.description || "Manage your projects and team"}</p>
            </div>
        </div>
        <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 flex items-center text-sm font-medium">
            <UserPlus size={16} className="mr-2" /> Invite Workspace Members
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Navigation */}
        <div className="w-full md:w-64 flex-shrink-0">
            <nav className="space-y-1">
                <button
                    onClick={() => setActiveTab('boards')}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        activeTab === 'boards' 
                        ? 'bg-blue-50 text-blue-700' 
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                >
                    <Kanban size={18} className="mr-3" />
                    Boards
                </button>
                <button
                    onClick={() => setActiveTab('members')}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        activeTab === 'members' 
                        ? 'bg-blue-50 text-blue-700' 
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                >
                    <Users size={18} className="mr-3" />
                    Members
                </button>
                <button
                    onClick={() => setActiveTab('settings')}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        activeTab === 'settings' 
                        ? 'bg-blue-50 text-blue-700' 
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                >
                    <Settings size={18} className="mr-3" />
                    Settings
                </button>
            </nav>
        </div>

        {/* Main Content Area */}
        <div className="flex-1">
            {activeTab === 'boards' && renderBoards()}
            {activeTab === 'members' && renderMembers()}
            {activeTab === 'settings' && renderSettings()}
        </div>
      </div>

      <CreateProjectModal 
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        workspaceId={workspace.id}
        onProjectCreated={handleProjectCreated}
      />
    </div>
  );
};

export default WorkspaceView;
