import React, { useState } from 'react';
import api from '../api/axios';

const CreateProjectModal = ({ isOpen, onClose, onProjectCreated, defaultWorkspaceId, workspaces = [] }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [templateType, setTemplateType] = useState('SCHOOL');
  const [workspaceId, setWorkspaceId] = useState(defaultWorkspaceId || (workspaces.length > 0 ? workspaces[0].id : ''));

  React.useEffect(() => {
      if (defaultWorkspaceId) {
          setWorkspaceId(defaultWorkspaceId);
      } else if (workspaces.length > 0) {
          setWorkspaceId(workspaces[0].id);
      }
  }, [defaultWorkspaceId, workspaces]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/projects', {
        title,
        description,
        templateType,
        workspaceId: workspaceId
      });
      onProjectCreated(response.data);
      onClose();
      setTitle('');
      setDescription('');
    } catch (error) {
      console.error("Failed to create project", error);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
      <div className="bg-white p-5 rounded-lg shadow-xl w-96">
        <h2 className="text-xl font-bold mb-4 text-primary">New Project</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">Workspace</label>
            <select
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={workspaceId}
              onChange={(e) => setWorkspaceId(e.target.value)}
              disabled={!!defaultWorkspaceId}
            >
              {workspaces.map(ws => (
                  <option key={ws.id} value={ws.id}>{ws.name}</option>
              ))}
            </select>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">Title</label>
            <input
              type="text"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">Description</label>
            <textarea
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">Template (Sector)</label>
            <select
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={templateType}
              onChange={(e) => setTemplateType(e.target.value)}
            >
              <option value="BLANK">Blank Board</option>
              <option value="SCHOOL">School (Curriculum, Exams)</option>
              <option value="HOSPITAL">Hospital (Patient Flow, Shifts)</option>
              <option value="NGO">NGO (Field Work, Grants)</option>
              <option value="CONSTRUCTION">Construction (Site, Materials)</option>
              <option value="BUSINESS">Business (Sales, Marketing)</option>
            </select>
            <p className="text-xs text-gray-500 mt-1">Pre-loads lists and tags for your sector.</p>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded mr-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-primary hover:bg-green-700 text-white font-bold py-2 px-4 rounded"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProjectModal;
