import React, { useState, useEffect, useRef } from 'react';
import { StoryboardProject, Scene } from '../types';
import { Play, Pause, SkipForward, SkipBack, Subtitles, Volume2, VolumeX, Maximize, RotateCcw } from 'lucide-react';

interface StudioPlayerProps {
  project: StoryboardProject;
  onClose?: () => void;
}

export const StudioPlayer: React.FC<StudioPlayerProps> = ({ project }) => {
  const [currentSceneIndex, setCurrentSceneIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showSubtitles, setShowSubtitles] = useState<boolean>(true);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const activeScene: Scene | undefined = project.scenes[currentSceneIndex];
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    setCurrentSceneIndex(0);
    setIsPlaying(false);
  }, [project.id]);

  useEffect(() => {
    if (isPlaying && activeScene?.audioUrl) {
      if (audioRef.current) {
        audioRef.current.src = activeScene.audioUrl;
        audioRef.current.play().catch(() => {});
      }
    }
  }, [currentSceneIndex, isPlaying, activeScene?.audioUrl]);

  const handleAudioEnd = () => {
    if (currentSceneIndex < project.scenes.length - 1) {
      setCurrentSceneIndex((prev) => prev + 1);
    } else {
      setIsPlaying(false);
    }
  };

  const togglePlay = () => {
    if (isPlaying) {
      if (audioRef.current) audioRef.current.pause();
      if (videoRef.current) videoRef.current.pause();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      if (audioRef.current && activeScene?.audioUrl) {
        audioRef.current.play().catch(() => {});
      }
      if (videoRef.current) {
        videoRef.current.play().catch(() => {});
      }
    }
  };

  const handleNext = () => {
    if (currentSceneIndex < project.scenes.length - 1) {
      setCurrentSceneIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    if (currentSceneIndex > 0) {
      setCurrentSceneIndex((prev) => prev - 1);
    }
  };

  const handleReplay = () => {
    setCurrentSceneIndex(0);
    setIsPlaying(true);
  };

  const aspectRatioClass =
    project.aspectRatio === '9:16'
      ? 'aspect-[9/16] max-w-xs'
      : project.aspectRatio === '1:1'
      ? 'aspect-square max-w-lg'
      : 'aspect-video max-w-3xl';

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col items-center p-4 sm:p-6 space-y-4">
      {/* Player Frame Container */}
      <div className={`relative w-full ${aspectRatioClass} bg-black rounded-xl overflow-hidden border border-slate-800 shadow-2xl group flex items-center justify-center`}>
        {/* Active Scene Media (Video or Image with Ken Burns animation) */}
        {activeScene?.videoUrl ? (
          <video
            ref={videoRef}
            src={activeScene.videoUrl}
            className="w-full h-full object-cover"
            autoPlay={isPlaying}
            loop
            muted={isMuted}
          />
        ) : activeScene?.imageUrl ? (
          <div className="relative w-full h-full overflow-hidden">
            <img
              src={activeScene.imageUrl}
              alt={`Scene ${currentSceneIndex + 1}`}
              className={`w-full h-full object-cover transition-transform duration-[8000ms] ease-out ${
                isPlaying ? 'scale-110 translate-y-2' : 'scale-100'
              }`}
              referrerPolicy="no-referrer"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center p-6 text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center">
              <Play className="w-6 h-6 text-indigo-400" />
            </div>
            <p className="text-xs font-semibold text-slate-300">Scene {currentSceneIndex + 1}</p>
            <p className="text-[11px] text-slate-500 max-w-sm line-clamp-2">{activeScene?.visualPrompt}</p>
          </div>
        )}

        {/* Audio Element for TTS Narration */}
        {activeScene?.audioUrl && (
          <audio
            ref={audioRef}
            src={activeScene.audioUrl}
            onEnded={handleAudioEnd}
            muted={isMuted}
          />
        )}

        {/* Subtitle / Caption Overlay */}
        {showSubtitles && activeScene?.narration && (
          <div className="absolute bottom-6 left-4 right-4 text-center pointer-events-none">
            <span className="bg-black/85 backdrop-blur-md text-white font-medium text-xs sm:text-sm px-4 py-2 rounded-xl border border-white/10 shadow-xl inline-block leading-relaxed max-w-xl">
              {activeScene.narration}
            </span>
          </div>
        )}

        {/* Scene Indicator Badge */}
        <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-[11px] font-mono text-slate-300">
          Scene {currentSceneIndex + 1} of {project.scenes.length}
        </div>
      </div>

      {/* Timeline Controls & Progress Bar */}
      <div className="w-full max-w-3xl space-y-3">
        {/* Timeline Scene Segmented Progress */}
        <div className="flex gap-1.5 h-1.5 w-full">
          {project.scenes.map((sc, idx) => (
            <div
              key={idx}
              onClick={() => setCurrentSceneIndex(idx)}
              className={`flex-1 rounded-full cursor-pointer transition-all ${
                idx === currentSceneIndex
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-500 h-2'
                  : idx < currentSceneIndex
                  ? 'bg-indigo-600/70'
                  : 'bg-slate-800'
              }`}
            />
          ))}
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrev}
              disabled={currentSceneIndex === 0}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-300"
              id="player-prev-btn"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              onClick={togglePlay}
              className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30"
              id="player-toggle-btn"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>

            <button
              onClick={handleNext}
              disabled={currentSceneIndex === project.scenes.length - 1}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-slate-300"
              id="player-next-btn"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              onClick={handleReplay}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200"
              title="Replay from start"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowSubtitles((prev) => !prev)}
              className={`p-2 rounded-xl border text-xs font-semibold flex items-center space-x-1 ${
                showSubtitles
                  ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-300'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
              id="toggle-subtitles-btn"
            >
              <Subtitles className="w-4 h-4" />
              <span className="hidden sm:inline">Captions</span>
            </button>

            <button
              onClick={() => setIsMuted((prev) => !prev)}
              className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
