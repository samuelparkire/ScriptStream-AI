import React, { useState, useRef, useEffect } from 'react';
import { VOICE_OPTIONS, EMOTION_PRESETS } from '../data/presets';
import { TTSResult } from '../types';
import { downloadDataUrl, speakTextWebSpeech, stopWebSpeech } from '../utils/audio';
import { Play, Pause, Download, Volume2, Sparkles, RefreshCw, Wand2, Mic, Users, Bookmark, Check, Music } from 'lucide-react';

interface TTSStudioProps {
  onSaveResult: (result: TTSResult) => void;
}

export const TTSStudio: React.FC<TTSStudioProps> = ({ onSaveResult }) => {
  const [text, setText] = useState<string>(
    'Welcome to ScriptStream AI. Today we are combining speech synthesis with generative video prompts to bring stories to life.'
  );
  const [selectedVoice, setSelectedVoice] = useState<string>('Kore');
  const [selectedEmotion, setSelectedEmotion] = useState<string>('');
  const [speakerType, setSpeakerType] = useState<'single' | 'multi'>('single');
  const [multiSpeakers, setMultiSpeakers] = useState<Array<{ speaker: string; voice: string }>>([
    { speaker: 'Host', voice: 'Kore' },
    { speaker: 'Guest', voice: 'Puck' },
  ]);

  const [topicPrompt, setTopicPrompt] = useState<string>('');
  const [isGeneratingScript, setIsGeneratingScript] = useState<boolean>(false);
  const [isGeneratingSpeech, setIsGeneratingSpeech] = useState<boolean>(false);
  const [currentResult, setCurrentResult] = useState<TTSResult | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [audioProgress, setAudioProgress] = useState<number>(0);
  const [audioDuration, setAudioDuration] = useState<number>(0);
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      stopWebSpeech();
    };
  }, []);

  const handleGenerateScript = async () => {
    if (!topicPrompt.trim()) return;
    setIsGeneratingScript(true);
    setErrorMessage(null);
    try {
      const res = await fetch('/api/enhance-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: topicPrompt, style: 'Cinematic Script' }),
      });
      const data = await res.json();
      if (data.recommendedScript) {
        setText(data.recommendedScript);
      } else if (data.cinematicPrompt) {
        setText(data.cinematicPrompt);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Failed to generate script. Please try entering a topic.');
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const handleGenerateSpeech = async () => {
    if (!text.trim()) return;
    setIsGeneratingSpeech(true);
    setErrorMessage(null);
    setIsSaved(false);
    setIsPlaying(false);

    try {
      const payload = {
        text,
        voice: selectedVoice,
        emotion: selectedEmotion,
        speakerType,
        multiSpeakers: speakerType === 'multi' ? multiSpeakers : undefined,
      };

      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Speech generation failed');
      }

      const resultObj: TTSResult = {
        id: 'tts_' + Date.now(),
        title: text.slice(0, 35) + (text.length > 35 ? '...' : ''),
        text,
        audioUrl: data.audioUrl,
        voice: selectedVoice,
        durationEstimate: data.durationEstimate || 5,
        createdAt: new Date().toLocaleDateString(),
        emotion: selectedEmotion,
      };

      setCurrentResult(resultObj);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Error generating speech audio');
    } finally {
      setIsGeneratingSpeech(false);
    }
  };

  const togglePlayback = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleWebSpeechPreview = () => {
    if (isPlaying) {
      stopWebSpeech();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      speakTextWebSpeech(text, () => setIsPlaying(false));
    }
  };

  const handleSave = () => {
    if (currentResult && !isSaved) {
      onSaveResult(currentResult);
      setIsSaved(true);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 text-slate-100">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center space-x-2 bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs px-3 py-1 rounded-full font-medium">
            <Mic className="w-3.5 h-3.5" />
            <span>Gemini 3.1 Neural Text-To-Speech Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            High-Fidelity AI Text to Speech
          </h1>
          <p className="text-slate-300 text-sm leading-relaxed">
            Convert scripts into natural speech audio using prebuilt neural voice models with customizable tone, multi-speaker dialogue support, and high-frequency WAV export.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* AI Script Assistant */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-indigo-400 flex items-center space-x-1.5">
                <Wand2 className="w-4 h-4" />
                <span>AI Script Writer Assistant</span>
              </label>
              <span className="text-[11px] text-slate-400">Optional</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={topicPrompt}
                onChange={(e) => setTopicPrompt(e.target.value)}
                placeholder="e.g. Cinematic documentary intro about deep ocean exploration"
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                id="tts-topic-input"
              />
              <button
                onClick={handleGenerateScript}
                disabled={isGeneratingScript || !topicPrompt.trim()}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium text-xs px-4 py-2.5 rounded-xl transition-all flex items-center space-x-1.5 shrink-0"
                id="generate-script-btn"
              >
                {isGeneratingScript ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>Write Script</span>
              </button>
            </div>
          </div>

          {/* Script Input Area */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setSpeakerType('single')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    speakerType === 'single'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                  id="speaker-single-tab"
                >
                  Single Voice
                </button>
                <button
                  onClick={() => setSpeakerType('multi')}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center space-x-1 ${
                    speakerType === 'multi'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                  id="speaker-multi-tab"
                >
                  <Users className="w-3.5 h-3.5" />
                  <span>2-Speaker Conversation</span>
                </button>
              </div>
              <span className="text-xs text-slate-500">{text.length} characters</span>
            </div>

            {speakerType === 'multi' ? (
              <div className="space-y-3">
                <p className="text-xs text-slate-400">
                  Format dialogue line-by-line with speaker prefixes (e.g., "Joe: Hello", "Jane: Hi there!").
                </p>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  rows={6}
                  placeholder={`Joe: How is the new video generator coming along?\nJane: It's incredible! The TTS voices sound completely natural.`}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 leading-relaxed resize-none"
                  id="multi-dialogue-input"
                />
              </div>
            ) : (
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={6}
                placeholder="Enter text or script to synthesize into audio..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-indigo-500 leading-relaxed resize-none"
                id="tts-text-input"
              />
            )}

            {/* Emotion & Tone Director */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400">Voice Tone & Emotion Direction</label>
              <select
                value={selectedEmotion}
                onChange={(e) => setSelectedEmotion(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                id="tts-emotion-select"
              >
                {EMOTION_PRESETS.map((preset) => (
                  <option key={preset.label} value={preset.value}>
                    {preset.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Generate Button */}
            <div className="pt-2 flex items-center justify-between">
              <button
                onClick={handleWebSpeechPreview}
                className="text-xs text-slate-400 hover:text-slate-200 underline flex items-center space-x-1"
                id="web-speech-preview-btn"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Quick Browser Preview</span>
              </button>

              <button
                onClick={handleGenerateSpeech}
                disabled={isGeneratingSpeech || !text.trim()}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center space-x-2"
                id="generate-tts-btn"
              >
                {isGeneratingSpeech ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Synthesizing Voice...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Generate Audio WAV</span>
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
        </div>

        {/* Right Voice Selection & Player Column */}
        <div className="lg:col-span-5 space-y-6">
          {/* Voice Model Selector */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Select Neural Voice Model
            </h2>

            <div className="space-y-3">
              {VOICE_OPTIONS.map((voice) => {
                const isSelected = selectedVoice === voice.id;
                return (
                  <div
                    key={voice.id}
                    onClick={() => setSelectedVoice(voice.id)}
                    className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-indigo-950/40 border-indigo-500/60 shadow-md shadow-indigo-500/10'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                    id={`voice-option-${voice.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2.5">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                            isSelected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {voice.name[0]}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm font-semibold text-white">{voice.name}</span>
                            <span className="text-[10px] bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                              {voice.gender}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 line-clamp-1">{voice.description}</p>
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          isSelected ? 'border-indigo-400 bg-indigo-500' : 'border-slate-700'
                        }`}
                      >
                        {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Generated Audio Player Card */}
          {currentResult && (
            <div className="bg-gradient-to-b from-indigo-950/80 to-slate-900 border border-indigo-500/30 rounded-2xl p-5 shadow-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Music className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider">
                    Synthesized Output
                  </span>
                </div>
                <span className="text-xs text-slate-400">Voice: {currentResult.voice}</span>
              </div>

              <p className="text-xs text-slate-200 line-clamp-2 italic bg-slate-950/60 p-3 rounded-xl border border-slate-800">
                "{currentResult.text}"
              </p>

              {/* Hidden HTML Audio Element */}
              <audio
                ref={audioRef}
                src={currentResult.audioUrl}
                onTimeUpdate={() => {
                  if (audioRef.current) {
                    setAudioProgress(audioRef.current.currentTime);
                    setAudioDuration(audioRef.current.duration || 0);
                  }
                }}
                onEnded={() => setIsPlaying(false)}
              />

              {/* Audio Waveform Animation & Playback Bar */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <button
                    onClick={togglePlayback}
                    className="w-10 h-10 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 transition-all"
                    id="audio-play-pause-btn"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
                  </button>

                  {/* Animated Waveform Visualizer */}
                  <div className="flex items-center space-x-1 h-8 flex-1 px-4">
                    {[40, 75, 30, 90, 50, 100, 60, 35, 80, 45, 95, 20, 65, 85, 40, 70].map((h, idx) => (
                      <div
                        key={idx}
                        className={`flex-1 rounded-full transition-all duration-300 ${
                          isPlaying
                            ? 'bg-gradient-to-t from-indigo-500 to-purple-400 animate-pulse'
                            : 'bg-slate-700'
                        }`}
                        style={{
                          height: isPlaying ? `${Math.max(15, (h * (idx % 3 + 1)) % 100)}%` : '20%',
                          animationDelay: `${idx * 0.05}s`,
                        }}
                      />
                    ))}
                  </div>

                  <span className="text-xs font-mono text-slate-400">
                    {Math.floor(audioProgress)}s / {Math.round(audioDuration || currentResult.durationEstimate)}s
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={handleSave}
                  disabled={isSaved}
                  className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center space-x-1.5 transition-all ${
                    isSaved
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                  }`}
                  id="save-audio-btn"
                >
                  {isSaved ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                  <span>{isSaved ? 'Saved to Library' : 'Save to Library'}</span>
                </button>

                <button
                  onClick={() => downloadDataUrl(currentResult.audioUrl, `speech_${selectedVoice}_${Date.now()}.wav`)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition-all shadow-md shadow-indigo-600/20"
                  id="download-wav-btn"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download WAV</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
