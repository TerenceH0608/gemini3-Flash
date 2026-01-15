
import React from 'react';
import { AICoachState } from '../types';

interface AICoachWidgetProps {
  state: AICoachState;
  onClose: () => void;
}

const AICoachWidget: React.FC<AICoachWidgetProps> = ({ state, onClose }) => {
  if (state.isThinking) {
    return (
      <div className="mb-6 bg-indigo-50 border border-indigo-100 rounded-2xl p-4 flex items-center gap-4 animate-pulse">
        <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-500">
          <i className="fas fa-robot text-xl"></i>
        </div>
        <div className="space-y-1">
          <p className="text-sm font-bold text-indigo-900">AI 正在深度思考中...</p>
          <p className="text-xs text-indigo-700">正在分析您的工作负载与优先级分配</p>
        </div>
      </div>
    );
  }

  if (state.suggestion) {
    return (
      <div className="mb-6 bg-white border-l-4 border-indigo-500 rounded-r-2xl p-5 shadow-sm relative group">
        <button 
          onClick={onClose}
          className="absolute top-2 right-2 p-1 text-gray-300 hover:text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <i className="fas fa-times"></i>
        </button>
        <div className="flex gap-4">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex shrink-0 items-center justify-center text-white shadow-lg shadow-indigo-100">
            <i className="fas fa-comment-dots"></i>
          </div>
          <div>
            <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              AI 效能建议
              <span className="text-[10px] font-normal px-2 py-0.5 bg-indigo-50 text-indigo-600 rounded-full uppercase">Pro Coach</span>
            </h4>
            <div className="mt-1 text-sm text-gray-600 leading-relaxed italic">
              "{state.suggestion}"
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="mb-6 bg-rose-50 border border-rose-100 rounded-2xl p-4 flex items-center gap-4">
        <i className="fas fa-circle-exclamation text-rose-500 text-xl"></i>
        <p className="text-sm text-rose-700">{state.error}</p>
        <button onClick={onClose} className="ml-auto text-rose-400">
          <i className="fas fa-times"></i>
        </button>
      </div>
    );
  }

  return null;
};

export default AICoachWidget;
