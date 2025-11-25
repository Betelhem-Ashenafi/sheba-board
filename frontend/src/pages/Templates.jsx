import React from 'react';

const Templates = () => {
  const templates = [
    { title: 'Software Development', description: 'Agile sprint board with Backlog, In Progress, Review, Done.', icon: '💻' },
    { title: 'Construction Project', description: 'Phases for Planning, Foundation, Structure, Finishing.', icon: '🏗️' },
    { title: 'Marketing Campaign', description: 'Idea, Content Creation, Review, Publishing, Analytics.', icon: '📢' },
    { title: 'Event Planning', description: 'Logistics, Vendors, Guest List, Day-of Coordination.', icon: '🎉' },
  ];

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Project Templates</h2>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((template, index) => (
          <div key={index} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow cursor-pointer border border-transparent hover:border-primary">
            <div className="px-4 py-5 sm:p-6">
              <div className="text-4xl mb-4">{template.icon}</div>
              <h3 className="text-lg font-medium text-gray-900">{template.title}</h3>
              <p className="mt-1 text-sm text-gray-500">{template.description}</p>
              <button 
                onClick={() => alert(`Selected template: ${template.title}. Redirecting to project creation...`)}
                className="mt-4 w-full bg-gray-50 text-primary border border-gray-200 rounded py-2 hover:bg-primary hover:text-white transition-colors"
              >
                Use Template
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Templates;
