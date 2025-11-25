import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Plus, Settings } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const WorkspaceList = ({ workspaces, onCreateProject }) => {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <div className="space-y-8">
      {workspaces.map(workspace => {
        // Safe sort for projects
        const projects = workspace.projects || [];
        const sortedProjects = [...projects].sort((a, b) => {
            const dateA = new Date(a.updatedAt || a.createdAt || 0);
            const dateB = new Date(b.updatedAt || b.createdAt || 0);
            return dateB - dateA;
        });

        const shouldShowMore = sortedProjects.length > 3;
        const displayedProjects = sortedProjects.slice(0, 3);
        
        return (
        <div key={workspace.id} className="space-y-4">
          <div className="flex items-center justify-between border-b pb-2">
            <div className="flex items-center">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-2 rounded mr-3">
                    <Briefcase size={20} />
                </div>
                <Link to={`/workspace/${workspace.id}`} className="text-lg font-bold text-gray-800 hover:text-blue-600 transition-colors">
                    {workspace.name}
                </Link>
            </div>
            <div className="flex space-x-2">
                <button 
                    onClick={() => navigate(`/workspace/${workspace.id}`)}
                    className="flex items-center px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded text-sm font-medium text-gray-700 transition-colors"
                >
                    <Briefcase size={16} className="mr-2" /> {t('More', 'More')}
                </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {displayedProjects.map(project => (
              <Link 
                key={project.id} 
                to={`/project/${project.id}`}
                className="block group"
              >
                <div className="bg-white h-24 rounded-lg shadow-sm border hover:shadow-md transition-all p-4 relative overflow-hidden group-hover:border-primary">
                    <div className="absolute top-0 left-0 w-1 h-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <h3 className="font-bold text-gray-800 truncate">{project.title}</h3>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">{project.description}</p>
                </div>
              </Link>
            ))}
            
            <button 
                onClick={() => onCreateProject(workspace.id)}
                className="bg-gray-100 h-24 rounded-lg border border-dashed border-gray-300 hover:bg-gray-200 hover:border-gray-400 transition-all flex flex-col items-center justify-center text-gray-500"
            >
                <Plus size={24} className="mb-1" />
                <span className="text-sm font-medium">Create new board</span>
            </button>
          </div>
        </div>
      )})}
    </div>
  );
};

export default WorkspaceList;
