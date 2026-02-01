
import React from 'react';
import { AppStatus } from '../types';
import { STATUS_MESSAGES } from '../constants';

interface ProcessingScreenProps {
  status: AppStatus;
}

const ProcessingScreen: React.FC<ProcessingScreenProps> = ({ status }) => {
  const steps = [
    { key: AppStatus.UPLOADING, label: "Uploading" },
    { key: AppStatus.ANALYZING, label: "Analyzing" },
    { key: AppStatus.GENERATING, label: "Generating" },
    { key: AppStatus.COMPOSING, label: "Finalizing" }
  ];

  const currentIdx = steps.findIndex(s => s.key === status);

  return (
    <div className="py-12 flex flex-col items-center justify-center space-y-10 animate-in fade-in duration-500">
      <div className="relative">
        <div className="w-24 h-24 border-4 border-slate-800 border-t-blue-500 rounded-full animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 bg-blue-500/20 rounded-full animate-pulse"></div>
        </div>
      </div>

      <div className="text-center space-y-4">
        <h3 className="text-2xl font-bold">{STATUS_MESSAGES[status]}</h3>
        <p className="text-slate-500 max-w-xs mx-auto">This usually takes about 60-90 seconds while our creative models are at work.</p>
      </div>

      <div className="w-full max-w-xs flex justify-between relative px-2">
        <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-800 -translate-y-1/2 rounded-full z-0"></div>
        <div 
          className="absolute top-1/2 left-0 h-1 bg-blue-500 -translate-y-1/2 rounded-full z-0 transition-all duration-1000"
          style={{ width: `${(currentIdx / (steps.length - 1)) * 100}%` }}
        ></div>
        
        {steps.map((step, idx) => {
          const isActive = idx <= currentIdx;
          return (
            <div key={step.key} className="flex flex-col items-center space-y-2 relative z-10">
              <div className={`w-4 h-4 rounded-full transition-colors duration-500 ${isActive ? 'bg-blue-500 ring-4 ring-blue-500/20' : 'bg-slate-700'}`}></div>
              <span className={`text-[10px] font-bold uppercase tracking-wider ${isActive ? 'text-blue-400' : 'text-slate-600'}`}>{step.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProcessingScreen;
