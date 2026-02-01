
import React, { useState } from 'react';
import { ProcessingResult } from '../types';

interface ResultScreenProps {
  result: ProcessingResult;
  onReset: () => void;
}

const ResultScreen: React.FC<ResultScreenProps> = ({ result, onReset }) => {
  const [view, setView] = useState<'extended' | 'comparison'>('extended');

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = result.extendedUrl;
    link.download = `moment-extender-${Date.now()}.mp4`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom duration-700">
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="space-y-1">
          <h3 className="text-2xl font-bold flex items-center gap-2">
            Story Complete
            <span className="text-xs px-2 py-0.5 bg-blue-500/20 text-blue-400 rounded-full font-medium">{result.narrative.tone}</span>
          </h3>
          <p className="text-slate-500 text-sm">Processed in {result.metadata.processingTime.toFixed(1)}s</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setView('extended')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${view === 'extended' ? 'bg-slate-700 text-white' : 'bg-slate-800/50 text-slate-500 hover:text-slate-300'}`}
          >
            Full Extension
          </button>
          <button 
            onClick={() => setView('comparison')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${view === 'comparison' ? 'bg-slate-700 text-white' : 'bg-slate-800/50 text-slate-500 hover:text-slate-300'}`}
          >
            Side-by-Side
          </button>
        </div>
      </div>

      {view === 'extended' ? (
        <div className="rounded-2xl overflow-hidden bg-black aspect-video shadow-2xl ring-1 ring-white/10">
          <video src={result.extendedUrl} controls autoPlay className="w-full h-full object-contain" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500">Original Moment</span>
            <div className="rounded-xl overflow-hidden bg-black aspect-video ring-1 ring-white/10">
              <video src={result.originalUrl} controls className="w-full h-full object-contain" />
            </div>
          </div>
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-400">Extended Narrative</span>
            <div className="rounded-xl overflow-hidden bg-black aspect-video ring-1 ring-blue-500/30">
              <video src={result.extendedUrl} controls className="w-full h-full object-contain" />
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-4">
          <div className="bg-slate-800/30 border border-slate-700 rounded-2xl p-6">
            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4">Gemini's Narrative Breakdown</h4>
            <div className="space-y-6">
              <div>
                <span className="text-xs font-bold text-blue-400 block mb-1">THE SETUP (Before)</span>
                <p className="text-slate-200 leading-relaxed italic">"...{result.narrative.before}"</p>
              </div>
              <div className="pl-4 border-l-2 border-slate-700">
                <span className="text-xs font-bold text-slate-500 block mb-1">THE CLIMAX (In Clip)</span>
                <p className="text-slate-300 leading-relaxed">{result.narrative.current}</p>
              </div>
              <div>
                <span className="text-xs font-bold text-purple-400 block mb-1">THE PAYOFF (After)</span>
                <p className="text-slate-200 leading-relaxed italic">"{result.narrative.after}..."</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button 
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 py-4 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a2 2 0 002 2h12a2 2 0 002-2v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download Extension
          </button>
          <button 
            onClick={onReset}
            className="flex-1 flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 py-4 rounded-xl font-bold transition-all"
          >
            Create Another
          </button>
          <button 
            className="flex-1 flex items-center justify-center gap-2 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 py-4 rounded-xl font-bold text-slate-400 transition-all opacity-50 cursor-not-allowed"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
            </svg>
            Share (Locked)
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultScreen;
