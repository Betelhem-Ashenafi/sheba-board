import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Kanban, Plus } from 'lucide-react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/projects');
        setProjects(res.data);
      } catch (err) {
        console.error("Failed to fetch projects", err);
      }
    };
    fetchProjects();
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{t('Projects', 'Projects')}</h2>
          <p className="text-gray-600">{t('All your projects in one place.', 'All your projects in one place.')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.length > 0 ? (
          projects.map((project) => (
            <div 
              key={project.id} 
              onClick={() => navigate(`/project/${project.id}`)}
              className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer border border-gray-100 group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Kanban size={20} />
                </div>
                <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded">
                  {project.templateType || 'Kanban'}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary transition-colors">
                {project.title}
              </h3>
              <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                {project.description || t('No description provided.', 'No description provided.')}
              </p>
              <div className="flex items-center text-xs text-gray-400">
                <span>{t('Updated', 'Updated')} {new Date(project.updatedAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-12 bg-white rounded-lg shadow">
            <Kanban className="mx-auto h-12 w-12 text-gray-400 mb-3" />
            <h3 className="text-lg font-medium text-gray-900">{t('No projects yet', 'No projects yet')}</h3>
            <p className="text-gray-500">{t('Create a project from your Dashboard.', 'Create a project from your Dashboard.')}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Projects;
