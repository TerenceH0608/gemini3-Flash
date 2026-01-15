
import React from 'react';
import { Quadrant } from './types';

export const QUADRANT_DETAILS = {
  [Quadrant.DO_FIRST]: {
    title: '重要且紧急',
    subtitle: '立刻执行 (Do First)',
    color: 'border-rose-500 bg-rose-50/30',
    icon: <i className="fas fa-fire-flame-curved text-rose-500"></i>,
    description: '具有最后期限或危机性质的任务。',
    accent: 'rose'
  },
  [Quadrant.SCHEDULE]: {
    title: '重要但不紧急',
    subtitle: '计划执行 (Schedule)',
    color: 'border-sky-500 bg-sky-50/30',
    icon: <i className="fas fa-calendar-check text-sky-500"></i>,
    description: '对长远目标有益，需设定时间执行。',
    accent: 'sky'
  },
  [Quadrant.DELEGATE]: {
    title: '不重要但紧急',
    subtitle: '委派他人 (Delegate)',
    color: 'border-amber-500 bg-amber-50/30',
    icon: <i className="fas fa-user-friends text-amber-500"></i>,
    description: '通常是他人的干扰或琐事。',
    accent: 'amber'
  },
  [Quadrant.ELIMINATE]: {
    title: '不重要且不紧急',
    subtitle: '尽量不做 (Eliminate)',
    color: 'border-slate-400 bg-slate-50/30',
    icon: <i className="fas fa-trash-can text-slate-400"></i>,
    description: '浪费时间的消遣或低价值活动。',
    accent: 'slate'
  }
};
