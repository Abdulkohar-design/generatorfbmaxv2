import React, { useState } from 'react';
import { generateImagePrompt, generateImagePromptSuggestions } from '../services/geminiService';
import { CopyIcon, DownloadIcon, SparklesIcon, ImageIcon, WandIcon, RefreshIcon, TagIcon, PaletteIcon, CameraIcon } from './icons';
import { useToast } from './ToastProvider';
import { ApiKeyNotice } from './ApiKeyNotice';

interface ImagePromptGeneratorProps {
  apiKey: string;
}

const IMAGE_STYLES = [
  { id: 'realistic', name: 'Realistic', description: 'Gaya fotografi realistis', emoji: '📸' },
  { id: 'artistic', name: 'Artistic', description: 'Gaya seni dan kreatif', emoji: '🎨' },
  { id: 'minimalist', name: 'Minimalist', description: 'Gaya minimalis dan clean', emoji: '⚪' },
  { id: 'vintage', name: 'Vintage', description: 'Gaya vintage dan retro', emoji: '📻' },
  { id: 'modern', name: 'Modern', description: 'Gaya modern dan kontemporer', emoji: '🏢' },
  { id: 'fantasy', name: 'Fantasy', description: 'Gaya fantasi dan imajinatif', emoji: '🧙‍♂️' },
  { id: 'abstract', name: 'Abstract', description: 'Gaya abstrak dan konseptual', emoji: '🌀' },
  { id: 'cinematic', name: 'Cinematic', description: 'Gaya sinematik dan dramatis', emoji: '🎬' }
];

const IMAGE_TYPES = [
  { id: 'portrait', name: 'Portrait', description: 'Foto potret manusia', emoji: '👤' },
  { id: 'landscape', name: 'Landscape', description: 'Pemandangan alam', emoji: '🏔️' },
  { id: 'product', name: 'Product', description: 'Foto produk komersial', emoji: '📦' },
  { id: 'food', name: 'Food', description: 'Foto makanan dan kuliner', emoji: '🍽️' },
  { id: 'architecture', name: 'Architecture', description: 'Arsitektur dan bangunan', emoji: '🏛️' },
  { id: 'lifestyle', name: 'Lifestyle', description: 'Gaya hidup dan aktivitas', emoji: '🏃‍♂️' },
  { id: 'nature', name: 'Nature', description: 'Alam dan lingkungan', emoji: '🌿' },
  { id: 'urban', name: 'Urban', description: 'Perkotaan dan street', emoji: '🏙️' }
];

const MOODS = [
  { id: 'happy', name: 'Happy', emoji: '😊', color: 'bg-yellow-500' },
  { id: 'mysterious', name: 'Mysterious', emoji: '🌙', color: 'bg-purple-500' },
  { id: 'peaceful', name: 'Peaceful', emoji: '🕊️', color: 'bg-blue-500' },
  { id: 'energetic', name: 'Energetic', emoji: '⚡', color: 'bg-orange-500' },
  { id: 'romantic', name: 'Romantic', emoji: '💕', color: 'bg-pink-500' },
  { id: 'dramatic', name: 'Dramatic', emoji: '🎭', color: 'bg-red-500' },
  { id: 'calm', name: 'Calm', emoji: '🌊', color: 'bg-teal-500' },
  { id: 'vibrant', name: 'Vibrant', emoji: '🌈', color: 'bg-indigo-500' }
];

const LIGHTING_OPTIONS = [
  { id: 'natural', name: 'Natural Light', description: 'Cahaya alami dari matahari' },
  { id: 'golden_hour', name: 'Golden Hour', description: 'Cahaya emas saat matahari terbenam' },
  { id: 'blue_hour', name: 'Blue Hour', description: 'Cahaya biru saat senja' },
  { id: 'studio', name: 'Studio Light', description: 'Cahaya studio profesional' },
  { id: 'neon', name: 'Neon Light', description: 'Cahaya neon dan LED' },
  { id: 'candle', name: 'Candle Light', description: 'Cahaya lilin yang hangat' },
  { id: 'moonlight', name: 'Moonlight', description: 'Cahaya bulan yang lembut' },
  { id: 'dramatic', name: 'Dramatic Light', description: 'Cahaya dramatis dan kontras' }
];

export const ImagePromptGenerator: React.FC<ImagePromptGeneratorProps> = ({ apiKey }) => {
  const [imageStyle, setImageStyle] = useState<string>('realistic');
  const [imageType, setImageType] = useState<string>('portrait');
  const [selectedMoods, setSelectedMoods] = useState<string[]>(['happy']);
  const [lighting, setLighting] = useState<string>('natural');
  const [customDescription, setCustomDescription] = useState<string>('');
  const [includeTechnical, setIncludeTechnical] = useState<boolean>(true);
  const [includeComposition, setIncludeComposition] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isGeneratingSuggestions, setIsGeneratingSuggestions] = useState<boolean>(false);
  const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
  const [promptSuggestions, setPromptSuggestions] = useState<string[]>([]);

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

    setIsGenerating(true);
    setGeneratedPrompt('');

    try {
      const prompt = await generateImagePrompt(
        {
          style: imageStyle,
          type: imageType,
          moods: selectedMoods,
          lighting,
          customDescription: customDescription.trim() || undefined,
          includeTechnical,
          includeComposition
        },
        apiKey
      );
      
      setGeneratedPrompt(prompt);
      toast.success('Prompt gambar berhasil dihasilkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan prompt gambar.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateSuggestions = async () => {
    if (!apiKey) return;

    setIsGeneratingSuggestions(true);
    try {
      const suggestions = await generateImagePromptSuggestions(
        {
          style: imageStyle,
          type: imageType,
          moods: selectedMoods,
          lighting
        },
        apiKey
      );
      
      setPromptSuggestions(suggestions);
      toast.success('Saran prompt berhasil dihasilkan!');
    } catch (error: any) {
      toast.error('Gagal menghasilkan saran prompt.');
    } finally {
      setIsGeneratingSuggestions(false);
    }
  };

  const copyPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt);
    toast.success('Prompt berhasil disalin!');
  };

  const downloadPrompt = (prompt: string) => {
    const blob = new Blob([prompt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `image-prompt-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Prompt berhasil diunduh!');
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <ImageIcon className="w-8 h-8 text-indigo-500" />
          Image Prompt Generator
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Buat prompt gambar AI yang detail dan profesional untuk berbagai platform
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Settings */}
        <div className="space-y-6">
          {/* Image Style */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <PaletteIcon className="w-5 h-5 text-purple-500" />
              Gaya Gambar
            </h3>
            <select
              value={imageStyle}
              onChange={(e) => setImageStyle(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {IMAGE_STYLES.map((style) => (
                <option key={style.id} value={style.id}>
                  {style.emoji} {style.name} - {style.description}
                </option>
              ))}
            </select>
          </div>

          {/* Image Type */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <CameraIcon className="w-5 h-5 text-blue-500" />
              Jenis Gambar
            </h3>
            <select
              value={imageType}
              onChange={(e) => setImageType(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {IMAGE_TYPES.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.emoji} {type.name} - {type.description}
                </option>
              ))}
            </select>
          </div>

          {/* Mood */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <TagIcon className="w-5 h-5 text-pink-500" />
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

          {/* Lighting */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <WandIcon className="w-5 h-5 text-yellow-500" />
              Pencahayaan
            </h3>
            <select
              value={lighting}
              onChange={(e) => setLighting(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            >
              {LIGHTING_OPTIONS.map((light) => (
                <option key={light.id} value={light.id}>
                  {light.name} - {light.description}
                </option>
              ))}
            </select>
          </div>

          {/* Custom Description */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3">Deskripsi Kustom</h3>
            <textarea
              value={customDescription}
              onChange={(e) => setCustomDescription(e.target.value)}
              placeholder="Contoh: Seorang wanita muda dengan rambut panjang, memakai gaun putih, berdiri di tengah taman bunga..."
              rows={3}
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          {/* Technical Options */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xl font-semibold mb-4">6. Opsi Teknis</h3>
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="includeTechnical"
                  checked={includeTechnical}
                  onChange={(e) => setIncludeTechnical(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="includeTechnical" className="ml-2 block text-sm text-slate-700 dark:text-slate-300">
                  Sertakan detail teknis (kamera, lensa, resolusi)
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="includeComposition"
                  checked={includeComposition}
                  onChange={(e) => setIncludeComposition(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="includeComposition" className="ml-2 block text-sm text-slate-700 dark:text-slate-300">
                  Sertakan detail komposisi (rule of thirds, framing)
                </label>
              </div>
            </div>
          </div>

          {/* Generate Buttons */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <div className="space-y-3">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
              >
                {isGenerating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Membuat Prompt...
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-5 h-5 mr-2" />
                    Generate Prompt
                  </>
                )}
              </button>

              <button
                onClick={handleGenerateSuggestions}
                disabled={isGeneratingSuggestions}
                className="w-full flex items-center justify-center px-6 py-3 border border-slate-300 dark:border-slate-600 text-base font-medium rounded-md text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
              >
                {isGeneratingSuggestions ? (
                  <>
                    <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin mr-2"></div>
                    Membuat Saran...
                  </>
                ) : (
                  <>
                    <RefreshIcon className="w-5 h-5 mr-2" />
                    Generate Suggestions
                  </>
                )}
              </button>
            </div>

          </div>
        </div>

        {/* Right Column - Results */}
        <div className="lg:col-span-2 space-y-6">
          {isGenerating && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <div className="text-center space-y-4">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-slate-600 dark:text-slate-400">
                  🤖 AI sedang membuat prompt gambar yang detail...
                </p>
                <p className="text-sm text-slate-500">
                  Menganalisis parameter → Menyesuaikan gaya → Menambahkan detail teknis
                </p>
              </div>
            </div>
          )}

          {generatedPrompt && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold">Generated Prompt</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => copyPrompt(generatedPrompt)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition"
                  >
                    <CopyIcon className="w-4 h-4" />
                    Copy
                  </button>
                  <button
                    onClick={() => downloadPrompt(generatedPrompt)}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    Download
                  </button>
                </div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                  {generatedPrompt}
                </p>
              </div>
            </div>
          )}

          {promptSuggestions.length > 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <h3 className="text-xl font-semibold mb-4">Prompt Suggestions</h3>
              <div className="space-y-3">
                {promptSuggestions.map((suggestion, index) => (
                  <div key={index} className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Suggestion {index + 1}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyPrompt(suggestion)}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Salin suggestion"
                        >
                          <CopyIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => downloadPrompt(suggestion)}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Unduh suggestion"
                        >
                          <DownloadIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 text-sm">
                      {suggestion}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isGenerating && !generatedPrompt && promptSuggestions.length === 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-12 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 text-center">
              <ImageIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                Belum Ada Prompt
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Pilih parameter dan klik "Generate Prompt" untuk membuat prompt gambar AI
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
