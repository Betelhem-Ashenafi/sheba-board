import React from 'react';

const Analytics = () => {
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Analytics & Reports</h2>
        <button 
            onClick={() => alert("Exporting report...")}
            className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-50"
        >
            Export Report
        </button>
      </div>
      
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-gray-500 truncate">Total Projects</dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900">12</dd>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-gray-500 truncate">Tasks Completed</dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900">84</dd>
          </div>
        </div>
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <dt className="text-sm font-medium text-gray-500 truncate">Team Velocity</dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900">24 pts/sprint</dd>
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">Task Completion Over Time</h3>
        <div className="h-64 bg-gray-100 flex items-center justify-center text-gray-500">
            [Chart Placeholder: Line Graph showing tasks completed per week]
        </div>
      </div>
    </div>
  );
};

export default Analytics;
