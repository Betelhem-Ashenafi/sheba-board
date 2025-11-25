import React, { useState, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, parseISO, addDays, isAfter, isBefore, startOfDay } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, CheckCircle2, Clock } from 'lucide-react';
import api from '../api/axios';
import { useLanguage } from '../context/LanguageContext';

const Planner = () => {
  const { t } = useLanguage();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    setCurrentUser(user);
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const res = await api.get('/tasks');
      setTasks(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch tasks", err);
      setLoading(false);
    }
  };

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));
  const today = () => setCurrentDate(new Date());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: startDate,
    end: endDate,
  });

  const getTasksForDay = (day) => {
    if (!currentUser) return [];
    return tasks.filter(task => {
      if (!task.deadline) return false;
      // Check if task is assigned to current user
      const isAssigned = task.users && task.users.some(u => u.id === currentUser.id);
      if (!isAssigned) return false;
      
      const taskDate = parseISO(task.deadline);
      return isSameDay(taskDate, day);
    });
  };

  const getHighPriorityTasks = () => {
    if (!currentUser) return [];
    return tasks.filter(task => {
      const isAssigned = task.users && task.users.some(u => u.id === currentUser.id);
      const isHigh = task.priority === 'High' || task.priority === 'HIGH';
      return isAssigned && isHigh && task.status !== 'Done';
    });
  };

  const getUpcomingTasks = () => {
    if (!currentUser) return [];
    const now = startOfDay(new Date());
    const nextWeek = addDays(now, 7);
    return tasks.filter(task => {
      const isAssigned = task.users && task.users.some(u => u.id === currentUser.id);
      if (!isAssigned || !task.deadline || task.status === 'Done') return false;
      const taskDate = parseISO(task.deadline);
      return isAfter(taskDate, now) && isBefore(taskDate, nextWeek);
    });
  };

  const getCompletedTasks = () => {
    if (!currentUser) return [];
    const start = startOfMonth(currentDate);
    const end = endOfMonth(currentDate);
    return tasks.filter(task => {
      const isAssigned = task.users && task.users.some(u => u.id === currentUser.id);
      if (!isAssigned || task.status !== 'Done') return false;
      // Use updatedAt if available, otherwise fallback to deadline or created
      const dateToCheck = task.updatedAt || task.deadline;
      if (!dateToCheck) return false;
      const taskDate = parseISO(dateToCheck);
      return isAfter(taskDate, start) && isBefore(taskDate, end);
    });
  };

  const highPriorityTasks = getHighPriorityTasks();
  const upcomingTasks = getUpcomingTasks();
  const completedTasks = getCompletedTasks();

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <CalendarIcon className="text-primary" />
            {t('My Planner', 'My Planner')}
          </h1>
          <p className="text-gray-500 mt-1">{t('Manage your personal schedule and deadlines.', 'Manage your personal schedule and deadlines.')}</p>
        </div>
        
        <div className="flex items-center gap-4 mt-4 md:mt-0">
          <button onClick={today} className="px-4 py-2 bg-white border rounded-md text-sm font-medium hover:bg-gray-50">
            {t('Today', 'Today')}
          </button>
          <div className="flex items-center bg-white border rounded-md">
            <button onClick={prevMonth} className="p-2 hover:bg-gray-50 border-r">
              <ChevronLeft size={20} />
            </button>
            <span className="px-4 py-2 font-medium min-w-[150px] text-center">
              {format(currentDate, 'MMMM yyyy')}
            </span>
            <button onClick={nextMonth} className="p-2 hover:bg-gray-50 border-l">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* Weekday Headers */}
          <div className="grid grid-cols-7 border-b bg-gray-50">
            {weekDays.map(day => (
              <div key={day} className="py-3 text-center text-sm font-semibold text-gray-500 uppercase tracking-wider">
                {t(day, day)}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 auto-rows-fr bg-gray-200 gap-px border-b">
            {calendarDays.map((day, dayIdx) => {
              const dayTasks = getTasksForDay(day);
              const isSelectedMonth = isSameMonth(day, monthStart);
              const isToday = isSameDay(day, new Date());

              return (
                <div 
                  key={day.toString()} 
                  className={`min-h-[120px] bg-white p-2 ${!isSelectedMonth ? 'bg-gray-50 text-gray-400' : ''}`}
                >
                  <div className="flex justify-between items-start">
                    <span 
                      className={`text-sm font-medium w-7 h-7 flex items-center justify-center rounded-full 
                        ${isToday ? 'bg-primary text-white' : 'text-gray-700'}`}
                    >
                      {format(day, 'd')}
                    </span>
                    {dayTasks.length > 0 && (
                      <span className="text-xs font-bold text-gray-400">{dayTasks.length}</span>
                    )}
                  </div>
                  
                  <div className="mt-2 space-y-1 overflow-y-auto max-h-[100px]">
                    {dayTasks.map(task => (
                      <div 
                        key={task.id} 
                        className={`text-xs p-1.5 rounded border truncate cursor-pointer hover:opacity-80
                          ${task.status === 'Done' ? 'bg-green-50 border-green-200 text-green-700 line-through' : 
                            task.priority === 'HIGH' ? 'bg-red-50 border-red-200 text-red-700' : 
                            'bg-blue-50 border-blue-200 text-blue-700'}`}
                        title={task.title}
                      >
                        {task.title}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-red-500">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-gray-800">{t('High Priority', 'High Priority')}</h3>
            <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-0.5 rounded-full">{highPriorityTasks.length}</span>
          </div>
          <p className="text-sm text-gray-600 mb-3">{t('Tasks that need immediate attention.', 'Tasks that need immediate attention.')}</p>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {highPriorityTasks.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No high priority tasks.</p>
            ) : (
              highPriorityTasks.slice(0, 5).map(task => (
                <div key={task.id} className="text-sm border-b border-gray-100 pb-1 truncate" title={task.title}>
                  • {task.title}
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-gray-800">{t('Upcoming', 'Upcoming')}</h3>
            <span className="bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">{upcomingTasks.length}</span>
          </div>
          <p className="text-sm text-gray-600 mb-3">{t('Tasks due in the next 7 days.', 'Tasks due in the next 7 days.')}</p>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {upcomingTasks.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No upcoming tasks.</p>
            ) : (
              upcomingTasks.slice(0, 5).map(task => (
                <div key={task.id} className="text-sm border-b border-gray-100 pb-1 truncate" title={task.title}>
                  • {task.title} <span className="text-xs text-gray-400">({format(parseISO(task.deadline), 'MMM d')})</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-gray-800">{t('Completed', 'Completed')}</h3>
            <span className="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full">{completedTasks.length}</span>
          </div>
          <p className="text-sm text-gray-600 mb-3">{t('Tasks finished this month.', 'Tasks finished this month.')}</p>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {completedTasks.length === 0 ? (
              <p className="text-xs text-gray-400 italic">No completed tasks this month.</p>
            ) : (
              completedTasks.slice(0, 5).map(task => (
                <div key={task.id} className="text-sm border-b border-gray-100 pb-1 truncate line-through text-gray-500" title={task.title}>
                  • {task.title}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Planner;
