import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Building2, ClipboardList, Bell, BarChart3, FileText, CreditCard, ScrollText, Settings, LogOut, Search, User, ChevronDown, Kanban, MoreVertical, Globe, Calendar } from 'lucide-react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

const Layout = ({ children, setIsAuthenticated }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { language, toggleLanguage, t } = useLanguage();
  const [isBoardSwitcherOpen, setIsBoardSwitcherOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [recentProjects, setRecentProjects] = useState([]);
  
  const notifications = [
    { id: 1, title: 'New Task Assigned', message: 'You have been assigned to "Design Homepage"', time: '2 hours ago', read: false },
    { id: 2, title: 'Project Update', message: 'Project "ShebaBoard" status changed to In Progress', time: '1 day ago', read: true },
    { id: 3, title: 'Mentioned', message: 'Kebede mentioned you in a comment', time: '2 days ago', read: true },
  ];

  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')) || { username: 'User', email: '' });

  useEffect(() => {
      const fetchProjects = async () => {
          try {
              // Ideally fetch recent projects or all projects
              const res = await api.get('/projects');
              setRecentProjects(res.data.slice(0, 5)); // Limit to 5
          } catch (err) {
              console.error("Failed to fetch projects for switcher", err);
          }
      };
      if (isBoardSwitcherOpen) {
          fetchProjects();
      }
  }, [isBoardSwitcherOpen]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    navigate('/login');
  };

  const menuItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { path: '/planner', label: 'My Planner', icon: <Calendar size={20} /> },
    { path: '/templates', label: 'Templates', icon: <ClipboardList size={20} /> },
    { path: '/notifications', label: 'Notifications', icon: <Bell size={20} /> },
    { path: '/analytics', label: 'Analytics', icon: <BarChart3 size={20} /> },
    { path: '/documents', label: 'Documents', icon: <FileText size={20} /> },
    { path: '/billing', label: 'Billing', icon: <CreditCard size={20} /> },
    { path: '/audit-log', label: 'Audit Log', icon: <ScrollText size={20} /> },
    { path: '/profile', label: 'Settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg flex flex-col z-20">
        <div className="p-6 border-b">
          <h1 className="text-2xl font-bold text-primary">{t('ShebaBoard', 'ShebaBoard')}</h1>
          <p className="text-xs text-gray-500">{t('Project Management', 'Project Management')}</p>
        </div>
        
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1">
            {menuItems.map((item) => (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center px-6 py-3 text-gray-700 hover:bg-green-50 hover:text-primary transition-colors ${
                    location.pathname === item.path ? 'bg-green-50 text-primary border-r-4 border-primary' : ''
                  }`}
                >
                  <span className="mr-3">{item.icon}</span>
                  <span className="font-medium">{t(item.label, item.label)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t">
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-2 text-red-600 hover:bg-red-50 rounded-md transition-colors"
          >
            <span className="mr-3">🚪</span>
            {t('Logout', 'Logout')}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col relative">
        {/* Top Header */}
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-8 z-30 relative">
          <div className="flex items-center space-x-4">
             <h2 className="text-xl font-semibold text-gray-800 mr-4">
                {t(menuItems.find(i => i.path === location.pathname)?.label || 'ShebaBoard', menuItems.find(i => i.path === location.pathname)?.label || 'ShebaBoard')}
             </h2>
          </div>

          <div className="flex items-center space-x-6">
            {/* Language Toggle */}
            <button 
              onClick={toggleLanguage}
              className="flex items-center text-gray-600 hover:text-primary transition-colors"
              title="Switch Language"
            >
              <Globe size={20} className="mr-1" />
              <span className="font-medium">{language === 'en' ? 'EN' : 'አማ'}</span>
            </button>

            {/* Search */}
            <div className="relative">
                <input 
                    id="global-search"
                    type="text" 
                    placeholder="Search..." 
                    className="pl-10 pr-4 py-2 border rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary w-64"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        navigate(`/search?q=${encodeURIComponent(e.target.value)}`);
                      }
                    }}
                />
                <button 
                    onClick={() => {
                        const val = document.getElementById('global-search').value;
                        if(val) navigate(`/search?q=${encodeURIComponent(val)}`);
                    }}
                    className="absolute left-3 top-2.5 text-gray-400 hover:text-gray-600"
                >
                    <Search size={16} />
                </button>
            </div>
            
            {/* Notification Bell */}
            <div className="relative">
              <button 
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  className="relative p-2 text-gray-400 hover:text-gray-600 focus:outline-none"
              >
                  <Bell size={20} />
                  <span className="absolute top-1 right-1 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
              </button>

              {isNotificationsOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsNotificationsOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                    <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="text-sm font-semibold text-gray-900">Notifications</h3>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                        {notifications.length > 0 ? (
                            <ul className="divide-y divide-gray-100">
                                {notifications.map((notification) => (
                                    <li key={notification.id} className={`px-4 py-3 hover:bg-gray-50 ${!notification.read ? 'bg-blue-50' : ''}`}>
                                        <div className="flex justify-between items-start">
                                            <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                                            <span className="text-xs text-gray-500 whitespace-nowrap ml-2">{notification.time}</span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">{notification.message}</p>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="p-8 text-center">
                                <div className="mx-auto h-16 w-16 bg-gray-100 rounded-full flex items-center justify-center mb-3">
                                    <Bell size={32} className="text-gray-400" />
                                </div>
                                <p className="text-sm text-gray-500">No unread notifications</p>
                            </div>
                        )}
                    </div>
                    <div className="border-t border-gray-100 px-4 py-2 bg-gray-50">
                        <button 
                            onClick={() => {
                                setIsNotificationsOpen(false);
                                navigate('/notifications');
                            }}
                            className="text-xs text-primary hover:text-green-700 font-medium block text-center w-full"
                        >
                            View all notifications
                        </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button 
                onClick={() => {
                    console.log("Toggling profile menu");
                    setIsProfileMenuOpen(!isProfileMenuOpen);
                }}
                className="h-8 w-8 bg-primary rounded-full text-white flex items-center justify-center font-bold cursor-pointer hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary"
              >
                {user.username ? user.username.charAt(0).toUpperCase() : 'U'}
              </button>

              {isProfileMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setIsProfileMenuOpen(false)}></div>
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                    <div className="px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-900">{user.username}</p>
                        <p className="text-xs text-gray-500 truncate">{user.email}</p>
                    </div>
                    <Link 
                      to="/profile" 
                      className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                      onClick={() => setIsProfileMenuOpen(false)}
                    >
                      <User size={16} className="mr-2" />
                      Your Profile
                    </Link>
                    <Link 
                      to="/profile" 
                      className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                      onClick={() => setIsProfileMenuOpen(false)}
                    >
                      <Settings size={16} className="mr-2" />
                      Settings
                    </Link>
                    <div className="border-t border-gray-100 my-1"></div>
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
                    >
                      <LogOut size={16} className="mr-2" />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100 p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
