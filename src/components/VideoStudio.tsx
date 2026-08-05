import React, { useState, useEffect } from 'react';
import { VIDEO_STYLE_PRESETS, PROMPT_TEMPLATES } from '../data/presets';
import { VideoGenerationJob, EnhancedPromptResult } from '../types';
import { downloadDataUrl } from '../utils/audio';
import { Video, Sparkles, RefreshCw, Download, Wand2, Image as ImageIcon, Play, Layers, AlertCircle, Film, CheckCircle2 } from 'lucide-react';

interface VideoStudioProps {
  onSaveJob?: (job: VideoGenerationJob) => void;
}

export const VideoStudio: React.FC<VideoStudioProps> = ({ onSaveJob }) => {
  const [prompt, setPrompt] = useState<string>(
    'A neon hologram of a cybernetic tiger walking through a rainy neon night street in 8K cinematic detail'
  );
  const [selectedStyle, setSelectedStyle] = useState<string>('Cinematic');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1'>('16:9');
  const [resolution, setResolution] = useState<'720p' | '1080p'>('720p');
  const [keyframeImage, setKeyframeImage] = useState<string | null>(null);

  const [isEnhancingPrompt, setIsEnhancingPrompt] = useState<boolean>(false);
  const [enhancedResults, setEnhancedResults] = useState<EnhancedPromptResult | null>(null);
  const [isGeneratingImageKeyframe, setIsGeneratingImageKeyframe] = useState<boolean>(false);

  // Active Video Job State
  const [currentJob, setCurrentJob] = useState<VideoGenerationJob | null>(null);
  const [pollingIntervalId, setPollingIntervalId] = useState<any>(null);

  useEffect(() => {
    return () => {
      if (pollingIntervalId) clearInterval(pollingIntervalId);
    };
  }, [pollingIntervalId]);

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) return;
    setIsEnhancingPrompt(true);
    try {
      const res = await fetch('/api/enhance-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, style: selectedStyle }),
      });
      const data = await res.json();
      setEnhancedResults(data);
      if (data.cinematicPrompt) {
        setPrompt(data.cinematicPrompt);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsEnhancingPrompt(false);
    }
  };

  const handleGenerateKeyframeImage = async () => {
    if (!prompt.trim()) return;
    setIsGeneratingImageKeyframe(true);
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: `${selectedStyle} style: ${prompt}`, aspectRatio }),
      });
      const data = await res.json();
      if (data.imageUrl) {
        setKeyframeImage(data.imageUrl);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingImageKeyframe(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setKeyframeImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleStartVideoGeneration = async () => {
    if (!prompt.trim() && !keyframeImage) return;

    const newJob: VideoGenerationJob = {
      id: 'job_' + Date.now(),
      prompt,
      style: selectedStyle,
      aspectRatio,
      resolution,
      status: 'starting_video',
      progressMessage: 'Initializing Veo 3.1 video neural synthesis engine...',
      imageUrl: keyframeImage || undefined,
      createdAt: new Date().toLocaleTimeString(),
    };

    setCurrentJob(newJob);

    try {
      const startRes = await fetch('/api/generate-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `${selectedStyle} aesthetics, ${prompt}`,
          imageBase64: keyframeImage || undefined,
          aspectRatio,
          resolution,
        }),
      });

      const startData = await startRes.json();
      if (!startRes.ok || startData.error) {
        throw new Error(startData.error || 'Video generation failed to start');
      }

      const operationName = startData.operationName;
      setCurrentJob((prev) => (prev ? { ...prev, operationName, status: 'polling', progressMessage: 'Rendering video frames with ray-tracing & temporal motion physics...' } : null));

      // Start Polling Loop
      let checkCount = 0;
      const interval = setInterval(async () => {
        checkCount++;
        try {
          const statusRes = await fetch('/api/video-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ operationName }),
          });
          const statusData = await statusRes.json();

          if (statusData.done) {
            clearInterval(interval);
            setPollingIntervalId(null);

            if (statusData.error) {
              setCurrentJob((prev) => (prev ? { ...prev, status: 'failed', error: statusData.error } : null));
            } else {
              // Fetch Video Blob Stream
              setCurrentJob((prev) => (prev ? { ...prev, progressMessage: 'Downloading completed video MP4...' } : null));
              const downloadRes = await fetch('/api/video-download', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ operationName }),
              });

              if (downloadRes.ok) {
                const blob = await downloadRes.blob();
                const videoUrl = URL.createObjectURL(blob);
                setCurrentJob((prev) => {
                  if (!prev) return null;
                  const updated: VideoGenerationJob = {
                    ...prev,
                    status: 'completed',
                    videoUrl,
                    progressMessage: 'Video rendering complete!',
                  };
                  if (onSaveJob) onSaveJob(updated);
                  return updated;
                });
              } else {
                setCurrentJob((prev) => (prev ? { ...prev, status: 'failed', error: 'Failed to download generated video MP4' } : null));
              }
            }
          } else {
            const messages = [
              'Simulating fluid camera motion & lighting physics...',
              'Synthesizing video frame textures and 3D depth...',
              'Applying temporal smoothing & resolution scaling...',
              'Finalizing video encoding & audio stream sync...',
            ];
            const msg = messages[checkCount % messages.length];
            setCurrentJob((prev) => (prev ? { ...prev, progressMessage: msg } : null));
          }
        } catch (pollErr: any) {
          console.error(pollErr);
        }
      }, 5000);

      setPollingIntervalId(interval);
    } catch (err: any) {
      console.error(err);
      setCurrentJob((prev) => (prev ? { ...prev, status: 'failed', error: err.message || 'Error starting video model' } : null));
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 text-slate-100">
      {/* Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950/60 to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs px-3 py-1 rounded-full font-medium">
            <Video className="w-3.5 h-3.5" />
            <span>Veo 3.1 & Gemini Prompt-To-Video Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Prompt to AI Video Generation
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Turn natural language prompts and keyframe images into cinematic video scenes. Customize camera movement, aspect ratio, style presets, and resolutions.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form Controls */}
        <div className="lg:col-span-7 space-y-6">
          {/* Style Selector */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-purple-400 flex items-center space-x-1.5">
              <Layers className="w-4 h-4" />
              <span>Select Video Aesthetic & Style</span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {VIDEO_STYLE_PRESETS.map((style) => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.id)}
                  className={`p-3 rounded-xl border text-left transition-all ${
                    selectedStyle === style.id
                      ? 'bg-purple-950/60 border-purple-500 text-white shadow-md shadow-purple-500/20'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                  id={`style-btn-${style.id}`}
                >
                  <p className="text-xs font-bold">{style.name}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Input & Prompt Enhancer */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">Video Prompt Description</label>
              <button
                onClick={handleEnhancePrompt}
                disabled={isEnhancingPrompt || !prompt.trim()}
                className="text-xs text-purple-400 hover:text-purple-300 font-medium flex items-center space-x-1 transition-colors"
                id="enhance-prompt-btn"
              >
                {isEnhancingPrompt ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Wand2 className="w-3.5 h-3.5" />
                )}
                <span>Enhance Prompt with AI</span>
              </button>
            </div>

            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={4}
              placeholder="Describe the subject, camera movement, lighting, and action for the video..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-purple-500 leading-relaxed resize-none"
              id="video-prompt-input"
            />

            {/* Quick Templates */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-slate-500">Quick Inspiration Templates:</span>
              <div className="flex flex-wrap gap-1.5">
                {PROMPT_TEMPLATES.map((tmpl) => (
                  <button
                    key={tmpl.title}
                    onClick={() => {
                      setPrompt(tmpl.topic);
                      setSelectedStyle(tmpl.style);
                    }}
                    className="bg-slate-950 border border-slate-800 hover:border-purple-500/50 text-[11px] text-slate-300 px-2.5 py-1 rounded-lg transition-colors"
                  >
                    {tmpl.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Keyframe Starting Image Option */}
            <div className="pt-2 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-400 flex items-center space-x-1.5">
                  <ImageIcon className="w-4 h-4 text-purple-400" />
                  <span>Keyframe Image (Optional)</span>
                </span>
                <button
                  onClick={handleGenerateKeyframeImage}
                  disabled={isGeneratingImageKeyframe || !prompt.trim()}
                  className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center space-x-1"
                  id="generate-keyframe-img-btn"
                >
                  {isGeneratingImageKeyframe ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>Generate Keyframe First</span>
                </button>
              </div>

              {keyframeImage ? (
                <div className="relative rounded-xl overflow-hidden border border-purple-500/40 group max-h-48">
                  <img
                    src={keyframeImage}
                    alt="Keyframe preview"
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <button
                    onClick={() => setKeyframeImage(null)}
                    className="absolute top-2 right-2 bg-slate-950/80 text-slate-200 text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    Remove Image
                  </button>
                </div>
              ) : (
                <div className="border border-dashed border-slate-800 rounded-xl p-4 text-center hover:border-slate-700 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="keyframe-upload-input"
                  />
                  <label
                    htmlFor="keyframe-upload-input"
                    className="cursor-pointer text-xs text-slate-400 hover:text-slate-200 flex flex-col items-center space-y-1"
                  >
                    <ImageIcon className="w-6 h-6 text-slate-500" />
                    <span>Upload a starting frame image or click "Generate Keyframe First"</span>
                  </label>
                </div>
              )}
            </div>

            {/* Video Format Controls */}
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Aspect Ratio</label>
                <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800">
                  <button
                    onClick={() => setAspectRatio('16:9')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      aspectRatio === '16:9' ? 'bg-purple-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    16:9 Landscape
                  </button>
                  <button
                    onClick={() => setAspectRatio('9:16')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      aspectRatio === '9:16' ? 'bg-purple-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    9:16 Shorts
                  </button>
                  <button
                    onClick={() => setAspectRatio('1:1')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      aspectRatio === '1:1' ? 'bg-purple-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    1:1 Square
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Resolution</label>
                <div className="flex rounded-xl bg-slate-950 p-1 border border-slate-800">
                  <button
                    onClick={() => setResolution('720p')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      resolution === '720p' ? 'bg-purple-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    720p HD
                  </button>
                  <button
                    onClick={() => setResolution('1080p')}
                    className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                      resolution === '1080p' ? 'bg-purple-600 text-white' : 'text-slate-400'
                    }`}
                  >
                    1080p Full HD
                  </button>
                </div>
              </div>
            </div>

            {/* Generate Video Action Button */}
            <div className="pt-2">
              <button
                onClick={handleStartVideoGeneration}
                disabled={currentJob?.status === 'polling' || (!prompt.trim() && !keyframeImage)}
                className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white font-bold text-sm py-3.5 rounded-xl shadow-lg shadow-purple-600/30 transition-all flex items-center justify-center space-x-2"
                id="generate-video-submit-btn"
              >
                {currentJob?.status === 'polling' ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Rendering Video Scene...</span>
                  </>
                ) : (
                  <>
                    <Film className="w-4 h-4" />
                    <span>Generate AI Video Clip</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right Video Output Display */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Video Studio Canvas
            </h2>

            {currentJob ? (
              <div className="space-y-4">
                {/* Completed MP4 Video Player */}
                {currentJob.status === 'completed' && currentJob.videoUrl ? (
                  <div className="space-y-3">
                    <div className="rounded-xl overflow-hidden border border-purple-500/50 shadow-2xl bg-black">
                      <video
                        src={currentJob.videoUrl}
                        controls
                        autoPlay
                        loop
                        className="w-full h-auto max-h-[400px] object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-emerald-400 flex items-center space-x-1">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Rendering Complete</span>
                      </span>
                      <button
                        onClick={() => downloadDataUrl(currentJob.videoUrl!, `veo_video_${Date.now()}.mp4`)}
                        className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center space-x-1.5 shadow-md shadow-purple-600/20"
                        id="download-video-btn"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download MP4 Video</span>
                      </button>
                    </div>
                  </div>
                ) : currentJob.status === 'failed' ? (
                  <div className="p-5 bg-red-500/10 border border-red-500/20 rounded-xl text-center space-y-2">
                    <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
                    <p className="text-xs font-semibold text-red-300">Video Generation Error</p>
                    <p className="text-xs text-red-400">{currentJob.error || 'Video model operation encountered an issue.'}</p>
                    {keyframeImage && (
                      <p className="text-[11px] text-slate-400 pt-2">
                        You can still preview the generated Keyframe Image below in the Storyboard Studio!
                      </p>
                    )}
                  </div>
                ) : (
                  /* Polling / Generation Progress Indicator */
                  <div className="p-6 bg-slate-950 border border-purple-500/30 rounded-xl text-center space-y-4">
                    <div className="w-12 h-12 rounded-full bg-purple-600/20 border border-purple-500/50 flex items-center justify-center mx-auto animate-pulse">
                      <RefreshCw className="w-6 h-6 text-purple-400 animate-spin" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-white">Synthesizing AI Video</p>
                      <p className="text-xs text-purple-300">{currentJob.progressMessage}</p>
                    </div>

                    <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full w-2/3 animate-pulse" />
                    </div>

                    <p className="text-[11px] text-slate-500">
                      Veo video generation takes roughly 30–60 seconds. You can stay on this page while frames are being computed.
                    </p>
                  </div>
                )}
              </div>
            ) : keyframeImage ? (
              <div className="space-y-3">
                <div className="rounded-xl overflow-hidden border border-slate-800">
                  <img
                    src={keyframeImage}
                    alt="Generated keyframe"
                    className="w-full h-auto object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <p className="text-xs text-slate-400 text-center">Generated keyframe ready for video synthesis!</p>
              </div>
            ) : (
              <div className="border border-slate-800/80 bg-slate-950/50 rounded-xl p-8 text-center space-y-3">
                <Film className="w-10 h-10 text-slate-700 mx-auto" />
                <p className="text-xs text-slate-400">
                  No active video rendering. Enter a prompt above and click "Generate AI Video Clip".
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
