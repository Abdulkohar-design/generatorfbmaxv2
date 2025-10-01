import React, { useState } from 'react';
import { generateTextForImage } from '../services/geminiService';
import { CopyIcon, DownloadIcon, SparklesIcon, ImageToVideoIcon, TagIcon, RefreshIcon, PaletteIcon, WandIcon } from './icons';
import { useToast } from './ToastProvider';

interface TextForImageGeneratorProps {
  apiKey: string;
}

const TEXT_CATEGORIES = [
  { id: 'quote', name: 'Quote', description: 'Kutipan inspiratif', emoji: '💬' },
  { id: 'motivation', name: 'Motivation', description: 'Teks motivasi', emoji: '💪' },
  { id: 'announcement', name: 'Announcement', description: 'Pengumuman', emoji: '📢' },
  { id: 'promotion', name: 'Promotion', description: 'Promosi produk', emoji: '🎯' },
  { id: 'event', name: 'Event', description: 'Acara dan kegiatan', emoji: '📅' },
  { id: 'tutorial', name: 'Tutorial', description: 'Panduan dan tips', emoji: '📚' },
  { id: 'story', name: 'Story', description: 'Cerita dan narasi', emoji: '📖' },
  { id: 'fact', name: 'Fact', description: 'Fakta dan informasi', emoji: 'ℹ️' }
];

const TEXT_STYLES = [
  { id: 'minimalist', name: 'Minimalist', description: 'Sederhana dan clean', emoji: '⚪' },
  { id: 'bold', name: 'Bold', description: 'Tebal dan mencolok', emoji: '🔥' },
  { id: 'elegant', name: 'Elegant', description: 'Elegan dan klasik', emoji: '✨' },
  { id: 'modern', name: 'Modern', description: 'Modern dan trendy', emoji: '🚀' },
  { id: 'vintage', name: 'Vintage', description: 'Vintage dan retro', emoji: '📻' },
  { id: 'playful', name: 'Playful', description: 'Lucu dan fun', emoji: '😄' }
];

const TEXT_LENGTHS = [
  { id: 'short', name: 'Short', description: '1-2 kalimat singkat', wordCount: '5-15 kata' },
  { id: 'medium', name: 'Medium', description: '2-3 kalimat', wordCount: '15-30 kata' },
  { id: 'long', name: 'Long', description: '3-4 kalimat', wordCount: '30-50 kata' }
];

const TEXT_POSITIONS = [
  { id: 'center', name: 'Center', description: 'Tengah gambar' },
  { id: 'top', name: 'Top', description: 'Atas gambar' },
  { id: 'bottom', name: 'Bottom', description: 'Bawah gambar' },
  { id: 'left', name: 'Left', description: 'Kiri gambar' },
  { id: 'right', name: 'Right', description: 'Kanan gambar' }
];

const BACKGROUND_STYLES = [
  { id: 'solid', name: 'Solid Color', description: 'Warna solid' },
  { id: 'gradient', name: 'Gradient', description: 'Gradien warna' },
  { id: 'transparent', name: 'Transparent', description: 'Transparan' },
  { id: 'blur', name: 'Blur', description: 'Blur background' },
  { id: 'pattern', name: 'Pattern', description: 'Pola dan tekstur' }
];

export const TextForImageGenerator: React.FC<TextForImageGeneratorProps> = ({ apiKey }) => {
  const [textCategory, setTextCategory] = useState<string>('quote');
  const [textStyle, setTextStyle] = useState<string>('minimalist');
  const [textLength, setTextLength] = useState<string>('short');
  const [textPosition, setTextPosition] = useState<string>('center');
  const [backgroundStyle, setBackgroundStyle] = useState<string>('solid');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedTexts, setGeneratedTexts] = useState<any[]>([]);

  const toast = useToast();

  const handleGenerate = async () => {
    if (!apiKey || apiKey.trim() === '') {
      toast.error('API Key Gemini diperlukan untuk menggunakan fitur ini.');
      return;
    }

    if (!customPrompt.trim()) {
      toast.error('Silakan masukkan topik atau konteks untuk teks yang ingin dibuat.');
      return;
    }

    setIsGenerating(true);
    setGeneratedTexts([]);

    try {
      const texts = await generateTextForImage(
        textCategory as any,
        apiKey
      );
      
      setGeneratedTexts(texts);
      toast.success('Teks untuk gambar berhasil dihasilkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan teks untuk gambar.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Teks berhasil disalin!');
  };

  const downloadText = (text: string, index: number) => {
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `text-for-image-${index + 1}-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Teks berhasil diunduh!');
  };

  const downloadAllTexts = () => {
    const allTexts = generatedTexts.map((text, index) => 
      `=== TEXT FOR IMAGE ${index + 1} ===\n${text.text}\n\n`
    ).join('');
    
    const blob = new Blob([allTexts], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `semua-text-for-image-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Semua teks berhasil diunduh!');
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <ImageToVideoIcon className="w-8 h-8 text-indigo-500" />
          Text for Image Generator
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Buat teks yang cocok untuk overlay pada gambar dan konten visual
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Settings */}
        <div className="space-y-6">
          {/* Text Category */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <TagIcon className="w-5 h-5 text-purple-500" />
              Kategori Teks
            </h3>
            <select
              value={textCategory}
              onChange={(e) => setTextCategory(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {TEXT_CATEGORIES.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.emoji} {category.name} - {category.description}
                </option>
              ))}
            </select>
          </div>

          {/* Text Style */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <PaletteIcon className="w-5 h-5 text-blue-500" />
              Gaya Teks
            </h3>
            <select
              value={textStyle}
              onChange={(e) => setTextStyle(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {TEXT_STYLES.map((style) => (
                <option key={style.id} value={style.id}>
                  {style.emoji} {style.name} - {style.description}
                </option>
              ))}
            </select>
          </div>

          {/* Text Length */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <WandIcon className="w-5 h-5 text-green-500" />
              Panjang Teks
            </h3>
            <select
              value={textLength}
              onChange={(e) => setTextLength(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {TEXT_LENGTHS.map((length) => (
                <option key={length.id} value={length.id}>
                  {length.name} - {length.description} ({length.wordCount})
                </option>
              ))}
            </select>
          </div>

          {/* Text Position */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <ImageToVideoIcon className="w-5 h-5 text-yellow-500" />
              Posisi Teks
            </h3>
            <select
              value={textPosition}
              onChange={(e) => setTextPosition(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            >
              {TEXT_POSITIONS.map((position) => (
                <option key={position.id} value={position.id}>
                  {position.name} - {position.description}
                </option>
              ))}
            </select>
          </div>

          {/* Background Style */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <RefreshIcon className="w-5 h-5 text-pink-500" />
              Gaya Background
            </h3>
            <select
              value={backgroundStyle}
              onChange={(e) => setBackgroundStyle(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              {BACKGROUND_STYLES.map((bgStyle) => (
                <option key={bgStyle.id} value={bgStyle.id}>
                  {bgStyle.name} - {bgStyle.description}
                </option>
              ))}
            </select>
          </div>

          {/* Custom Prompt */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <WandIcon className="w-5 h-5 text-purple-500" />
              Topik/Konteks
            </h3>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Contoh: Motivasi untuk memulai hari, Promosi produk baru, Kutipan tentang kesuksesan, dll."
              rows={3}
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          {/* Generate Button */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !customPrompt.trim()}
              className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Membuat Teks...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Generate Text for Image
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
                  🤖 AI sedang membuat teks untuk gambar...
                </p>
                <p className="text-sm text-slate-500">
                  Menganalisis konteks → Menyesuaikan gaya → Membuat teks yang menarik
                </p>
              </div>
            </div>
          )}

          {generatedTexts.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Generated Texts for Image</h3>
                <button
                  onClick={downloadAllTexts}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
                >
                  <DownloadIcon className="w-4 h-4" />
                  Download Semua
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {generatedTexts.map((text, index) => (
                  <div key={index} className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                    <div className="flex items-start justify-between mb-4">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Text {index + 1}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyText(text.text)}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Salin teks"
                        >
                          <CopyIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => downloadText(text.text, index)}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Unduh teks"
                        >
                          <DownloadIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                        <p className="text-slate-800 dark:text-slate-200 text-center font-medium whitespace-pre-line">
                          {typeof text === 'string' ? text : text.text}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded">
                          {textCategory}
                        </span>
                        <span className="text-xs bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 px-2 py-1 rounded">
                          {textStyle}
                        </span>
                        <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-1 rounded">
                          {textPosition}
                        </span>
                        <span className="text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 px-2 py-1 rounded">
                          {backgroundStyle}
                        </span>
                      </div>

                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isGenerating && generatedTexts.length === 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-12 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 text-center">
              <ImageToVideoIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                Belum Ada Teks untuk Gambar
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Masukkan topik dan klik "Generate Text for Image" untuk membuat teks yang menarik
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
