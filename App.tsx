
import React, { useState } from 'react';
import { AppStatus, ProcessingResult, Narrative } from './types';
import UploadScreen from './components/UploadScreen';
import ProcessingScreen from './components/ProcessingScreen';
import ResultScreen from './components/ResultScreen';
import { analyzeVideoAndGenerateNarrative } from './services/geminiService';
import { extendVideo } from './services/veoService';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [result, setResult] = useState<ProcessingResult | null>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = (reader.result as string).split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
    });
  };

  const extractLastFrame = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.src = URL.createObjectURL(file);
      video.crossOrigin = 'anonymous';
      video.preload = 'auto';

      video.onloadedmetadata = () => {
        // Seek to the end of the video
        video.currentTime = video.duration - 0.1;
      };

      video.onseeked = () => {
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error("Could not create canvas context"));
          return;
        }
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        resolve(dataUrl.split(',')[1]);
        URL.revokeObjectURL(video.src);
      };

      video.onerror = () => {
        URL.revokeObjectURL(video.src);
        reject(new Error("Failed to process video frame"));
      };
    });
  };

  const handleProcessVideo = async (file: File, prompt: string | null) => {
    try {
      setStatus(AppStatus.UPLOADING);
      const startTime = Date.now();
      const originalUrl = URL.createObjectURL(file);
      const base64 = await fileToBase64(file);
      
      setStatus(AppStatus.ANALYZING);
      const narrative = await analyzeVideoAndGenerateNarrative(base64, file.type, prompt);
      
      setStatus(AppStatus.GENERATING);
      // Extract the last frame to use as a visual anchor for Veo's continuation
      const lastFrameBase64 = await extractLastFrame(file);
      
      // We extend the video based on Gemini's "after" suggestion using the extracted frame
      const extendedUrl = await extendVideo(lastFrameBase64, 'image/jpeg', narrative.after);
      
      setStatus(AppStatus.COMPOSING);
      // Brief simulated pause for final state transition
      await new Promise(r => setTimeout(r, 1500));

      setResult({
        originalUrl,
        extendedUrl,
        narrative,
        metadata: {
          originalDuration: 5, 
          extendedDuration: 12,
          processingTime: (Date.now() - startTime) / 1000
        }
      });
      setStatus(AppStatus.COMPLETE);
    } catch (err: any) {
      console.error("Pipeline Error:", err);
      let msg = err.message || "An unexpected error occurred.";
      if (typeof err === 'object' && err.error?.message) {
        msg = err.error.message;
      }
      setErrorMessage(msg);
      setStatus(AppStatus.ERROR);
    }
  };

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setResult(null);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8">
      <header className="mb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent mb-2">
          Moment Extender
        </h1>
        <p className="text-slate-400 max-w-md mx-auto">
          Upload a short clip and let AI imagine the cinematic story that surrounds it.
        </p>
      </header>

      <main className="w-full max-w-4xl bg-slate-900/50 border border-slate-800 rounded-3xl p-6 md:p-10 shadow-2xl backdrop-blur-sm min-h-[400px] flex flex-col justify-center">
        {status === AppStatus.IDLE && (
          <UploadScreen onProcess={handleProcessVideo} />
        )}

        {(status !== AppStatus.IDLE && status !== AppStatus.COMPLETE && status !== AppStatus.ERROR) && (
          <ProcessingScreen status={status} />
        )}

        {status === AppStatus.COMPLETE && result && (
          <ResultScreen result={result} onReset={handleReset} />
        )}

        {status === AppStatus.ERROR && (
          <div className="text-center py-10 animate-in fade-in zoom-in duration-300">
            <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-6 rounded-2xl mb-6 max-w-lg mx-auto">
              <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <p className="font-bold text-lg mb-2">Generation Interrupted</p>
              <p className="text-sm opacity-90 break-words">{errorMessage}</p>
            </div>
            <button
              onClick={handleReset}
              className="px-10 py-4 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-all active:scale-95"
            >
              Back to Start
            </button>
          </div>
        )}
      </main>

      <footer className="mt-8 text-slate-500 text-xs flex flex-col items-center gap-2">
        <p>Powered by Google Gemini 2.0 & Veo 3.1</p>
        <div className="flex gap-4">
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="underline hover:text-slate-300">Billing Docs</a>
        </div>
      </footer>
    </div>
  );
};

export default App;
