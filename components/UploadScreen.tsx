
import React, { useState, useRef } from 'react';
import { CONFIG } from '../constants';

interface UploadScreenProps {
  onProcess: (file: File, prompt: string | null) => void;
}

const UploadScreen: React.FC<UploadScreenProps> = ({ onProcess }) => {
  const [file, setFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File) => {
    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > CONFIG.MAX_VIDEO_SIZE_MB) {
      setError(`File is too large (${sizeMB.toFixed(1)}MB). Max 50MB.`);
      return false;
    }
    // Simple extension check
    const allowed = ['video/mp4', 'video/quicktime', 'video/webm'];
    if (!allowed.includes(file.type)) {
      setError('Please upload an MP4, MOV, or WEBM video.');
      return false;
    }
    return true;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile && validateFile(selectedFile)) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setError(null);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && validateFile(droppedFile)) {
      setFile(droppedFile);
      setPreviewUrl(URL.createObjectURL(droppedFile));
      setError(null);
    }
  };

  const handleSubmit = () => {
    if (file) {
      onProcess(file, prompt.trim() || null);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {!file ? (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-700 hover:border-blue-500/50 hover:bg-slate-800/30 transition-all rounded-3xl p-12 text-center cursor-pointer group"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="video/*"
            className="hidden"
          />
          <div className="w-16 h-16 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
            <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>
          <p className="text-xl font-semibold mb-2">Drop your video here</p>
          <p className="text-slate-500 text-sm">3-15 seconds • Max 50MB • MP4/MOV/WEBM</p>
          {error && <p className="text-red-400 mt-4 text-sm font-medium">{error}</p>}
        </div>
      ) : (
        <div className="space-y-6">
          <div className="relative rounded-2xl overflow-hidden bg-black aspect-video group">
            <video src={previewUrl!} controls className="w-full h-full object-contain" />
            <button
              onClick={() => { setFile(null); setPreviewUrl(null); }}
              className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-red-500 transition-colors rounded-full"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-300">Optional: Guiding Narrative</label>
            <textarea
              placeholder="E.g., Make it a funny twist, add a dramatic cliffhanger, or describe the vibe..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-slate-800/50 border border-slate-700 rounded-xl p-4 text-slate-100 placeholder:text-slate-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none h-24"
            />
          </div>

          <button
            onClick={handleSubmit}
            className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 rounded-xl font-bold text-lg shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all"
          >
            Extend This Moment
          </button>
        </div>
      )}
    </div>
  );
};

export default UploadScreen;
