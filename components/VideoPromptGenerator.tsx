import React, { useState } from 'react';
import { generateVeoVideoPrompts } from '../services/geminiService';
import { CopyIcon, DownloadIcon, SparklesIcon, VideoIcon, WandIcon, RefreshIcon, TagIcon, ClockIcon, CameraIcon } from './icons';
import { useToast } from './ToastProvider';
import { ApiKeyNotice } from './ApiKeyNotice';

interface VideoPromptGeneratorProps {
  apiKey: string;
}

const VIDEO_GENRES = [
  { id: 'documentary', name: 'Documentary', description: 'Gaya dokumenter dan realis', emoji: '📹' },
  { id: 'cinematic', name: 'Cinematic', description: 'Gaya sinematik dan dramatis', emoji: '🎬' },
  { id: 'commercial', name: 'Commercial', description: 'Gaya iklan dan promosi', emoji: '📺' },
  { id: 'music_video', name: 'Music Video', description: 'Gaya video musik', emoji: '🎵' },
  { id: 'tutorial', name: 'Tutorial', description: 'Gaya tutorial dan edukasi', emoji: '📚' },
  { id: 'lifestyle', name: 'Lifestyle', description: 'Gaya lifestyle dan vlog', emoji: '🏃‍♂️' },
  { id: 'corporate', name: 'Corporate', description: 'Gaya korporat dan profesional', emoji: '💼' },
  { id: 'artistic', name: 'Artistic', description: 'Gaya artistik dan eksperimental', emoji: '🎨' }
];

const VIDEO_DURATIONS = [
  { id: 'short', name: 'Short (15-30s)', description: 'Video pendek untuk social media' },
  { id: 'medium', name: 'Medium (30-60s)', description: 'Video sedang untuk konten utama' },
  { id: 'long', name: 'Long (1-3min)', description: 'Video panjang untuk storytelling' },
  { id: 'extended', name: 'Extended (3-10min)', description: 'Video extended untuk konten mendalam' }
];

const CAMERA_MOVEMENTS = [
  { id: 'static', name: 'Static', description: 'Kamera diam, fokus pada subjek' },
  { id: 'pan', name: 'Pan', description: 'Gerakan horizontal kiri-kanan' },
  { id: 'tilt', name: 'Tilt', description: 'Gerakan vertikal atas-bawah' },
  { id: 'zoom', name: 'Zoom', description: 'Zoom in/out untuk fokus' },
  { id: 'dolly', name: 'Dolly', description: 'Gerakan maju-mundur' },
  { id: 'tracking', name: 'Tracking', description: 'Mengikuti subjek bergerak' },
  { id: 'crane', name: 'Crane', description: 'Gerakan vertikal tinggi' },
  { id: 'handheld', name: 'Handheld', description: 'Gaya handheld dan natural' }
];

const LIGHTING_STYLES = [
  { id: 'natural', name: 'Natural', description: 'Cahaya alami dan soft' },
  { id: 'dramatic', name: 'Dramatic', description: 'Cahaya dramatis dan kontras' },
  { id: 'warm', name: 'Warm', description: 'Cahaya hangat dan cozy' },
  { id: 'cool', name: 'Cool', description: 'Cahaya dingin dan modern' },
  { id: 'neon', name: 'Neon', description: 'Cahaya neon dan colorful' },
  { id: 'golden', name: 'Golden Hour', description: 'Cahaya emas saat sunset' },
  { id: 'blue', name: 'Blue Hour', description: 'Cahaya biru saat senja' },
  { id: 'studio', name: 'Studio', description: 'Cahaya studio profesional' }
];

const MOODS = [
  { id: 'happy', name: 'Happy', emoji: '😊', color: 'bg-yellow-500' },
  { id: 'melancholic', name: 'Melancholic', emoji: '😢', color: 'bg-blue-500' },
  { id: 'energetic', name: 'Energetic', emoji: '⚡', color: 'bg-orange-500' },
  { id: 'peaceful', name: 'Peaceful', emoji: '🕊️', color: 'bg-green-500' },
  { id: 'mysterious', name: 'Mysterious', emoji: '🌙', color: 'bg-purple-500' },
  { id: 'romantic', name: 'Romantic', emoji: '💕', color: 'bg-pink-500' },
  { id: 'dramatic', name: 'Dramatic', emoji: '🎭', color: 'bg-red-500' },
  { id: 'nostalgic', name: 'Nostalgic', emoji: '📸', color: 'bg-amber-500' }
];

export const VideoPromptGenerator: React.FC<VideoPromptGeneratorProps> = ({ apiKey }) => {
  const [videoGenre, setVideoGenre] = useState<string>('cinematic');
  const [duration, setDuration] = useState<string>('medium');
  const [cameraMovement, setCameraMovement] = useState<string>('static');
  const [lighting, setLighting] = useState<string>('natural');
  const [selectedMoods, setSelectedMoods] = useState<string[]>(['happy']);
  const [customDescription, setCustomDescription] = useState<string>('');
  const [includeAudio, setIncludeAudio] = useState<boolean>(true);
  const [includeTransitions, setIncludeTransitions] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedPrompts, setGeneratedPrompts] = useState<any[]>([]);

  const toast = useToast();

  const handleMoodToggle = (moodId: string) => {
    setSelectedMoods(prev => 
      prev.includes(moodId) 
        ? prev.filter(id => id !== moodId)
        : [...prev, moodId]
    );
  };

  const handleGenerate = async () => {
    if (!apiKey || apiKey.trim() === '') {
      toast.error('API Key Gemini diperlukan untuk menggunakan fitur ini.');
      return;
    }

    if (!customDescription.trim()) {
      toast.error('Silakan masukkan deskripsi video yang ingin dibuat.');
      return;
    }

    setIsGenerating(true);
    setGeneratedPrompts([]);

    try {
      const prompts = await generateVeoVideoPrompts(
        {
          genre: videoGenre,
          duration,
          cameraMovement,
          lighting,
          moods: selectedMoods,
          customDescription: customDescription.trim(),
          includeAudio,
          includeTransitions
        },
        apiKey
      );
      
      setGeneratedPrompts(prompts);
      toast.success('Prompt video berhasil dihasilkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan prompt video.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt);
    toast.success('Prompt berhasil disalin!');
  };

  const downloadPrompt = (prompt: string, index: number) => {
    const blob = new Blob([prompt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `video-prompt-${index + 1}-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Prompt berhasil diunduh!');
  };

  const downloadAllPrompts = () => {
    const allPrompts = generatedPrompts.map((prompt, index) => 
      `=== VIDEO PROMPT ${index + 1} ===\n${prompt.prompt}\n\n`
    ).join('');
    
    const blob = new Blob([allPrompts], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `semua-video-prompts-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Semua prompt berhasil diunduh!');
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <VideoIcon className="w-8 h-8 text-indigo-500" />
          Video Prompt Generator
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Buat prompt video AI yang detail untuk platform seperti VEO dan video generators
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Settings */}
        <div className="space-y-6">
          {/* Video Genre */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <CameraIcon className="w-5 h-5 text-purple-500" />
              Genre Video
            </h3>
            <select
              value={videoGenre}
              onChange={(e) => setVideoGenre(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {VIDEO_GENRES.map((genre) => (
                <option key={genre.id} value={genre.id}>
                  {genre.emoji} {genre.name} - {genre.description}
                </option>
              ))}
            </select>
          </div>

          {/* Duration */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <ClockIcon className="w-5 h-5 text-blue-500" />
              Durasi Video
            </h3>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {VIDEO_DURATIONS.map((durationOption) => (
                <option key={durationOption.id} value={durationOption.id}>
                  {durationOption.name} - {durationOption.description}
                </option>
              ))}
            </select>
          </div>

          {/* Camera Movement */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <WandIcon className="w-5 h-5 text-green-500" />
              Gerakan Kamera
            </h3>
            <select
              value={cameraMovement}
              onChange={(e) => setCameraMovement(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {CAMERA_MOVEMENTS.map((movement) => (
                <option key={movement.id} value={movement.id}>
                  {movement.name} - {movement.description}
                </option>
              ))}
            </select>
          </div>

          {/* Lighting */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <TagIcon className="w-5 h-5 text-yellow-500" />
              Pencahayaan
            </h3>
            <select
              value={lighting}
              onChange={(e) => setLighting(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            >
              {LIGHTING_STYLES.map((light) => (
                <option key={light.id} value={light.id}>
                  {light.name} - {light.description}
                </option>
              ))}
            </select>
          </div>

          {/* Mood */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <VideoIcon className="w-5 h-5 text-pink-500" />
              Mood & Atmosfer
            </h3>
            <div className="space-y-2">
              {MOODS.map((mood) => (
                <label key={mood.id} className="flex items-center p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedMoods.includes(mood.id)}
                    onChange={() => handleMoodToggle(mood.id)}
                    className="w-4 h-4 text-pink-600 bg-slate-100 border-slate-300 rounded focus:ring-pink-500"
                  />
                  <span className="text-lg ml-3 mr-2">{mood.emoji}</span>
                  <span className="text-sm font-medium">{mood.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Custom Description */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3">Deskripsi Video</h3>
            <textarea
              value={customDescription}
              onChange={(e) => setCustomDescription(e.target.value)}
              placeholder="Contoh: Seorang chef profesional sedang memasak hidangan tradisional Indonesia di dapur modern, dengan fokus pada teknik dan bahan-bahan segar..."
              rows={4}
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          {/* Technical Options */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xl font-semibold mb-4">7. Opsi Teknis</h3>
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="includeAudio"
                  checked={includeAudio}
                  onChange={(e) => setIncludeAudio(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="includeAudio" className="ml-2 block text-sm text-slate-700 dark:text-slate-300">
                  Sertakan detail audio dan sound design
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="includeTransitions"
                  checked={includeTransitions}
                  onChange={(e) => setIncludeTransitions(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="includeTransitions" className="ml-2 block text-sm text-slate-700 dark:text-slate-300">
                  Sertakan detail transisi dan editing
                </label>
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !customDescription.trim()}
              className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Membuat Prompt Video...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Generate Video Prompt
                </>
              )}
            </button>

          </div>
        </div>

        {/* Right Column - Results */}
        <div className="lg:col-span-2 space-y-6">
          {isGenerating && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <div className="text-center space-y-4">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-slate-600 dark:text-slate-400">
                  🤖 AI sedang membuat prompt video yang detail...
                </p>
                <p className="text-sm text-slate-500">
                  Menganalisis parameter → Menyesuaikan genre → Menambahkan detail teknis
                </p>
              </div>
            </div>
          )}

          {generatedPrompts.length > 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold">Generated Video Prompts</h3>
                <button
                  onClick={downloadAllPrompts}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
                >
                  <DownloadIcon className="w-4 h-4" />
                  Download Semua
                </button>
              </div>

              <div className="space-y-4">
                {generatedPrompts.map((promptData, index) => (
                  <div key={index} className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Video Prompt {index + 1}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyPrompt(promptData.prompt)}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Salin prompt"
                        >
                          <CopyIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => downloadPrompt(promptData.prompt, index)}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Unduh prompt"
                        >
                          <DownloadIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                      {promptData.prompt}
                    </p>
                    {promptData.scene && (
                      <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 rounded text-sm">
                        <strong>Scene:</strong> {promptData.scene}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isGenerating && generatedPrompts.length === 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-12 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 text-center">
              <VideoIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                Belum Ada Prompt Video
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Masukkan deskripsi video dan klik "Generate Video Prompt" untuk membuat prompt yang detail
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
