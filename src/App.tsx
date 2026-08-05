import React, { useState, useEffect } from 'react';
import { StudioMode, TTSResult, StoryboardProject, VideoGenerationJob } from './types';
import { Navbar } from './components/Navbar';
import { TTSStudio } from './components/TTSStudio';
import { VideoStudio } from './components/VideoStudio';
import { StoryboardStudio } from './components/StoryboardStudio';
import { HistoryDrawer } from './components/HistoryDrawer';
import { Sparkles, Cpu, Layers } from 'lucide-react';

export default function App() {
  const [currentMode, setCurrentMode] = useState<StudioMode>('tts');

  // Persistence State
  const [savedTTS, setSavedTTS] = useState<TTSResult[]>(() => {
    try {
      const stored = localStorage.getItem('scriptstream_tts');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [savedProjects, setSavedProjects] = useState<StoryboardProject[]>(() => {
    try {
      const stored = localStorage.getItem('scriptstream_projects');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [savedVideoJobs, setSavedVideoJobs] = useState<VideoGenerationJob[]>(() => {
    try {
      const stored = localStorage.getItem('scriptstream_video_jobs');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('scriptstream_tts', JSON.stringify(savedTTS));
    } catch {}
  }, [savedTTS]);

  useEffect(() => {
    try {
      localStorage.setItem('scriptstream_projects', JSON.stringify(savedProjects));
    } catch {}
  }, [savedProjects]);

  useEffect(() => {
    try {
      localStorage.setItem('scriptstream_video_jobs', JSON.stringify(savedVideoJobs));
    } catch {}
  }, [savedVideoJobs]);

  const handleSaveTTS = (result: TTSResult) => {
    setSavedTTS((prev) => [result, ...prev]);
  };

  const handleSaveProject = (proj: StoryboardProject) => {
    setSavedProjects((prev) => [proj, ...prev.filter((p) => p.id !== proj.id)]);
  };

  const handleSaveVideoJob = (job: VideoGenerationJob) => {
    setSavedVideoJobs((prev) => [job, ...prev.filter((j) => j.id !== job.id)]);
  };

  const handleDeleteTTS = (id: string) => {
    setSavedTTS((prev) => prev.filter((item) => item.id !== id));
  };

  const handleDeleteProject = (id: string) => {
    setSavedProjects((prev) => prev.filter((proj) => proj.id !== id));
  };

  const totalSavedCount = savedTTS.length + savedProjects.length + savedVideoJobs.length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500 selection:text-white">
      {/* Top Studio Navbar */}
      <Navbar
        currentMode={currentMode}
        onSelectMode={setCurrentMode}
        savedItemCount={totalSavedCount}
      />

      {/* Main Studio View Area */}
      <main className="flex-1 pb-16">
        {currentMode === 'tts' && <TTSStudio onSaveResult={handleSaveTTS} />}
        {currentMode === 'video' && <VideoStudio onSaveJob={handleSaveVideoJob} />}
        {currentMode === 'storyboard' && <StoryboardStudio onSaveProject={handleSaveProject} />}
        {currentMode === 'history' && (
          <HistoryDrawer
            ttsItems={savedTTS}
            projects={savedProjects}
            videoJobs={savedVideoJobs}
            onDeleteTTS={handleDeleteTTS}
            onDeleteProject={handleDeleteProject}
            onSelectProject={(proj) => {
              setCurrentMode('storyboard');
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span className="font-semibold text-slate-400">ScriptStream AI Studio</span>
            <span>— Neural Speech & Prompt-to-Video Engine</span>
          </div>

          <div className="flex items-center space-x-4">
            <span className="flex items-center space-x-1">
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              <span>Gemini 3.1 & Veo Models</span>
            </span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              <span>24kHz Audio WAV Export</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
