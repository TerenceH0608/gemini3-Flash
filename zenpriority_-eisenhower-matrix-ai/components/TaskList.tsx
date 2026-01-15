
import React from 'react';
import { Task, Quadrant } from '../types';
import TaskItem from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
  onMove: (id: string, q: Quadrant) => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, onToggle, onDelete, onEdit, onMove }) => {
  if (tasks.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-50 space-y-2 py-8">
        <i className="fas fa-inbox text-3xl"></i>
        <p className="text-sm">暂无任务</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tasks.map(task => (
        <TaskItem 
          key={task.id} 
          task={task} 
          onToggle={onToggle} 
          onDelete={onDelete} 
          onEdit={onEdit}
          onMove={onMove}
        />
      ))}
    </div>
  );
};

export default TaskList;
