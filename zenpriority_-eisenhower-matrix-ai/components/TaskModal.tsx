
import React, { useState, useEffect } from 'react';
import { Task, Quadrant } from '../types';
import { QUADRANT_DETAILS } from '../constants';
import { geminiService } from '../services/geminiService';

interface TaskModalProps {
  onClose: () => void;
  onSubmit: (task: Omit<Task, 'id' | 'createdAt' | 'isCompleted'>) => void;
  initialData?: Task;
}

const TaskModal: React.FC<TaskModalProps> = ({ onClose, onSubmit, initialData }) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [quadrant, setQuadrant] = useState<Quadrant>(initialData?.quadrant || Quadrant.SCHEDULE);
  const [dueDate, setDueDate] = useState(initialData?.dueDate || '');
  const [isCategorizing, setIsCategorizing] = useState(false);
  const [isBreakingDown, setIsBreakingDown] = useState(false);

  const handleAIAutoCategorize = async () => {
    if (!title) return;
    setIsCategorizing(true);
    try {
      const suggestedQ = await geminiService.categorizeTask(title, description);
      setQuadrant(suggestedQ);
    } catch (e) {
      console.error(e);
    } finally {
      setIsCategorizing(false);
    }
  };

  const handleAIBreakDown = async () => {
    if (!title) return;
    setIsBreakingDown(true);
    try {
      const steps = await geminiService.breakDownTask(title, description);
      setDescription(prev => prev + (prev ? '\n\n' : '') + 'AI 建议步骤：\n' + steps.map(s => `- ${s}`).join('\n'));
    } catch (e) {
      console.error(e);
    } finally {
      setIsBreakingDown(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ title, description, quadrant, dueDate });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-xl font-bold text-gray-800">{initialData ? '编辑任务' : '新建任务'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-2">
            <i className="fas fa-times text-xl"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-gray-700">任务标题</label>
            <div className="flex gap-2">
              <input 
                type="text" 
                required
                className="flex-1 px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="例如：准备项目演示文稿"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <button 
                type="button"
                onClick={handleAIAutoCategorize}
                disabled={!title || isCategorizing}
                className="px-4 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 disabled:opacity-50 flex items-center gap-2 transition-all"
                title="AI 自动分类"
              >
                <i className={`fas fa-wand-sparkles ${isCategorizing ? 'animate-spin' : ''}`}></i>
                <span className="text-xs font-bold">分类</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <label className="text-sm font-semibold text-gray-700">任务描述</label>
              <button 
                type="button"
                onClick={handleAIBreakDown}
                disabled={!title || isBreakingDown}
                className="text-xs text-indigo-600 hover:underline flex items-center gap-1"
              >
                <i className="fas fa-list-check"></i>
                {isBreakingDown ? '分析中...' : 'AI 拆解步骤'}
              </button>
            </div>
            <textarea 
              className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none min-h-[100px]"
              placeholder="详细描述任务内容..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">截止日期</label>
              <input 
                type="date" 
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">选择象限</label>
              <select 
                className="w-full px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                value={quadrant}
                onChange={(e) => setQuadrant(e.target.value as Quadrant)}
              >
                {(Object.values(Quadrant) as Quadrant[]).map(q => (
                  <option key={q} value={q}>{QUADRANT_DETAILS[q].title}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button 
              type="button" 
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-bold transition-colors"
            >
              取消
            </button>
            <button 
              type="submit"
              className="flex-[2] px-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold shadow-lg shadow-indigo-100 transition-all active:scale-95"
            >
              保存任务
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;
