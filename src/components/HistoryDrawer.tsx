import React, { useState } from 'react';
import { TTSResult, StoryboardProject, VideoGenerationJob } from '../types';
import { downloadDataUrl } from '../utils/audio';
import { Volume2, Film, Download, Trash2, Play, Music, Sparkles } from 'lucide-react';

interface HistoryDrawerProps {
  ttsItems: TTSResult[];
  projects: StoryboardProject[];
  videoJobs: VideoGenerationJob[];
  onDeleteTTS: (id: string) => void;
  onDeleteProject: (id: string) => void;
  onSelectProject: (project: StoryboardProject) => void;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  ttsItems,
  projects,
  videoJobs,
  onDeleteTTS,
  onDeleteProject,
  onSelectProject,
}) => {
  const [activeTab, setActiveTab] = useState<'tts' | 'projects' | 'videos'>('tts');
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 text-slate-100">
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Saved Studio Library</h1>
            <p className="text-xs text-slate-400">Access your saved audio speeches, AI video renders, and storyboards.</p>
          </div>

          <div className="flex bg-slate-950 p-1.5 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab('tts')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'tts' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Audio Speech ({ttsItems.length})
            </button>
            <button
              onClick={() => setActiveTab('projects')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'projects' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Storyboards ({projects.length})
            </button>
            <button
              onClick={() => setActiveTab('videos')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'videos' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Video Clips ({videoJobs.length})
            </button>
          </div>
        </div>
      </div>

      {/* TTS Audio Library List */}
      {activeTab === 'tts' && (
        <div className="space-y-4">
          {ttsItems.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-12 text-center space-y-3">
              <Volume2 className="w-10 h-10 text-slate-700 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">No Saved Audio Clips Yet</p>
              <p className="text-xs text-slate-500">
                Generate text-to-speech audio in the Text to Speech tab and click "Save to Library".
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ttsItems.map((item) => (
                <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Music className="w-4 h-4 text-indigo-400" />
                      <span className="text-xs font-bold text-white">{item.title}</span>
                    </div>
                    <span className="text-[11px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                      Voice: {item.voice}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 italic bg-slate-950 p-3 rounded-xl border border-slate-800 line-clamp-2">
                    "{item.text}"
                  </p>

                  <audio src={item.audioUrl} controls className="w-full h-8" />

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-slate-500">{item.createdAt}</span>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => downloadDataUrl(item.audioUrl, `${item.title.replace(/\s+/g, '_')}.wav`)}
                        className="bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>WAV</span>
                      </button>
                      <button
                        onClick={() => onDeleteTTS(item.id)}
                        className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-1.5 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Storyboard Projects Library */}
      {activeTab === 'projects' && (
        <div className="space-y-4">
          {projects.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-12 text-center space-y-3">
              <Film className="w-10 h-10 text-slate-700 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">No Saved Storyboards Yet</p>
              <p className="text-xs text-slate-500">
                Create a project in Storyboard Studio and click "Save Project".
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {projects.map((proj) => (
                <div key={proj.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-white">{proj.title}</h3>
                    <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-full font-semibold">
                      {proj.style}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 line-clamp-2">{proj.summary}</p>

                  <div className="text-[11px] text-slate-500 flex items-center justify-between">
                    <span>{proj.scenes.length} Scenes ({proj.totalDuration}s)</span>
                    <span>Voice: {proj.voice}</span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                    <button
                      onClick={() => onSelectProject(proj)}
                      className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-1.5 rounded-xl flex items-center space-x-1"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Open Storyboard</span>
                    </button>

                    <button
                      onClick={() => onDeleteProject(proj.id)}
                      className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-1.5 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Video Jobs Library */}
      {activeTab === 'videos' && (
        <div className="space-y-4">
          {videoJobs.length === 0 ? (
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-12 text-center space-y-3">
              <Film className="w-10 h-10 text-slate-700 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">No Rendered Videos</p>
              <p className="text-xs text-slate-500">
                Generate AI video clips in the Prompt to Video tab to view them here.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {videoJobs.map((job) => (
                <div key={job.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
                  <p className="text-xs font-medium text-slate-200 line-clamp-2">{job.prompt}</p>
                  {job.videoUrl && (
                    <video src={job.videoUrl} controls className="w-full rounded-xl bg-black max-h-48" />
                  )}
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{job.createdAt}</span>
                    {job.videoUrl && (
                      <button
                        onClick={() => downloadDataUrl(job.videoUrl!, `video_${Date.now()}.mp4`)}
                        className="bg-purple-600/20 text-purple-300 border border-purple-500/30 text-xs px-3 py-1 rounded-lg flex items-center space-x-1"
                      >
                        <Download className="w-3 h-3" />
                        <span>Download MP4</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
