import React, { useState } from 'react';
import { X, Plus, Trash2, Save } from 'lucide-react';

const AutomationModal = ({ isOpen, onClose, type }) => {
  if (!isOpen) return null;

  const [feedback, setFeedback] = useState('');
  const [actions, setActions] = useState([1]);

  const handleAddAction = () => {
    setActions([...actions, Date.now()]);
  };

  const handleRemoveAction = (id) => {
    setActions(actions.filter(actionId => actionId !== id));
  };

  // Mock saving
  const handleSave = () => {
      alert('Automation settings saved! (Simulation)');
      onClose();
  };

  const renderContent = () => {
    switch (type) {
      case 'rules':
        return (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Automation Rules</h3>
            <p className="text-sm text-gray-600">Automatically perform actions when triggers occur.</p>
            
            <div className="bg-gray-50 p-4 rounded border space-y-3">
                <div className="flex items-center space-x-2">
                    <span className="font-bold text-sm text-gray-700 w-12">WHEN</span>
                    <select className="border rounded p-2 text-sm flex-1 bg-white">
                        <option>Card is moved to "Done"</option>
                        <option>Card is created</option>
                        <option>Due date is approaching</option>
                    </select>
                </div>
                
                {actions.map((actionId, index) => (
                    <div key={actionId} className="flex items-center space-x-2">
                        <span className="font-bold text-sm text-gray-700 w-12">
                            {index === 0 ? 'THEN' : 'AND'}
                        </span>
                        <select className="border rounded p-2 text-sm flex-1 bg-white">
                            <option>Archive the card</option>
                            <option>Send an email to me</option>
                            <option>Mark due date as complete</option>
                        </select>
                        {actions.length > 1 && (
                            <button onClick={() => handleRemoveAction(actionId)} className="text-red-500 hover:text-red-700">
                                <Trash2 size={16} />
                            </button>
                        )}
                    </div>
                ))}

                <button onClick={handleAddAction} className="text-blue-600 text-sm font-medium hover:underline flex items-center mt-2">
                    <Plus size={14} className="mr-1"/> Add another action
                </button>
            </div>

            <button onClick={handleSave} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 font-medium">
                Create Rule
            </button>
          </div>
        );
      case 'buttons':
        return (
            <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Card Buttons</h3>
            <p className="text-sm text-gray-600">Add custom buttons to your cards for quick actions.</p>
            
            <div className="space-y-3">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Button Title</label>
                    <input type="text" className="w-full border rounded p-2" placeholder="e.g., Quick Approval" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Action</label>
                    <select className="w-full border rounded p-2 bg-white">
                        <option>Move to "Done"</option>
                        <option>Assign to me</option>
                        <option>Set due date to today</option>
                    </select>
                </div>
            </div>

            <button onClick={handleSave} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 font-medium">
                Create Button
            </button>
          </div>
        );
      case 'email':
        return (
            <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Email Reports</h3>
            <p className="text-sm text-gray-600">Stay updated with automated email summaries.</p>
            
            <div className="space-y-3">
                <label className="flex items-center space-x-3 p-3 border rounded hover:bg-gray-50 cursor-pointer">
                    <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                    <div>
                        <div className="font-medium text-gray-800">Weekly Summary</div>
                        <div className="text-xs text-gray-500">Get a summary of all due tasks every Monday morning.</div>
                    </div>
                </label>
                <label className="flex items-center space-x-3 p-3 border rounded hover:bg-gray-50 cursor-pointer">
                    <input type="checkbox" className="h-4 w-4 text-blue-600 rounded" />
                    <div>
                        <div className="font-medium text-gray-800">Daily Overdue Alert</div>
                        <div className="text-xs text-gray-500">Get notified instantly when a task becomes overdue.</div>
                    </div>
                </label>
            </div>

            <button onClick={handleSave} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 font-medium">
                Save Preferences
            </button>
          </div>
        );
      case 'feedback':
        return (
            <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">Send Feedback</h3>
            <p className="text-sm text-gray-600">Tell us how we can improve the automation features.</p>
            
            <textarea 
                className="w-full border rounded p-2 h-32 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none" 
                placeholder="I would like to be able to..."
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
            ></textarea>

            <button onClick={handleSave} className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 font-medium">
                Send Feedback
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-[60]">
      <div className="bg-white p-6 rounded-lg shadow-xl w-[500px] relative animate-fade-in-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
            <X size={20} />
        </button>
        {renderContent()}
      </div>
    </div>
  );
};

export default AutomationModal;
