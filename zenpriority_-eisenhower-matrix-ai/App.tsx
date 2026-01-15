
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Task, Quadrant, AICoachState } from './types';
import { QUADRANT_DETAILS } from './constants';
import { geminiService } from './services/geminiService';
import TaskList from './components/TaskList';
import TaskModal from './components/TaskModal';
import AICoachWidget from './components/AICoachWidget';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('zen_tasks');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [coachState, setCoachState] = useState<AICoachState>({ isThinking: false });
  const [searchQuery, setSearchQuery] = useState('');

  // Persist tasks
  useEffect(() => {
    localStorage.setItem('zen_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (newTask: Omit<Task, 'id' | 'createdAt' | 'isCompleted'>) => {
    const task: Task = {
      ...newTask,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
      isCompleted: false,
    };
    setTasks(prev => [task, ...prev]);
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTask = (id: string) => {
    if (window.confirm('确定要删除这个任务吗？')) {
      setTasks(prev => prev.filter(t => t.id !== id));
    }
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, isCompleted: !t.isCompleted } : t));
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [tasks, searchQuery]);

  const handleSmartSort = async () => {
    setCoachState({ isThinking: true });
    try {
      const advice = await geminiService.getCoachAdvice(tasks);
      setCoachState({ isThinking: false, suggestion: advice });
    } catch (e) {
      setCoachState({ isThinking: false, error: '获取AI建议失败' });
    }
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const closeAndResetModal = () => {
    setIsModalOpen(false);
    setEditingTask(undefined);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="glass sticky top-0 z-30 border-b border-gray-200 px-6 py-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <i className="fas fa-layer-group text-xl"></i>
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
            ZenPriority
          </h1>
        </div>

        <div className="flex-1 max-w-md relative">
          <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
          <input 
            type="text" 
            placeholder="搜索任务..." 
            className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-full border-transparent focus:bg-white focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={handleSmartSort}
            className="p-2.5 rounded-full hover:bg-indigo-50 text-indigo-600 transition-colors"
            title="AI 辅导"
          >
            <i className={`fas fa-wand-magic-sparkles ${coachState.isThinking ? 'animate-pulse' : ''}`}></i>
          </button>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-full font-medium flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-indigo-100"
          >
            <i className="fas fa-plus"></i>
            <span>新建任务</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-auto">
        <AICoachWidget state={coachState} onClose={() => setCoachState({ ...coachState, suggestion: undefined })} />

        <div className="quadrant-grid grid gap-6">
          {(Object.values(Quadrant) as Quadrant[]).map(q => (
            <div 
              key={q} 
              className={`flex flex-col rounded-2xl border-2 transition-all ${QUADRANT_DETAILS[q].color}`}
            >
              <div className="p-4 flex items-center justify-between border-b border-white/50">
                <div className="flex items-center gap-3">
                  <span className="p-2 bg-white rounded-lg shadow-sm">
                    {QUADRANT_DETAILS[q].icon}
                  </span>
                  <div>
                    <h2 className="font-bold text-gray-800">{QUADRANT_DETAILS[q].title}</h2>
                    <p className="text-xs text-gray-500">{QUADRANT_DETAILS[q].subtitle}</p>
                  </div>
                </div>
                <div className="text-xs font-semibold px-2 py-1 bg-white/60 rounded-full text-gray-600">
                  {filteredTasks.filter(t => t.quadrant === q).length} 任务
                </div>
              </div>

              <div className="flex-1 p-4 overflow-y-auto min-h-[150px]">
                <TaskList 
                  tasks={filteredTasks.filter(t => t.quadrant === q)} 
                  onToggle={toggleTask}
                  onDelete={deleteTask}
                  onEdit={openEditModal}
                  onMove={(id, newQ) => updateTask(id, { quadrant: newQ })}
                />
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Modals */}
      {isModalOpen && (
        <TaskModal 
          onClose={closeAndResetModal} 
          onSubmit={(data) => {
            if (editingTask) {
              updateTask(editingTask.id, data);
            } else {
              addTask(data);
            }
            closeAndResetModal();
          }}
          initialData={editingTask}
        />
      )}
    </div>
  );
};

export default App;
