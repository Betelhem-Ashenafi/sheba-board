import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Clock } from 'lucide-react';
import api from '../api/axios';
import CreateProjectModal from '../components/CreateProjectModal';
import CreateWorkspaceModal from '../components/CreateWorkspaceModal';
import WorkspaceList from '../components/WorkspaceList';
import { useLanguage } from '../context/LanguageContext';

const Dashboard = () => {
  const { t } = useLanguage();
  const [workspaces, setWorkspaces] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [workspacesRes, activityRes] = await Promise.all([
          api.get('/workspaces'),
          api.get('/activity-logs/recent')
        ]);
        setWorkspaces(workspacesRes.data);
        setRecentActivity(activityRes.data);
      } catch (err) {
        console.error("Error fetching data", err);
      }
    };

    fetchData();
  }, []);

  const handleProjectCreated = (newProject) => {
    // Refresh workspaces to show new project
    const fetchData = async () => {
        try {
          const workspacesRes = await api.get('/workspaces');
          setWorkspaces(workspacesRes.data);
        } catch (err) {
          console.error("Error fetching data", err);
        }
      };
      fetchData();
  };

  const handleWorkspaceCreated = (newWorkspace) => {
      setWorkspaces([...workspaces, { ...newWorkspace, projects: [] }]);
  };

  const openCreateProjectModal = (workspaceId) => {
      setSelectedWorkspaceId(workspaceId);
      setIsProjectModalOpen(true);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <div className="flex-1">
        <div className="flex justify-between items-center mb-6">
          <div>
              <h2 className="text-2xl font-bold text-gray-900">{t('Your Workspaces', 'Your Workspaces')}</h2>
              <p className="text-gray-600">{t('Manage your projects across different workspaces.', 'Manage your projects across different workspaces.')}</p>
          </div>
          <button 
            onClick={() => setIsWorkspaceModalOpen(true)}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-300"
          >
            {t('+ New Workspace', '+ New Workspace')}
          </button>
        </div>

        {workspaces.length > 0 ? (
            <WorkspaceList workspaces={workspaces} onCreateProject={openCreateProjectModal} />
        ) : (
            <div className="text-center py-12">
                <h3 className="mt-2 text-sm font-medium text-gray-900">{t('No workspaces', 'No workspaces')}</h3>
                <p className="mt-1 text-sm text-gray-500">{t('Get started by creating a new workspace.', 'Get started by creating a new workspace.')}</p>
                <div className="mt-6">
                  <button
                      onClick={() => setIsWorkspaceModalOpen(true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
                  >
                      {t('Create Workspace', 'Create Workspace')}
                  </button>
                </div>
            </div>
        )}
      </div>

      {/* Activity Sidebar */}
      <div className="w-full lg:w-80">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center mb-4">
            <Activity className="text-gray-400 mr-2" size={20} />
            <h3 className="text-lg font-bold text-gray-900">{t('Recent Activity', 'Recent Activity')}</h3>
          </div>
          <div className="space-y-4">
            {recentActivity.length > 0 ? (
              recentActivity.map((log) => (
                <div key={log.id} className="flex gap-3 text-sm">
                  <div className="mt-1">
                    <div className="w-2 h-2 rounded-full bg-gray-300"></div>
                  </div>
                  <div>
                    <p className="text-gray-800">
                      <span className="font-semibold">{log.user ? log.user.username : 'System'}</span>{' '}
                      {log.task ? (
                        <>
                          {log.action.toLowerCase()} task{' '}
                          <span className="font-medium text-primary">
                            {log.task.title}
                          </span>
                        </>
                      ) : (
                        <span>{log.details || log.action}</span>
                      )}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 flex items-center">
                      <Clock size={12} className="mr-1" />
                      {new Date(log.createdAt).toLocaleString()}
                    </p>
                    {log.task && log.task.project && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        in {log.task.project.title}
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm italic">No recent activity.</p>
            )}
          </div>
        </div>
      </div>

      <CreateProjectModal 
        isOpen={isProjectModalOpen} 
        onClose={() => setIsProjectModalOpen(false)} 
        onProjectCreated={handleProjectCreated}
        defaultWorkspaceId={selectedWorkspaceId}
        workspaces={workspaces}
      />

      <CreateWorkspaceModal
        isOpen={isWorkspaceModalOpen}
        onClose={() => setIsWorkspaceModalOpen(false)}
        onWorkspaceCreated={handleWorkspaceCreated}
      />
    </div>
  );
};

export default Dashboard;
