import React, { useState } from 'react';
import { StoryboardProject, Scene } from '../types';
import { VIDEO_STYLE_PRESETS, VOICE_OPTIONS, PROMPT_TEMPLATES } from '../data/presets';
import { StudioPlayer } from './StudioPlayer';
import { Film, Sparkles, RefreshCw, Wand2, Play, Image as ImageIcon, Volume2, Video, Check, Bookmark, Layers, ArrowRight } from 'lucide-react';

interface StoryboardStudioProps {
  onSaveProject: (project: StoryboardProject) => void;
}

export const StoryboardStudio: React.FC<StoryboardStudioProps> = ({ onSaveProject }) => {
  const [topic, setTopic] = useState<string>('A documentary on ancient deep sea civilizations glowing under bio-luminescent reefs');
  const [selectedStyle, setSelectedStyle] = useState<string>('Cinematic');
  const [selectedVoice, setSelectedVoice] = useState<string>('Kore');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [targetDuration, setTargetDuration] = useState<number>(15);

  const [isGeneratingScript, setIsGeneratingScript] = useState<boolean>(false);
  const [project, setProject] = useState<StoryboardProject | null>(null);
  const [isBatchGeneratingMedia, setIsBatchGeneratingMedia] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // 1. Generate Script Storyboard Breakdown
  const handleGenerateScript = async () => {
    if (!topic.trim()) return;
    setIsGeneratingScript(true);
    setErrorMessage(null);
    setIsSaved(false);

    try {
      const res = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          style: selectedStyle,
          targetDuration,
          voice: selectedVoice,
          aspectRatio,
        }),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to generate script');
      }

      const newProj: StoryboardProject = {
        id: 'proj_' + Date.now(),
        title: data.title || topic.slice(0, 30),
        summary: data.summary || topic,
        style: selectedStyle,
        aspectRatio,
        voice: selectedVoice,
        scenes: (data.scenes || []).map((sc: any, idx: number) => ({
          sceneNumber: sc.sceneNumber || idx + 1,
          duration: sc.duration || 5,
          narration: sc.narration || '',
          visualPrompt: sc.visualPrompt || '',
          cameraMotion: sc.cameraMotion || 'Cinematic pan',
          voiceEmotion: sc.voiceEmotion || '',
        })),
        totalDuration: data.estimatedDuration || targetDuration,
        createdAt: new Date().toLocaleDateString(),
      };

      setProject(newProj);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Error creating storyboard');
    } finally {
      setIsGeneratingScript(false);
    }
  };

  // 2. Generate Keyframe Image for a specific scene
  const handleGenerateSceneImage = async (sceneIdx: number) => {
    if (!project) return;
    const targetScene = project.scenes[sceneIdx];
    if (!targetScene) return;

    setProject((prev) => {
      if (!prev) return null;
      const updatedScenes = [...prev.scenes];
      updatedScenes[sceneIdx] = { ...updatedScenes[sceneIdx], isGeneratingImage: true };
      return { ...prev, scenes: updatedScenes };
    });

    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `${project.style} style: ${targetScene.visualPrompt}`,
          aspectRatio: project.aspectRatio,
        }),
      });

      const data = await res.json();
      if (data.imageUrl) {
        setProject((prev) => {
          if (!prev) return null;
          const updatedScenes = [...prev.scenes];
          updatedScenes[sceneIdx] = {
            ...updatedScenes[sceneIdx],
            imageUrl: data.imageUrl,
            isGeneratingImage: false,
          };
          return { ...prev, scenes: updatedScenes };
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProject((prev) => {
        if (!prev) return null;
        const updatedScenes = [...prev.scenes];
        updatedScenes[sceneIdx] = { ...updatedScenes[sceneIdx], isGeneratingImage: false };
        return { ...prev, scenes: updatedScenes };
      });
    }
  };

  // 3. Generate TTS Audio for a specific scene
  const handleGenerateSceneTTS = async (sceneIdx: number) => {
    if (!project) return;
    const targetScene = project.scenes[sceneIdx];
    if (!targetScene || !targetScene.narration) return;

    setProject((prev) => {
      if (!prev) return null;
      const updatedScenes = [...prev.scenes];
      updatedScenes[sceneIdx] = { ...updatedScenes[sceneIdx], isGeneratingAudio: true };
      return { ...prev, scenes: updatedScenes };
    });

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: targetScene.narration,
          voice: project.voice,
          emotion: targetScene.voiceEmotion || '',
          speakerType: 'single',
        }),
      });

      const data = await res.json();
      if (data.audioUrl) {
        setProject((prev) => {
          if (!prev) return null;
          const updatedScenes = [...prev.scenes];
          updatedScenes[sceneIdx] = {
            ...updatedScenes[sceneIdx],
            audioUrl: data.audioUrl,
            isGeneratingAudio: false,
          };
          return { ...prev, scenes: updatedScenes };
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProject((prev) => {
        if (!prev) return null;
        const updatedScenes = [...prev.scenes];
        updatedScenes[sceneIdx] = { ...updatedScenes[sceneIdx], isGeneratingAudio: false };
        return { ...prev, scenes: updatedScenes };
      });
    }
  };

  // 4. Batch Generate Media for All Scenes
  const handleBatchGenerateMedia = async () => {
    if (!project) return;
    setIsBatchGeneratingMedia(true);

    for (let i = 0; i < project.scenes.length; i++) {
      await handleGenerateSceneImage(i);
      await handleGenerateSceneTTS(i);
    }

    setIsBatchGeneratingMedia(false);
  };

  const handleSaveProject = () => {
    if (project && !isSaved) {
      onSaveProject(project);
      setIsSaved(true);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 text-slate-100">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs px-3 py-1 rounded-full font-medium">
            <Film className="w-3.5 h-3.5" />
            <span>Full End-To-End Video Storyboard Studio</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Multi-Scene Video Storyboard
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Generate script breakdown, neural TTS voice narration per scene, keyframe visual art, and interactive multi-scene video playback.
          </p>
        </div>
      </div>

      {/* Input Parameters Box */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="space-y-2">
          <label className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Video Topic or Story Concept
          </label>
          <textarea
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            rows={3}
            placeholder="e.g. A futuristic journey through a neon cyberpunk Tokyo in the year 2099"
            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 leading-relaxed resize-none"
            id="storyboard-topic-input"
          />
        </div>

        {/* Templates */}
        <div className="space-y-1">
          <span className="text-[11px] font-semibold text-slate-500">Popular Concepts:</span>
          <div className="flex flex-wrap gap-2">
            {PROMPT_TEMPLATES.map((tmpl) => (
              <button
                key={tmpl.title}
                onClick={() => {
                  setTopic(tmpl.topic);
                  setSelectedStyle(tmpl.style);
                  setSelectedVoice(tmpl.voice);
                }}
                className="bg-slate-950 border border-slate-800 hover:border-indigo-500 text-xs text-slate-300 px-3 py-1.5 rounded-xl transition-colors"
              >
                {tmpl.title}
              </button>
            ))}
          </div>
        </div>

        {/* Configuration Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Visual Aesthetic Style</label>
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              {VIDEO_STYLE_PRESETS.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Narrator Voice</label>
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              {VOICE_OPTIONS.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} ({v.gender})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400">Aspect Ratio</label>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="16:9">16:9 Widescreen (YouTube / TV)</option>
              <option value="9:16">9:16 Vertical (Shorts / Reels)</option>
              <option value="1:1">1:1 Square (Feed)</option>
            </select>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 flex justify-end">
          <button
            onClick={handleGenerateScript}
            disabled={isGeneratingScript || !topic.trim()}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-2"
            id="create-storyboard-btn"
          >
            {isGeneratingScript ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Writing Script & Storyboard...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>Create Video Storyboard</span>
              </>
            )}
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs">
            {errorMessage}
          </div>
        )}
      </div>

      {/* Generated Storyboard Studio View */}
      {project && (
        <div className="space-y-8">
          {/* Studio Player & Header */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h2 className="text-xl font-bold text-white">{project.title}</h2>
                <p className="text-xs text-slate-400">{project.summary}</p>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  onClick={handleBatchGenerateMedia}
                  disabled={isBatchGeneratingMedia}
                  className="bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold px-4 py-2 rounded-xl flex items-center space-x-1.5 transition-all"
                  id="batch-generate-media-btn"
                >
                  {isBatchGeneratingMedia ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Generate All Media</span>
                </button>

                <button
                  onClick={handleSaveProject}
                  disabled={isSaved}
                  className={`text-xs font-semibold px-4 py-2 rounded-xl flex items-center space-x-1.5 transition-all ${
                    isSaved
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/20'
                  }`}
                  id="save-storyboard-btn"
                >
                  {isSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                  <span>{isSaved ? 'Project Saved' : 'Save Project'}</span>
                </button>
              </div>
            </div>

            {/* Compiled Interactive Player */}
            <StudioPlayer project={project} />
          </div>

          {/* Scene Breakdown List */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400 flex items-center space-x-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Scene Breakdown & Media Generator ({project.scenes.length} Scenes)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.scenes.map((scene, idx) => (
                <div
                  key={idx}
                  className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4 flex flex-col justify-between"
                  id={`scene-card-${idx}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-xs font-bold text-indigo-400 font-mono">
                        SCENE {scene.sceneNumber}
                      </span>
                      <span className="text-[11px] text-slate-500">{scene.duration}s duration</span>
                    </div>

                    {/* Keyframe Media Preview */}
                    <div className="relative aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-800 flex items-center justify-center">
                      {scene.imageUrl ? (
                        <img
                          src={scene.imageUrl}
                          alt={`Scene ${idx + 1}`}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="p-4 text-center space-y-2">
                          <ImageIcon className="w-8 h-8 text-slate-700 mx-auto" />
                          <p className="text-xs text-slate-500">No keyframe generated yet</p>
                        </div>
                      )}

                      {scene.isGeneratingImage && (
                        <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center space-x-2">
                          <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />
                          <span className="text-xs font-medium text-indigo-300">Rendering Keyframe...</span>
                        </div>
                      )}
                    </div>

                    {/* Narration Script */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-400">Narration Script (TTS)</label>
                      <p className="text-xs text-slate-200 bg-slate-950 p-3 rounded-xl border border-slate-800 italic">
                        "{scene.narration}"
                      </p>
                    </div>

                    {/* Visual Prompt */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-slate-500">Visual Direction</label>
                      <p className="text-[11px] text-slate-400 leading-normal">{scene.visualPrompt}</p>
                    </div>
                  </div>

                  {/* Scene Action Buttons */}
                  <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleGenerateSceneImage(idx)}
                      disabled={scene.isGeneratingImage}
                      className="flex-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs py-2 rounded-xl flex items-center justify-center space-x-1.5 transition-colors"
                      id={`gen-scene-img-${idx}`}
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-indigo-400" />
                      <span>{scene.imageUrl ? 'Re-gen Image' : 'Gen Image'}</span>
                    </button>

                    <button
                      onClick={() => handleGenerateSceneTTS(idx)}
                      disabled={scene.isGeneratingAudio}
                      className="flex-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs py-2 rounded-xl flex items-center justify-center space-x-1.5 transition-colors"
                      id={`gen-scene-audio-${idx}`}
                    >
                      <Volume2 className="w-3.5 h-3.5 text-purple-400" />
                      <span>{scene.audioUrl ? 'Re-gen Speech' : 'Gen Speech'}</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
