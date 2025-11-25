import React, { useState, useEffect } from 'react';
import { X, Trash2, Calendar, Flag, CheckCircle2, AlignLeft, MessageSquare, Activity, Send, Users, Plus, Paperclip, Download, Sparkles } from 'lucide-react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

const TaskDetailsModal = ({ isOpen, onClose, task, onTaskUpdated, onTaskDeleted }) => {
  if (!isOpen || !task) return null;

  const { t } = useLanguage();
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [status, setStatus] = useState(task.status);
  const [priority, setPriority] = useState(task.priority);
  const [deadline, setDeadline] = useState(task.deadline ? task.deadline.split('T')[0] : '');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [comments, setComments] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [assignedUsers, setAssignedUsers] = useState([]);
  const [showUserSearch, setShowUserSearch] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [attachments, setAttachments] = useState([]);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setStatus(task.status);
      setPriority(task.priority);
      setDeadline(task.deadline ? task.deadline.split('T')[0] : '');
      setAssignedUsers(task.users || []);
      fetchComments();
      fetchActivityLogs();
      fetchAttachments();

      const intervalId = setInterval(() => {
        fetchComments();
        fetchActivityLogs();
      }, 5000);

      return () => clearInterval(intervalId);
    }
  }, [task]);

  useEffect(() => {
    if (userSearchQuery) {
      const delayDebounceFn = setTimeout(() => {
        searchUsers();
      }, 300);
      return () => clearTimeout(delayDebounceFn);
    } else {
      setSearchResults([]);
    }
  }, [userSearchQuery]);

  const searchUsers = async () => {
    try {
      // Fetch all users to allow assigning anyone
      const res = await api.get('/users');
      const allUsers = res.data || [];
      
      // Filter users based on search query
      const filtered = allUsers.filter(u => 
          u.username.toLowerCase().includes(userSearchQuery.toLowerCase()) ||
          u.email.toLowerCase().includes(userSearchQuery.toLowerCase())
      );
      
      setSearchResults(filtered);
    } catch (err) {
      console.error("Failed to search users", err);
    }
  };

  const handleAssignUser = async (user) => {
    if (assignedUsers.some(u => u.id === user.id)) {
        return;
    }
    try {
      // Update the task with the new list of assignees
      const newAssignees = [...assignedUsers, user].map(u => u.id);
      await api.put(`/tasks/${task.id}`, { assignees: newAssignees });
      
      setAssignedUsers([...assignedUsers, user]);
      setShowUserSearch(false);
      setUserSearchQuery('');
      fetchActivityLogs();
      onTaskUpdated({ ...task, users: [...assignedUsers, user] });
    } catch (err) {
      console.error("Failed to assign user", err);
    }
  };

  const handleRemoveUser = async (userId) => {
    try {
      const newAssignees = assignedUsers.filter(u => u.id !== userId).map(u => u.id);
      await api.put(`/tasks/${task.id}`, { assignees: newAssignees });
      
      setAssignedUsers(assignedUsers.filter(u => u.id !== userId));
      fetchActivityLogs();
      onTaskUpdated({ ...task, users: assignedUsers.filter(u => u.id !== userId) });
    } catch (err) {
      console.error("Failed to remove user", err);
    }
  };

  const fetchComments = async () => {
    try {
      const res = await api.get(`/comments/task/${task.id}`);
      setComments(res.data);
    } catch (err) {
      console.error("Failed to fetch comments", err);
    }
  };

  const fetchActivityLogs = async () => {
    try {
      const res = await api.get(`/activity-logs/task/${task.id}`);
      setActivityLogs(res.data);
    } catch (err) {
      console.error("Failed to fetch activity logs", err);
    }
  };

  const fetchAttachments = async () => {
    try {
      const res = await api.get(`/attachments/task/${task.id}`);
      setAttachments(res.data);
    } catch (err) {
      console.error('Failed to fetch attachments:', err);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('taskId', task.id);

    setIsUploading(true);
    try {
      const res = await api.post('/attachments/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setAttachments([...attachments, res.data]);
      fetchActivityLogs(); // Refresh logs to show upload activity
    } catch (err) {
      console.error('Failed to upload file:', err);
      alert('Failed to upload file');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    if (!window.confirm(t('Are you sure you want to delete this attachment?', 'Are you sure you want to delete this attachment?'))) return;
    
    try {
      await api.delete(`/attachments/${attachmentId}`);
      setAttachments(attachments.filter(a => a.id !== attachmentId));
      fetchActivityLogs(); // Refresh logs to show delete activity
    } catch (err) {
      console.error('Failed to delete attachment:', err);
      alert('Failed to delete attachment');
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const res = await api.post('/comments', {
        content: newComment,
        taskId: task.id,
        userId: 1 // TODO: Replace with actual user ID from auth context
      });
      setComments([...comments, res.data]);
      setNewComment('');
    } catch (err) {
      console.error("Failed to add comment", err);
    }
  };

  const handleSave = async () => {
    try {
      const payload = {
        title,
        description,
        status,
        priority,
        deadline: deadline || null
      };
      
      await api.put(`/tasks/${task.id}`, payload);
      onTaskUpdated({ ...task, ...payload });
      onClose();
    } catch (error) {
      console.error("Failed to update task", error);
      alert("Failed to save changes. Please check your connection.");
    }
  };

  const handleDelete = async () => {
    if (window.confirm(t("Are you sure you want to delete this task?", "Are you sure you want to delete this task?"))) {
      try {
        await api.delete(`/tasks/${task.id}`);
        onTaskDeleted(task.id);
        onClose();
      } catch (error) {
        console.error("Failed to delete task", error);
      }
    }
  };

  const handleAIAssist = async (type) => {
    if (!description) {
      alert(t("Please enter a description first.", "Please enter a description first."));
      return;
    }
    try {
      const res = await api.post('/tasks/ai-assist', {
        type,
        context: description
      });
      
      if (type === 'summarize') {
        setDescription(prev => prev + '\n\n**AI Summary:**\n' + res.data.result);
      } else if (type === 'translate') {
        setDescription(prev => prev + '\n\n**Amharic Translation:**\n' + res.data.result);
      }
    } catch (err) {
      console.error("AI Assist failed", err);
      alert(t("AI Assist failed. Please try again.", "AI Assist failed. Please try again."));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-start p-6 border-b bg-white z-10 shrink-0">
          <div className="flex-1 mr-4">
            {isEditingTitle ? (
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => setIsEditingTitle(false)}
                autoFocus
                className="text-xl font-bold text-gray-800 w-full border-b-2 border-primary focus:outline-none"
              />
            ) : (
              <h2 
                onClick={() => setIsEditingTitle(true)}
                className="text-xl font-bold text-gray-800 cursor-pointer hover:bg-gray-50 p-1 rounded"
              >
                {title}
              </h2>
            )}
            <p className="text-sm text-gray-500 mt-1">{t('in list', 'in list')} <span className="font-medium underline">{status}</span></p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={24} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 p-6 flex flex-col md:flex-row gap-8 overflow-y-auto">
          {/* Main Content */}
          <div className="flex-1 space-y-6">
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center text-gray-700 font-semibold">
                  <AlignLeft size={20} className="mr-2" />
                  <h3>{t('Description', 'Description')}</h3>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => handleAIAssist('summarize')}
                    className="flex items-center text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded hover:bg-purple-200 transition-colors"
                    title={t("Generate a summary using AddisAI", "Generate a summary using AddisAI")}
                  >
                    <Sparkles size={12} className="mr-1" /> {t('Summarize', 'Summarize')}
                  </button>
                  <button 
                    onClick={() => handleAIAssist('translate')}
                    className="flex items-center text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                    title={t("Translate to Amharic using AddisAI", "Translate to Amharic using AddisAI")}
                  >
                    <Sparkles size={12} className="mr-1" /> {t('Translate (Amharic)', 'Translate (Amharic)')}
                  </button>
                </div>
              </div>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t("Add a more detailed description...", "Add a more detailed description...")}
                className="w-full min-h-[150px] p-3 border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-gray-50 hover:bg-gray-100 focus:bg-white transition-colors resize-y"
              />
            </div>

            {/* Activity Section */}
            <div className="mt-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center text-gray-700 font-semibold">
                  <Activity size={20} className="mr-2" />
                  <h3>{t('Activity', 'Activity')}</h3>
                </div>
              </div>
              
              {/* Comment Input */}
              <div className="flex gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">
                  U
                </div>
                <div className="flex-1">
                  <div className="relative">
                    <textarea
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder={t("Write a comment...", "Write a comment...")}
                      className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent min-h-[80px]"
                    />
                    <button 
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      className="absolute bottom-2 right-2 p-1.5 bg-gray-100 hover:bg-gray-200 rounded text-gray-600 disabled:opacity-50"
                    >
                      <Send size={16} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Feed */}
              <div className="space-y-4">
                {[...comments.map(c => ({...c, type: 'comment'})), ...activityLogs.map(l => ({...l, type: 'log'}))]
                  .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                  .map((item) => (
                    <div key={`${item.type}-${item.id}`} className="flex gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${item.type === 'comment' ? 'bg-gray-200 text-gray-700' : 'bg-transparent'}`}>
                        {item.type === 'comment' ? 'U' : <Activity size={16} className="text-gray-400" />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-gray-800">
                            {item.type === 'comment' ? 'User' : 'System'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {new Date(item.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className={`text-sm mt-1 ${item.type === 'log' ? 'text-gray-500 italic' : 'text-gray-800'}`}>
                          {item.type === 'comment' ? item.content : (
                            <span>
                              <span className="font-medium">{item.action}</span>: {item.details}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-full md:w-64 space-y-6">
            {/* Members Section */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">{t('Members', 'Members')}</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {assignedUsers.map(user => (
                  <div key={user.id} className="relative group">
                    <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs border border-blue-200" title={user.username}>
                      {user.username.charAt(0).toUpperCase()}
                    </div>
                    <button 
                      onClick={() => handleRemoveUser(user.id)}
                      className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={10} />
                    </button>
                  </div>
                ))}
                <div className="relative">
                  <button 
                    onClick={() => setShowUserSearch(!showUserSearch)}
                    className="w-8 h-8 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                  
                  {showUserSearch && (
                    <div className="absolute top-10 left-0 w-64 bg-white rounded-lg shadow-xl border z-50 p-2">
                      <input
                        type="text"
                        placeholder={t("Search users...", "Search users...")}
                        value={userSearchQuery}
                        onChange={(e) => setUserSearchQuery(e.target.value)}
                        className="w-full p-2 border rounded mb-2 text-sm"
                        autoFocus
                      />
                      <div className="max-h-48 overflow-y-auto">
                        {searchResults.length > 0 ? (
                          searchResults.map(user => (
                            <div 
                              key={user.id}
                              onClick={() => handleAssignUser(user)}
                              className="p-2 hover:bg-gray-50 cursor-pointer rounded flex items-center gap-2"
                            >
                              <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">
                                {user.username.charAt(0).toUpperCase()}
                              </div>
                              <span className="text-sm text-gray-700">{user.username}</span>
                            </div>
                          ))
                        ) : (
                          <div className="p-2 text-sm text-gray-500 text-center">
                            {userSearchQuery ? t('No users found', 'No users found') : t('Type to search', 'Type to search')}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Attachments Section */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">{t('Attachments', 'Attachments')}</label>
              <div className="space-y-2 mb-3">
                {attachments.map(file => (
                  <div key={file.id} className="flex items-center justify-between p-2 bg-gray-50 rounded border group hover:bg-gray-100">
                    <div className="flex items-center gap-2 overflow-hidden">
                      <Paperclip size={14} className="text-gray-400 flex-shrink-0" />
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-sm text-gray-700 truncate font-medium" title={file.originalName || file.filename}>
                          {file.originalName || file.filename}
                        </span>
                        <span className="text-xs text-gray-500">
                          {new Date(file.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <a 
                        href={`${file.path}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded"
                        title="Download"
                      >
                        <Download size={14} />
                      </a>
                      <button 
                        onClick={() => handleDeleteAttachment(file.id)}
                        className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="relative">
                <input
                  type="file"
                  id="file-upload"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                />
                <label 
                  htmlFor="file-upload"
                  className={`flex items-center justify-center gap-2 w-full p-2 border border-dashed rounded text-sm text-gray-600 hover:bg-gray-50 cursor-pointer transition-colors ${isUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {isUploading ? (
                    <span>{t('Uploading...', 'Uploading...')}</span>
                  ) : (
                    <>
                      <Plus size={16} />
                      <span>{t('Add Attachment', 'Add Attachment')}</span>
                    </>
                  )}
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">{t('Status', 'Status')}</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full p-2 border rounded bg-gray-50 hover:bg-gray-100"
              >
                <option value="To-Do">{t('To Do', 'To Do')}</option>
                <option value="In Progress">{t('In Progress', 'In Progress')}</option>
                <option value="Review">{t('Review', 'Review')}</option>
                <option value="Done">{t('Done', 'Done')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">{t('Priority', 'Priority')}</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className={`w-full p-2 border rounded font-medium ${
                  priority === 'HIGH' ? 'bg-red-50 text-red-700 border-red-200' :
                  priority === 'MEDIUM' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                  'bg-green-50 text-green-700 border-green-200'
                }`}
              >
                <option value="LOW">{t('Low', 'Low')}</option>
                <option value="MEDIUM">{t('Medium', 'Medium')}</option>
                <option value="HIGH">{t('High', 'High')}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-2">{t('Due Date', 'Due Date')}</label>
              <div className="relative">
                <Calendar size={16} className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full pl-10 p-2 border rounded bg-gray-50 hover:bg-gray-100"
                />
              </div>
            </div>

            {/* Attachments Section Removed (Duplicate) */}

            {JSON.parse(localStorage.getItem('user'))?.role === 'ADMIN' && (
              <div className="pt-6 border-t">
                 <button
                  onClick={handleDelete}
                  className="w-full flex items-center justify-center px-4 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded transition-colors"
                >
                  <Trash2 size={16} className="mr-2" />
                  {t('Delete Task', 'Delete Task')}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-gray-50 flex justify-end">
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-primary text-white font-medium rounded hover:bg-green-700 transition-colors"
          >
            {t('Save Changes', 'Save Changes')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailsModal;
