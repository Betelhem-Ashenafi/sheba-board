import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { CheckCircle2, Clock, AlertCircle, Kanban, Briefcase } from 'lucide-react';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q');
  const [taskResults, setTaskResults] = useState([]);
  const [projectResults, setProjectResults] = useState([]);
  const [workspaceResults, setWorkspaceResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (query) {
      fetchResults();
    }
  }, [query]);

  const fetchResults = async () => {
    setLoading(true);
    try {
      const [tasksRes, projectsRes, workspacesRes] = await Promise.all([
        api.get(`/tasks?title=${query}`),
        api.get(`/projects?title=${query}`),
        api.get(`/workspaces?name=${query}`)
      ]);
      setTaskResults(tasksRes.data);
      setProjectResults(projectsRes.data);
      setWorkspaceResults(workspacesRes.data);
    } catch (err) {
      console.error("Search failed", err);
    } finally {
      setLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return 'text-red-600 bg-red-50 border-red-200';
      case 'MEDIUM': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'LOW': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">
        Search Results for "{query}"
      </h2>

      {loading ? (
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Workspaces Section */}
          {workspaceResults.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Briefcase size={20} />
                Workspaces ({workspaceResults.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {workspaceResults.map(workspace => (
                  <div 
                    key={workspace.id}
                    onClick={() => navigate(`/workspace/${workspace.id}`)}
                    className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer border border-gray-100 flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0">
                      <Briefcase size={20} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{workspace.name}</h4>
                      <p className="text-xs text-gray-500">{workspace.description || 'No description'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Projects Section */}
          {projectResults.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <Kanban size={20} />
                Boards ({projectResults.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projectResults.map(project => (
                  <div 
                    key={project.id}
                    onClick={() => navigate(`/project/${project.id}`)}
                    className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer border border-gray-100 flex items-center gap-3"
                  >
                    <div className="w-10 h-10 rounded bg-blue-100 text-blue-600 flex items-center justify-center flex-shrink-0">
                      <Kanban size={20} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{project.title}</h4>
                      <p className="text-xs text-gray-500">{project.description || 'No description'}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tasks Section */}
          {taskResults.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <CheckCircle2 size={20} />
                Tasks ({taskResults.length})
              </h3>
              <div className="space-y-4">
                {taskResults.map((task) => (
                  <div 
                    key={task.id} 
                    onClick={() => navigate(`/project/${task.projectId}`)}
                    className="bg-white p-4 rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer border border-gray-100"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-lg text-gray-800 mb-1">{task.title}</h3>
                        <p className="text-gray-500 text-sm line-clamp-2">{task.description || 'No description'}</p>
                      </div>
                      <span className={`px-2 py-1 rounded text-xs font-bold border ${getPriorityColor(task.priority)}`}>
                        {task.priority}
                      </span>
                    </div>
                    
                    <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <CheckCircle2 size={14} />
                        <span>{task.status}</span>
                      </div>
                      {task.deadline && (
                        <div className="flex items-center gap-1">
                          <Clock size={14} />
                          <span>{new Date(task.deadline).toLocaleDateString()}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {taskResults.length === 0 && projectResults.length === 0 && workspaceResults.length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg shadow">
              <AlertCircle className="mx-auto h-12 w-12 text-gray-400 mb-3" />
              <h3 className="text-lg font-medium text-gray-900">No results found</h3>
              <p className="text-gray-500">Try adjusting your search terms.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchResults;
