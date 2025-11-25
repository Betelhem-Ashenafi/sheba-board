import React from 'react';

const Notifications = () => {
  const notifications = [
    { id: 1, title: 'New Task Assigned', message: 'You have been assigned to "Design Homepage"', time: '2 hours ago', read: false },
    { id: 2, title: 'Project Update', message: 'Project "ShebaBoard" status changed to In Progress', time: '1 day ago', read: true },
    { id: 3, title: 'Mentioned', message: 'Kebede mentioned you in a comment', time: '2 days ago', read: true },
  ];

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-md">
      <div className="px-4 py-5 border-b border-gray-200 sm:px-6 flex justify-between items-center">
        <h3 className="text-lg leading-6 font-medium text-gray-900">Notifications</h3>
        <button 
            onClick={() => alert("All notifications marked as read")}
            className="text-sm text-primary hover:text-green-700 font-medium"
        >
            Mark all as read
        </button>
      </div>
      <ul className="divide-y divide-gray-200">
        {notifications.map((notification) => (
          <li key={notification.id} className={`px-4 py-4 sm:px-6 hover:bg-gray-50 ${!notification.read ? 'bg-blue-50' : ''}`}>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-primary truncate">
                {notification.title}
              </p>
              <div className="ml-2 flex-shrink-0 flex">
                <p className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                  {notification.time}
                </p>
              </div>
            </div>
            <div className="mt-2 sm:flex sm:justify-between">
              <div className="sm:flex">
                <p className="flex items-center text-sm text-gray-500">
                  {notification.message}
                </p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Notifications;
