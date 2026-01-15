
import React, { useState } from 'react';
import { Task, Quadrant } from '../types';
import { QUADRANT_DETAILS } from '../constants';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onMove: (id: string, q: Quadrant) => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, onToggle, onDelete, onEdit, onMove }) => {
  const [showMoveMenu, setShowMoveMenu] = useState(false);

  return (
    <div className={`group relative bg-white border border-gray-100 rounded-xl p-3 shadow-sm hover:shadow-md transition-all ${task.isCompleted ? 'opacity-60' : ''}`}>
      <div className="flex items-start gap-3">
        <button 
          onClick={() => onToggle(task.id)}
          className={`mt-1 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${
            task.isCompleted 
              ? 'bg-indigo-500 border-indigo-500 text-white' 
              : 'border-gray-300 hover:border-indigo-400'
          }`}
        >
          {task.isCompleted && <i className="fas fa-check text-[10px]"></i>}
        </button>

        <div className="flex-1 min-w-0" onClick={() => onEdit(task)}>
          <h3 className={`font-semibold text-sm truncate ${task.isCompleted ? 'line-through text-gray-400' : 'text-gray-800'}`}>
            {task.title}
          </h3>
          {task.description && (
            <p className="text-xs text-gray-500 mt-1 line-clamp-1">{task.description}</p>
          )}
          {task.dueDate && (
            <div className="flex items-center gap-1 mt-2 text-[10px] text-indigo-500 font-medium">
              <i className="far fa-clock"></i>
              {new Date(task.dueDate).toLocaleDateString()}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={(e) => { e.stopPropagation(); setShowMoveMenu(!showMoveMenu); }}
            className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg"
          >
            <i className="fas fa-arrows-alt text-xs"></i>
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
            className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
          >
            <i className="fas fa-trash-can text-xs"></i>
          </button>
        </div>
      </div>

      {showMoveMenu && (
        <div className="absolute right-0 top-10 z-40 bg-white border border-gray-100 shadow-xl rounded-xl p-2 min-w-[140px]">
          <p className="text-[10px] font-bold text-gray-400 px-2 py-1 uppercase tracking-wider">移动至</p>
          {(Object.values(Quadrant) as Quadrant[]).map(q => (
            q !== task.quadrant && (
              <button
                key={q}
                onClick={() => { onMove(task.id, q); setShowMoveMenu(false); }}
                className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50 rounded-lg flex items-center gap-2"
              >
                {QUADRANT_DETAILS[q].icon}
                <span>{QUADRANT_DETAILS[q].title}</span>
              </button>
            )
          ))}
          <button 
            onClick={() => setShowMoveMenu(false)}
            className="w-full text-center py-1 mt-1 text-[10px] text-gray-400 hover:text-gray-600 border-t"
          >
            取消
          </button>
        </div>
      )}
    </div>
  );
};

export default TaskItem;
