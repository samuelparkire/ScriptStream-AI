import { VoiceOption } from '../types';

export const VOICE_OPTIONS: VoiceOption[] = [
  {
    id: 'Kore',
    name: 'Kore',
    gender: 'Female',
    description: 'Clear, balanced, versatile female voice ideal for narration and storytelling.',
    recommendedStyles: ['Documentary', 'Storytelling', 'Commercial', 'E-Learning'],
  },
  {
    id: 'Zephyr',
    name: 'Zephyr',
    gender: 'Female',
    description: 'Warm, smooth, friendly tone perfect for podcasts, tutorials, and casual conversation.',
    recommendedStyles: ['Podcast', 'Tutorial', 'Casual', 'Meditation'],
  },
  {
    id: 'Puck',
    name: 'Puck',
    gender: 'Male',
    description: 'Energetic, expressive male voice with crisp articulation for promos and trailers.',
    recommendedStyles: ['Promo', 'Movie Trailer', 'Tech Review', 'Action Scene'],
  },
  {
    id: 'Charon',
    name: 'Charon',
    gender: 'Male',
    description: 'Deep, resonant, authoritative male voice for documentaries, sci-fi, and trailers.',
    recommendedStyles: ['Sci-Fi', 'Deep Narration', 'Horror', 'Cinematic Epic'],
  },
  {
    id: 'Fenrir',
    name: 'Fenrir',
    gender: 'Male',
    description: 'Intense, rhythmic male voice suited for dramatic storytelling and action trailers.',
    recommendedStyles: ['Dramatic', 'Sports Motivation', 'Cyberpunk', 'Game Trailer'],
  },
];

export const EMOTION_PRESETS = [
  { label: 'Natural / Neutral', value: '' },
  { label: 'Cheerful & Enthusiastic', value: 'cheerfully and with high energy' },
  { label: 'Deep Cinematic Epic', value: 'deeply, dramatically and with cinematic gravity' },
  { label: 'Soothing & Calm', value: 'soothly, softly and peacefully' },
  { label: 'Mysterious & Suspenseful', value: 'mysteriously with low whispering tension' },
  { label: 'Authoritative News', value: 'professionally and authoritatively like a news anchor' },
  { label: 'Tech & Modern Review', value: 'crisply, smartly and engagingly' },
];

export const VIDEO_STYLE_PRESETS = [
  {
    id: 'Cinematic',
    name: 'Cinematic Photoreal',
    description: 'Hyper-realistic film quality with 35mm depth of field, anamorphic lens flares, and volumetric lighting.',
    icon: 'Film',
  },
  {
    id: 'Cyberpunk',
    name: 'Cyberpunk Neon',
    description: 'Futuristic night cityscape with glowing neon lights, rain reflections, and high-tech hologram visuals.',
    icon: 'Zap',
  },
  {
    id: 'Anime',
    name: 'Anime & Studio Ghibli',
    description: 'Vibrant hand-drawn aesthetic, lush painted backgrounds, and soft golden hour light.',
    icon: 'Sparkles',
  },
  {
    id: 'Nature',
    name: 'Documentary Nature',
    description: 'Crystal clear 4K slow motion macro nature shots, majestic mountain vistas, and wildlife details.',
    icon: 'Compass',
  },
  {
    id: 'Sci-Fi',
    name: 'Deep Space Sci-Fi',
    description: 'Epic cosmic nebulae, sleek starships, floating orbital stations, and otherworldly alien vistas.',
    icon: 'Globe',
  },
  {
    id: '3D Render',
    name: 'Isometric 3D Digital',
    description: 'Clean Octane 3D renders, smooth metallic and matte textures, and soft studio ambient occlusion.',
    icon: 'Box',
  },
];

export const PROMPT_TEMPLATES = [
  {
    title: 'Cosmic Nebula Discovery',
    topic: 'An astronaut discovering a glowing crystalline monolith inside a colorful cosmic nebula',
    style: 'Sci-Fi',
    voice: 'Charon',
    narration: 'In the vast silence of space, humanity uncovered a signal older than the stars themselves.',
  },
  {
    title: 'Neon Cyberpunk Pursuit',
    topic: 'A futuristic cybernetic runner speeding through a rainy neon-lit megacity highway at night',
    style: 'Cyberpunk',
    voice: 'Fenrir',
    narration: 'Rain washed the streets of Neo-Tokyo as headlights sliced through the glowing purple haze.',
  },
  {
    title: 'Peaceful Mountain Meditation',
    topic: 'A serene mountain lake reflecting snow-capped peaks during golden hour sunrise',
    style: 'Nature',
    voice: 'Zephyr',
    narration: 'Take a deep breath. Let the quiet stillness of the morning mountains clear your mind.',
  },
  {
    title: 'Futuristic AI Tech Reveal',
    topic: 'Sleek holographic AI interface glowing in a modern glass studio with dynamic data particles',
    style: '3D Render',
    voice: 'Kore',
    narration: 'Welcome to the next leap in artificial intelligence. Faster, smarter, and seamlessly integrated.',
  },
];
