import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { LayoutDashboard, Table, Calendar as CalendarIcon, Plus, Filter, MoreHorizontal, ChevronLeft, ChevronRight, Lock, Globe, Users, Zap, Share2, X, Search, Activity, Sliders, CreditCard, Mail, Megaphone, FileDown } from 'lucide-react';
import { format, startOfWeek, addDays, startOfMonth, endOfMonth, endOfWeek, isSameMonth, isSameDay, addMonths, subMonths, parseISO } from 'date-fns';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import api from '../api/axios';
import CreateTaskModal from '../components/CreateTaskModal';
import TaskDetailsModal from '../components/TaskDetailsModal';
import ShareBoardModal from '../components/ShareBoardModal';
import AutomationModal from '../components/AutomationModal';
import { useLanguage } from '../context/LanguageContext';

const columnsFromBackend = {
  'To-Do': {
    name: 'To Do',
    items: []
  },
  'In Progress': {
    name: 'In Progress',
    items: []
  },
  'Review': {
    name: 'Review',
    items: []
  },
  'Done': {
    name: 'Done',
    items: []
  }
};

const ProjectBoard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [columns, setColumns] = useState(columnsFromBackend);
  const [project, setProject] = useState(null);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [view, setView] = useState('board');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedTask, setSelectedTask] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState(null);
  
  // New State for Header Features
  const [visibility, setVisibility] = useState('Workspace');
  const [isVisibilityMenuOpen, setIsVisibilityMenuOpen] = useState(false);
  const [isMembersMenuOpen, setIsMembersMenuOpen] = useState(false);
  const [boardMembers, setBoardMembers] = useState([]);
  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState(null);
  const [memberActivity, setMemberActivity] = useState([]);
  const [isAutomationMenuOpen, setIsAutomationMenuOpen] = useState(false);
  const [isAutomationModalOpen, setIsAutomationModalOpen] = useState(false);
  const [automationType, setAutomationType] = useState('rules');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');
  const [newTaskStatus, setNewTaskStatus] = useState('To-Do');

  useEffect(() => {
    const handleClickOutside = () => {
        setActiveMenuId(null);
        setIsVisibilityMenuOpen(false);
        setIsAutomationMenuOpen(false);
        setIsMembersMenuOpen(false);
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
      // Fetch potential board members (all users for now)
      const fetchUsers = async () => {
          try {
              const res = await api.get('/users');
              setBoardMembers(res.data);
          } catch (err) {
              console.error("Failed to fetch users", err);
          }
      };
      fetchUsers();
  }, []);

  const handleMemberSelect = async (member) => {
      setSelectedMember(member);
      try {
          const res = await api.get(`/activity-logs/project/${id}?userId=${member.id}`);
          setMemberActivity(res.data);
      } catch (err) {
          console.error("Failed to fetch member activity", err);
      }
  };

  const handleDuplicateTask = async (task) => {
    try {
      const response = await api.post('/tasks', {
        title: `${task.title} (Copy)`,
        description: task.description,
        priority: task.priority,
        deadline: task.deadline,
        project: { id: task.projectId }
      });
      
      handleTaskCreated(response.data);
      setActiveMenuId(null);
    } catch (error) {
      console.error("Failed to duplicate task", error);
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(18);
    doc.text(project ? project.name : 'Project Report', 14, 22);
    
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 30);

    // Prepare data for table
    const tableRows = [];
    Object.entries(columns).forEach(([columnId, column]) => {
        column.items.forEach(task => {
            tableRows.push([
                task.title,
                column.name,
                task.priority || 'Normal',
                task.deadline ? new Date(task.deadline).toLocaleDateString() : '-',
                task.users ? task.users.map(u => u.username).join(', ') : '-'
            ]);
        });
    });

    doc.autoTable({
        head: [['Task', 'Status', 'Priority', 'Due Date', 'Assignees']],
        body: tableRows,
        startY: 40,
        theme: 'grid',
        styles: { fontSize: 9 },
        headStyles: { fillColor: [0, 135, 81] } // Primary color
    });

    doc.save(`${project ? project.name : 'project'}-report.pdf`);
  };

  const fetchProjectData = async () => {
    try {
      // Fetch project details
      const projectRes = await api.get(`/projects/${id}`);
      setProject(projectRes.data);
      if (projectRes.data.visibility) {
          setVisibility(projectRes.data.visibility);
      }

      const tasksRes = await api.get('/tasks'); // Ideally filter by project ID: /tasks?projectId=${id}
      const projectTasks = tasksRes.data.filter(t => t.projectId === parseInt(id));
      
      const newColumns = { ...columnsFromBackend };
      
      // Reset columns
      Object.keys(newColumns).forEach(key => newColumns[key].items = []);

      // Distribute tasks
      projectTasks.forEach(task => {
        const status = task.status || 'To-Do';
        if (newColumns[status]) {
          newColumns[status].items.push(task);
        } else {
          // Fallback for unknown status
          newColumns['To-Do'].items.push(task);
        }
      });

      // Sort by position if available
      Object.keys(newColumns).forEach(key => {
          newColumns[key].items.sort((a, b) => a.position - b.position);
      });

      setColumns(newColumns);
    } catch (err) {
      console.error("Error fetching board data", err);
    }
  };

  useEffect(() => {
    fetchProjectData();
    const intervalId = setInterval(fetchProjectData, 5000);
    return () => clearInterval(intervalId);
  }, [id]);

  const onDragEnd = async (result) => {
    if (!result.destination) return;
    const { source, destination } = result;

    if (source.droppableId !== destination.droppableId) {
      const sourceColumn = columns[source.droppableId];
      const destColumn = columns[destination.droppableId];
      const sourceItems = [...sourceColumn.items];
      const destItems = [...destColumn.items];
      const [removed] = sourceItems.splice(source.index, 1);
      destItems.splice(destination.index, 0, removed);
      
      setColumns({
        ...columns,
        [source.droppableId]: {
          ...sourceColumn,
          items: sourceItems
        },
        [destination.droppableId]: {
          ...destColumn,
          items: destItems
        }
      });

      // API Call to update status
      try {
        await api.put(`/tasks/${removed.id}/position`, {
          status: destination.droppableId,
          position: destination.index
        });
      } catch (err) {
        console.error("Failed to update task status", err);
      }

    } else {
      const column = columns[source.droppableId];
      const copiedItems = [...column.items];
      const [removed] = copiedItems.splice(source.index, 1);
      copiedItems.splice(destination.index, 0, removed);
      
      setColumns({
        ...columns,
        [source.droppableId]: {
          ...column,
          items: copiedItems
        }
      });

      // API Call to update position
      try {
        await api.put(`/tasks/${removed.id}/position`, {
          status: source.droppableId,
          position: destination.index
        });
      } catch (err) {
        console.error("Failed to update task position", err);
      }
    }
  };

  const handleTaskCreated = (newTask) => {
      // Refresh board or add locally
      const status = newTask.status || 'To-Do';
      const newColumns = {...columns};
      if (newColumns[status]) {
          newColumns[status].items.push(newTask);
          setColumns(newColumns);
      }
  };

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setIsDetailsModalOpen(true);
  };

  const handleTaskUpdated = (updatedTask) => {
    const newColumns = { ...columns };
    // Remove from all columns
    Object.keys(newColumns).forEach(key => {
        newColumns[key].items = newColumns[key].items.filter(i => i.id !== updatedTask.id);
    });
    
    // Add to new status column
    if (newColumns[updatedTask.status]) {
        newColumns[updatedTask.status].items.push(updatedTask);
    } else {
        newColumns['To-Do'].items.push(updatedTask);
    }
    
    setColumns(newColumns);
    setSelectedTask(updatedTask);
  };

  const handleTaskDeleted = (taskId) => {
      const newColumns = { ...columns };
      Object.keys(newColumns).forEach(key => {
          newColumns[key].items = newColumns[key].items.filter(i => i.id !== taskId);
      });
      setColumns(newColumns);
      setIsDetailsModalOpen(false);
      setSelectedTask(null);
  };

  const renderBoardView = () => (
    <div className="flex-1 overflow-x-auto p-6">
      <div className="flex space-x-4 h-full items-start">
        <DragDropContext onDragEnd={onDragEnd}>
          {Object.entries(columns).map(([columnId, column], index) => {
            return (
              <div
                key={columnId}
                className="flex flex-col bg-gray-100 rounded-lg w-72 min-w-[18rem] max-h-full"
              >
                <h2 className="p-3 font-semibold text-gray-700 flex justify-between items-center text-sm">
                    {t(column.name, column.name)}
                    <span className="text-gray-500 text-xs">{column.items.length}</span>
                </h2>
                <Droppable droppableId={columnId} key={columnId}>
                  {(provided, snapshot) => (
                    <div
                      {...provided.droppableProps}
                      ref={provided.innerRef}
                      className={`p-2 flex-1 overflow-y-auto min-h-[100px] ${snapshot.isDraggingOver ? 'bg-gray-200' : ''}`}
                    >
                      {column.items.map((item, index) => {
                        return (
                          <Draggable
                            key={item.id}
                            draggableId={item.id.toString()}
                            index={index}
                          >
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleTaskClick(item);
                                }}
                                className={`bg-white p-3 mb-2 rounded shadow-sm border-l-4 hover:shadow-md transition-shadow group cursor-pointer relative ${
                                    item.priority === 'HIGH' ? 'border-red-500' : 
                                    item.priority === 'MEDIUM' ? 'border-yellow-500' : 'border-green-500'
                                }`}
                                style={{
                                  ...provided.draggableProps.style,
                                }}
                              >
                                <div className="flex justify-between items-start mb-1">
                                    <h3 className="font-medium text-gray-800 text-sm">{item.title}</h3>
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setActiveMenuId(activeMenuId === item.id ? null : item.id);
                                        }}
                                        className="text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-gray-100"
                                    >
                                        <MoreHorizontal size={14} />
                                    </button>
                                    
                                    {activeMenuId === item.id && (
                                        <div className="absolute right-2 top-8 bg-white shadow-xl rounded-md border z-50 w-32 py-1">
                                            <button 
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDuplicateTask(item);
                                                }}
                                                className="w-full text-left px-4 py-2 text-xs text-gray-700 hover:bg-gray-100 flex items-center"
                                            >
                                                Duplicate
                                            </button>
                                        </div>
                                    )}
                                </div>
                                {item.description && <p className="text-xs text-gray-500 line-clamp-2 mb-2">{item.description}</p>}
                                <div className="flex justify-between items-center mt-2">
                                    <span className="text-[10px] text-gray-400">#{item.id}</span>
                                    {item.priority && (
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                                            item.priority === 'HIGH' ? 'bg-red-50 text-red-700' : 'bg-blue-50 text-blue-700'
                                        }`}>
                                            {item.priority}
                                        </span>
                                    )}
                                </div>
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
                <button 
                    onClick={() => {
                        setNewTaskStatus(columnId);
                        setIsTaskModalOpen(true);
                    }}
                    className="m-2 p-2 text-gray-500 hover:bg-gray-200 rounded text-sm flex items-center justify-center transition-colors"
                >
                    <Plus size={16} className="mr-1" /> {t('Add a card', 'Add a card')}
                </button>
              </div>
            );
          })}
          <div className="w-72 min-w-[18rem]">
            {!isAddingList ? (
                <button
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-500 font-medium py-3 rounded-lg flex items-center justify-center transition-colors"
                onClick={() => setIsAddingList(true)}
                >
                <Plus size={16} className="mr-2" /> {t('Add another list', 'Add another list')}
                </button>
            ) : (
                <div className="bg-gray-100 p-2 rounded-lg">
                    <input
                        type="text"
                        placeholder={t('Enter list name...', 'Enter list name...')}
                        className="w-full p-2 border rounded mb-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        value={newListTitle}
                        onChange={(e) => setNewListTitle(e.target.value)}
                        autoFocus
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                if (newListTitle.trim()) {
                                    const newId = `column-${Object.keys(columns).length + 1}`;
                                    setColumns({
                                        ...columns,
                                        [newId]: { name: newListTitle, items: [] }
                                    });
                                    setNewListTitle('');
                                    setIsAddingList(false);
                                }
                            }
                        }}
                    />
                    <div className="flex items-center space-x-2">
                        <button
                            className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm font-medium hover:bg-blue-700"
                            onClick={() => {
                                if (newListTitle.trim()) {
                                    const newId = `column-${Object.keys(columns).length + 1}`;
                                    setColumns({
                                        ...columns,
                                        [newId]: { name: newListTitle, items: [] }
                                    });
                                    setNewListTitle('');
                                    setIsAddingList(false);
                                }
                            }}
                        >
                            {t('Add list', 'Add list')}
                        </button>
                        <button
                            className="text-gray-500 hover:text-gray-700"
                            onClick={() => {
                                setIsAddingList(false);
                                setNewListTitle('');
                            }}
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>
            )}
          </div>
        </DragDropContext>
      </div>
    </div>
  );

  const renderTableView = () => {
      const allTasks = Object.values(columns).flatMap(col => col.items.map(item => ({...item, status: col.name})));
      return (
        <div className="flex-1 overflow-auto p-6">
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Title', 'Title')}</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Status', 'Status')}</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Priority', 'Priority')}</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('Description', 'Description')}</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {allTasks.map(task => (
                            <tr key={task.id} onClick={() => handleTaskClick(task)} className="hover:bg-gray-50 cursor-pointer">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{task.title}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                                        {task.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                        task.priority === 'HIGH' ? 'bg-red-100 text-red-800' : 
                                        task.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                                    }`}>
                                        {task.priority}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">{task.description}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
      );
  };

  const renderCalendarView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);
    const dateFormat = "d";
    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = "";

    // Flatten tasks for easier filtering
    const allTasks = Object.values(columns).flatMap(col => col.items);
    const tasksWithDeadlines = allTasks.filter(t => t.deadline);

    while (day <= endDate) {
        for (let i = 0; i < 7; i++) {
            formattedDate = format(day, dateFormat);
            const cloneDay = day;
            const cloneDayStr = format(cloneDay, 'yyyy-MM-dd');
            
            // Filter tasks for this day
            const dayTasks = allTasks.filter(task => {
                if (!task.deadline) return false;
                try {
                    let taskDateStr = '';
                    const d = task.deadline;
                    if (typeof d === 'string') {
                        // Handle YYYY-MM-DD format directly to avoid timezone shifts
                        if (d.match(/^\d{4}-\d{2}-\d{2}$/)) {
                            taskDateStr = d;
                        } else if (d.includes('T')) {
                            // Handle ISO strings by taking the date part
                            taskDateStr = d.split('T')[0];
                        } else {
                            // Fallback for other formats
                            taskDateStr = format(new Date(d), 'yyyy-MM-dd');
                        }
                    } else if (d instanceof Date) {
                        taskDateStr = format(d, 'yyyy-MM-dd');
                    }
                    
                    return taskDateStr === cloneDayStr;
                } catch (e) {
                    return false;
                }
            });

            days.push(
                <div
                    className={`min-h-[100px] border p-2 ${
                        !isSameMonth(day, monthStart)
                            ? "bg-gray-50 text-gray-400"
                            : isSameDay(day, new Date())
                            ? "bg-blue-50"
                            : "bg-white"
                    }`}
                    key={day.toString()}
                >
                    <div className="flex justify-end text-sm font-medium mb-1">{formattedDate}</div>
                    <div className="space-y-1">
                        {dayTasks.map(task => (
                            <div 
                                key={task.id} 
                                onClick={(e) => { e.stopPropagation(); handleTaskClick(task); }}
                                className={`text-xs p-1 rounded truncate cursor-pointer hover:opacity-80 ${
                                task.priority === 'HIGH' ? 'bg-red-100 text-red-800' : 
                                task.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'
                            }`}>
                                {task.title}
                            </div>
                        ))}
                    </div>
                </div>
            );
            day = addDays(day, 1);
        }
        rows.push(
            <div className="grid grid-cols-7" key={day.toString()}>
                {days}
            </div>
        );
        days = [];
    }

    return (
        <div className="flex-1 overflow-auto p-6">
            <div className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-bold text-gray-800">{format(currentDate, "MMMM yyyy")}</h2>
                    <div className="flex space-x-2">
                        <button onClick={() => setCurrentDate(subMonths(currentDate, 1))} className="p-1 hover:bg-gray-100 rounded"><ChevronLeft size={20} /></button>
                        <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1 text-sm border rounded hover:bg-gray-50">Today</button>
                        <button onClick={() => setCurrentDate(addMonths(currentDate, 1))} className="p-1 hover:bg-gray-100 rounded"><ChevronRight size={20} /></button>
                    </div>
                </div>
                <div className="grid grid-cols-7 mb-2">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <div key={d} className="text-center font-bold text-gray-500 text-sm uppercase">{t(d, d)}</div>
                    ))}
                </div>
                <div className="border-t border-l">
                    {rows}
                </div>
            </div>
        </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="border-b px-6 py-3 bg-white">
        {/* Top Row: Title and Main Controls */}
        <div className="flex justify-between items-center mb-4">
            <div className="flex items-center space-x-4">
                <h1 className="text-xl font-bold text-gray-800">{t('Project Board', 'Project Board')}</h1>
                
                {/* Visibility Dropdown */}
                <div className="relative">
                    <button 
                        onClick={(e) => { e.stopPropagation(); setIsVisibilityMenuOpen(!isVisibilityMenuOpen); }}
                        className="flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                    >
                        {visibility === 'Private' && <Lock size={14} className="mr-2 text-red-500" />}
                        {visibility === 'Workspace' && <Users size={14} className="mr-2 text-blue-500" />}
                        {visibility === 'Public' && <Globe size={14} className="mr-2 text-green-500" />}
                        {t(visibility, visibility)}
                    </button>
                    {isVisibilityMenuOpen && (
                        <div className="absolute top-full left-0 mt-1 w-64 bg-white rounded-lg shadow-xl border z-50 p-2">
                            <h3 className="text-xs font-bold text-gray-500 uppercase mb-2 px-2">{t('Change Visibility', 'Change Visibility')}</h3>
                            {['Private', 'Workspace', 'Public'].map(opt => (
                                <button
                                    key={opt}
                                    onClick={async () => { 
                                        setVisibility(opt); 
                                        setIsVisibilityMenuOpen(false); 
                                        try {
                                            await api.put(`/projects/${id}`, { visibility: opt });
                                        } catch (err) {
                                            console.error("Failed to update visibility", err);
                                        }
                                    }}
                                    className="w-full text-left px-2 py-2 hover:bg-gray-50 rounded flex items-center"
                                >
                                    {opt === 'Private' && <Lock size={14} className="mr-2 text-red-500" />}
                                    {opt === 'Workspace' && <Users size={14} className="mr-2 text-blue-500" />}
                                    {opt === 'Public' && <Globe size={14} className="mr-2 text-green-500" />}
                                    <div>
                                        <div className="text-sm font-medium text-gray-800">{t(opt, opt)}</div>
                                        <div className="text-xs text-gray-500">
                                            {opt === 'Private' ? t('Only board members can see.', 'Only board members can see.') : 
                                             opt === 'Workspace' ? t('All workspace members can see.', 'All workspace members can see.') : 
                                             t('Anyone on the internet can see.', 'Anyone on the internet can see.')}
                                        </div>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Board Members */}
                <div className="relative">
                    <button 
                        onClick={(e) => { e.stopPropagation(); setIsMembersMenuOpen(!isMembersMenuOpen); }}
                        className="flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                    >
                        <Users size={14} className="mr-2" /> {t('Members', 'Members')}
                    </button>
                    {isMembersMenuOpen && (
                        <div 
                            onClick={(e) => e.stopPropagation()}
                            className="absolute top-full left-0 mt-1 w-80 bg-white rounded-lg shadow-xl border z-50 flex flex-col max-h-[500px]"
                        >
                            {!selectedMember ? (
                                <>
                                    <div className="p-3 border-b">
                                        <h3 className="text-sm font-bold text-gray-700 mb-2">{t('Board Members', 'Board Members')}</h3>
                                        <div className="relative">
                                            <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
                                            <input 
                                                type="text" 
                                                placeholder={t('Search members...', 'Search members...')} 
                                                className="w-full pl-9 pr-3 py-2 border rounded text-sm focus:outline-none focus:border-primary"
                                                value={memberSearchQuery}
                                                onChange={(e) => setMemberSearchQuery(e.target.value)}
                                            />
                                        </div>
                                    </div>
                                    <div className="overflow-y-auto p-2">
                                        <div className="text-xs font-bold text-gray-500 uppercase mb-2 px-2">{t('Workspace Members', 'Workspace Members')}</div>
                                        {boardMembers
                                            .filter(m => m.username.toLowerCase().includes(memberSearchQuery.toLowerCase()))
                                            .map(member => (
                                            <button
                                                key={member.id}
                                                onClick={() => handleMemberSelect(member)}
                                                className="w-full flex items-center px-2 py-2 hover:bg-gray-50 rounded"
                                            >
                                                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs mr-3">
                                                    {member.username.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-sm font-medium text-gray-700">{member.username}</span>
                                            </button>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div className="flex flex-col h-full">
                                    <div className="p-3 border-b flex items-center justify-between bg-gray-50">
                                        <button onClick={() => setSelectedMember(null)} className="text-gray-500 hover:text-gray-700">
                                            <ChevronLeft size={16} />
                                        </button>
                                        <span className="font-bold text-gray-800">{selectedMember.username}</span>
                                        <button onClick={() => setIsMembersMenuOpen(false)} className="text-gray-500 hover:text-gray-700">
                                            <X size={16} />
                                        </button>
                                    </div>
                                    <div className="flex-1 overflow-y-auto p-3">
                                        <h4 className="text-xs font-bold text-gray-500 uppercase mb-3">{t('Activity Log', 'Activity Log')}</h4>
                                        {memberActivity.length > 0 ? (
                                            <div className="space-y-3">
                                                {memberActivity.map(log => (
                                                    <div key={log.id} className="flex items-start space-x-3 text-sm">
                                                        <Activity size={14} className="mt-1 text-gray-400 flex-shrink-0" />
                                                        <div>
                                                            <p className="text-gray-700">
                                                                <span className="font-medium">{log.user?.username}</span> {log.action.toLowerCase().replace('_', ' ')} 
                                                                {log.task && <span className="font-medium text-blue-600"> {log.task.title}</span>}
                                                            </p>
                                                            <p className="text-xs text-gray-400 mt-0.5">
                                                                {format(new Date(log.createdAt), 'MMM d, h:mm a')}
                                                            </p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-sm text-gray-500 text-center py-4">{t('No recent activity found.', 'No recent activity found.')}</p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Automation */}
                <div className="relative flex items-center gap-2">
                    <button 
                        onClick={handleExportPDF}
                        className="flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                        title="Export to PDF"
                    >
                        <FileDown size={14} className="mr-2" /> Export
                    </button>
                    <button 
                        onClick={(e) => { e.stopPropagation(); setIsAutomationMenuOpen(!isAutomationMenuOpen); }}
                        className="flex items-center px-3 py-1.5 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                    >
                        <Zap size={14} className="mr-2" /> {t('Automation', 'Automation')}
                    </button>
                    {isAutomationMenuOpen && (
                        <div className="absolute top-full left-0 mt-1 w-80 bg-white rounded-lg shadow-xl border z-50 p-4" onClick={(e) => e.stopPropagation()}>
                            <div className="flex justify-between items-center mb-4 relative">
                                <h3 className="text-sm font-semibold text-gray-700 w-full text-center">{t('Automation', 'Automation')}</h3>
                                <button onClick={() => setIsAutomationMenuOpen(false)} className="absolute right-0 text-gray-400 hover:text-gray-600">
                                    <X size={16} />
                                </button>
                            </div>
                            
                            <div className="space-y-4">
                                <div 
                                    onClick={() => {
                                        setAutomationType('rules');
                                        setIsAutomationModalOpen(true);
                                        setIsAutomationMenuOpen(false);
                                    }}
                                    className="cursor-pointer hover:bg-gray-50 p-1 rounded group"
                                >
                                    <div className="flex items-center mb-1">
                                        <Sliders size={16} className="mr-3 text-gray-700" />
                                        <span className="font-medium text-sm text-gray-800">{t('Rules', 'Rules')}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 ml-7">{t('Create rules that automatically respond to actions, schedules, or a card\'s due date.', 'Create rules that automatically respond to actions, schedules, or a card\'s due date.')}</p>
                                </div>

                                <div 
                                    onClick={() => {
                                        setAutomationType('buttons');
                                        setIsAutomationModalOpen(true);
                                        setIsAutomationMenuOpen(false);
                                    }}
                                    className="cursor-pointer hover:bg-gray-50 p-1 rounded group"
                                >
                                    <div className="flex items-center mb-1">
                                        <CreditCard size={16} className="mr-3 text-gray-700" />
                                        <span className="font-medium text-sm text-gray-800">{t('Buttons', 'Buttons')}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 ml-7">{t('Create custom buttons on the back of every card or at the top of the board.', 'Create custom buttons on the back of every card or at the top of the board.')}</p>
                                </div>

                                <div 
                                    onClick={() => {
                                        setAutomationType('email');
                                        setIsAutomationModalOpen(true);
                                        setIsAutomationMenuOpen(false);
                                    }}
                                    className="cursor-pointer hover:bg-gray-50 p-1 rounded group"
                                >
                                    <div className="flex items-center mb-1">
                                        <Mail size={16} className="mr-3 text-gray-700" />
                                        <span className="font-medium text-sm text-gray-800">{t('Email Reports', 'Email Reports')}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 ml-7">{t('Set up email reports, such as a weekly summary of all cards that are due within 7 days.', 'Set up email reports, such as a weekly summary of all cards that are due within 7 days.')}</p>
                                </div>

                                <div 
                                    onClick={() => {
                                        setAutomationType('feedback');
                                        setIsAutomationModalOpen(true);
                                        setIsAutomationMenuOpen(false);
                                    }}
                                    className="cursor-pointer hover:bg-gray-50 p-1 rounded group"
                                >
                                    <div className="flex items-center mb-1">
                                        <Megaphone size={16} className="mr-3 text-gray-700" />
                                        <span className="font-medium text-sm text-gray-800">{t('Send Feedback', 'Send Feedback')}</span>
                                    </div>
                                    <p className="text-xs text-gray-500 ml-7">{t('Help us improve your automations.', 'Help us improve your automations.')}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Share */}
                <button 
                    onClick={() => setIsShareModalOpen(true)}
                    className="flex items-center px-3 py-1.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded transition-colors"
                >
                    <Share2 size={14} className="mr-2" /> {t('Share', 'Share')}
                </button>
            </div>

            <div className="flex items-center space-x-3">
                <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full">
                    <Filter size={20} />
                </button>
            </div>
        </div>

        {/* Bottom Row: View Switcher */}
        <div className="flex bg-gray-100 p-1 rounded-lg w-fit">
            <button 
                onClick={() => setView('board')}
                className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${view === 'board' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <LayoutDashboard size={16} className="mr-2" /> {t('Board', 'Board')}
            </button>
            <button 
                onClick={() => setView('table')}
                className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${view === 'table' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <Table size={16} className="mr-2" /> {t('Table', 'Table')}
            </button>
            <button 
                onClick={() => setView('calendar')}
                className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${view === 'calendar' ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
            >
                <CalendarIcon size={16} className="mr-2" /> {t('Calendar', 'Calendar')}
            </button>
        </div>
      </div>

      {/* View Content */}
      <div className="flex-1 overflow-hidden bg-gray-50">
          {view === 'board' && renderBoardView()}
          {view === 'table' && renderTableView()}
          {view === 'calendar' && renderCalendarView()}
      </div>
      
      <CreateTaskModal 
        isOpen={isTaskModalOpen} 
        onClose={() => setIsTaskModalOpen(false)} 
        projects={[{id: parseInt(id), title: 'Current Project'}]} 
        onTaskCreated={handleTaskCreated}
        initialStatus={newTaskStatus}
      />

      <TaskDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        task={selectedTask}
        onTaskUpdated={handleTaskUpdated}
        onTaskDeleted={handleTaskDeleted}
      />

      <ShareBoardModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        members={boardMembers}
        projectId={id}
      />
            {/* Automation Modal */}
            <AutomationModal 
                isOpen={isAutomationModalOpen} 
                onClose={() => setIsAutomationModalOpen(false)} 
                type={automationType}
            />
        </div>
    );
};

export default ProjectBoard;