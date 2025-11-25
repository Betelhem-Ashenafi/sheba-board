import React, { useState } from 'react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

const CreateTaskModal = ({ isOpen, onClose, projects, onTaskCreated, initialStatus }) => {
  const { t } = useLanguage();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('MEDIUM');
  const [deadline, setDeadline] = useState('');
  const [projectId, setProjectId] = useState(projects.length > 0 ? projects[0].id : '');

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const taskData = {
        title,
        description,
        priority,
        project: { id: projectId },
        status: initialStatus || 'To-Do'
      };
      
      if (deadline) {
        taskData.deadline = deadline;
      }

      const response = await api.post('/tasks', taskData);
      onTaskCreated(response.data);
      onClose();
      setTitle('');
      setDescription('');
    } catch (error) {
      console.error("Failed to create task", error);
      alert(t("Failed to create task. Please try again.", "Failed to create task. Please try again."));
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center">
      <div className="bg-white p-5 rounded-lg shadow-xl w-96">
        <h2 className="text-xl font-bold mb-4 text-primary">{t('New Task', 'New Task')}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">{t('Title', 'Title')}</label>
            <input
              type="text"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">{t('Description', 'Description')}</label>
            <textarea
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">{t('Project', 'Project')}</label>
            <select
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">{t('Deadline', 'Deadline')}</label>
            <input
              type="date"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">{t('Priority', 'Priority')}</label>
            <select
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            >
              <option value="LOW">{t('Low', 'Low')}</option>
              <option value="MEDIUM">{t('Medium', 'Medium')}</option>
              <option value="HIGH">{t('High', 'High')}</option>
            </select>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded mr-2"
            >
              {t('Cancel', 'Cancel')}
            </button>
            <button
              type="submit"
              className="bg-primary hover:bg-green-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline"
            >
              {t('Create', 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTaskModal;
