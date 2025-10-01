import React, { useState } from 'react';
import { generateReactionCaption } from '../services/geminiService';
import type { ReactionStyle, OutputLength } from '../types';
import { CopyIcon, DownloadIcon, SparklesIcon, ChatBubbleIcon, HeartIcon, UsersIcon, ClockIcon, TagIcon, RefreshIcon } from './icons';
import { useToast } from './ToastProvider';
import { ApiKeyNotice } from './ApiKeyNotice';

interface ReactionCaptionGeneratorProps {
  apiKey: string;
}

const REACTION_STYLES: { value: ReactionStyle; label: string; description: string; emoji: string }[] = [
  { value: 'emotional', label: 'Emosional', description: 'Caption yang menyentuh hati', emoji: '💝' },
  { value: 'humorous', label: 'Humoris', description: 'Caption yang lucu dan menghibur', emoji: '😄' },
  { value: 'motivational', label: 'Motivasi', description: 'Caption yang memotivasi', emoji: '💪' },
  { value: 'grateful', label: 'Bersyukur', description: 'Caption penuh rasa syukur', emoji: '🙏' },
  { value: 'reflective', label: 'Reflektif', description: 'Caption yang mendalam', emoji: '🤔' },
  { value: 'inspiring', label: 'Menginspirasi', description: 'Caption yang menginspirasi', emoji: '✨' },
  { value: 'casual', label: 'Santai', description: 'Caption yang santai dan friendly', emoji: '😊' },
  { value: 'dramatic', label: 'Dramatis', description: 'Caption yang dramatis', emoji: '🎭' }
];

const OUTPUT_LENGTHS: { value: OutputLength; label: string; description: string; wordCount: string }[] = [
  { value: 'short', label: 'Pendek', description: '1-2 kalimat singkat', wordCount: '10-20 kata' },
  { value: 'medium', label: 'Sedang', description: '2-3 kalimat', wordCount: '20-40 kata' },
  { value: 'long', label: 'Panjang', description: '3-4 kalimat', wordCount: '40-60 kata' }
];

const CONTENT_TYPES = [
  { id: 'personal', name: 'Personal', emoji: '👤', description: 'Cerita pribadi dan pengalaman' },
  { id: 'family', name: 'Keluarga', emoji: '👨‍👩‍👧‍👦', description: 'Tentang keluarga dan hubungan' },
  { id: 'work', name: 'Pekerjaan', emoji: '💼', description: 'Tentang karier dan pekerjaan' },
  { id: 'health', name: 'Kesehatan', emoji: '🏥', description: 'Tentang kesehatan dan lifestyle' },
  { id: 'travel', name: 'Travel', emoji: '✈️', description: 'Tentang perjalanan dan petualangan' },
  { id: 'food', name: 'Makanan', emoji: '🍽️', description: 'Tentang makanan dan kuliner' },
  { id: 'hobby', name: 'Hobi', emoji: '🎨', description: 'Tentang hobi dan minat' },
  { id: 'achievement', name: 'Pencapaian', emoji: '🏆', description: 'Tentang prestasi dan kesuksesan' }
];

export const ReactionCaptionGenerator: React.FC<ReactionCaptionGeneratorProps> = ({ apiKey }) => {
  const [reactionStyle, setReactionStyle] = useState<ReactionStyle>('emotional');
  const [outputLength, setOutputLength] = useState<OutputLength>('medium');
  const [contentType, setContentType] = useState<string>('personal');
  const [includeHashtags, setIncludeHashtags] = useState<boolean>(true);
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedCaptions, setGeneratedCaptions] = useState<string[]>([]);
  const [isGeneratingVariations, setIsGeneratingVariations] = useState<boolean>(false);

  const toast = useToast();

  const handleGenerate = async () => {
    if (!apiKey || apiKey.trim() === '') {
      toast.error('API Key Gemini diperlukan untuk menggunakan fitur ini.');
      return;
    }

    if (!customPrompt.trim()) {
      toast.error('Silakan masukkan konteks atau topik untuk caption.');
      return;
    }

    setIsGenerating(true);
    setGeneratedCaptions([]);

    try {
      const captions = await generateReactionCaption(
        {
          style: reactionStyle,
          length: outputLength,
          includeHashtags,
          customPrompt: customPrompt.trim()
        },
        apiKey
      );
      
      setGeneratedCaptions(captions);
      toast.success('Caption reaksi berhasil dihasilkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan caption reaksi.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateVariations = async () => {
    if (!apiKey || generatedCaptions.length === 0) return;

    setIsGeneratingVariations(true);
    try {
      const variations = await generateReactionCaption(
        {
          style: reactionStyle,
          length: outputLength,
          includeHashtags,
          customPrompt: customPrompt.trim()
        },
        apiKey
      );
      
      setGeneratedCaptions(prev => [...prev, ...variations]);
      toast.success('Variasi caption berhasil dihasilkan!');
    } catch (error: any) {
      toast.error('Gagal menghasilkan variasi caption.');
    } finally {
      setIsGeneratingVariations(false);
    }
  };

  const copyCaption = (caption: string) => {
    navigator.clipboard.writeText(caption);
    toast.success('Caption berhasil disalin!');
  };

  const downloadCaption = (caption: string, index: number) => {
    const blob = new Blob([caption], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `caption-reaksi-${index + 1}-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Caption berhasil diunduh!');
  };

  const downloadAllCaptions = () => {
    const allCaptions = generatedCaptions.join('\n\n---\n\n');
    const blob = new Blob([allCaptions], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `semua-caption-reaksi-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Semua caption berhasil diunduh!');
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <ChatBubbleIcon className="w-8 h-8 text-indigo-500" />
          Caption Reaksi Generator
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Buat caption reaksi yang emosional dan menarik untuk konten Facebook
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Settings */}
        <div className="space-y-6">
          {/* Reaction Style */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <HeartIcon className="w-5 h-5 text-pink-500" />
              Gaya Reaksi
            </h3>
            <select
              value={reactionStyle}
              onChange={(e) => setReactionStyle(e.target.value as ReactionStyle)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              {REACTION_STYLES.map((style) => (
                <option key={style.value} value={style.value}>
                  {style.emoji} {style.label} - {style.description}
                </option>
              ))}
            </select>
          </div>

          {/* Content Type */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <UsersIcon className="w-5 h-5 text-blue-500" />
              Jenis Konten
            </h3>
            <select
              value={contentType}
              onChange={(e) => setContentType(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {CONTENT_TYPES.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.emoji} {type.name} - {type.description}
                </option>
              ))}
            </select>
          </div>

          {/* Output Length */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <ClockIcon className="w-5 h-5 text-green-500" />
              Panjang Caption
            </h3>
            <select
              value={outputLength}
              onChange={(e) => setOutputLength(e.target.value as OutputLength)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {OUTPUT_LENGTHS.map((length) => (
                <option key={length.value} value={length.value}>
                  {length.label} - {length.description} ({length.wordCount})
                </option>
              ))}
            </select>
          </div>

          {/* Custom Prompt */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3">Konteks Caption</h3>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Contoh: Hari ini aku belajar bahwa kesabaran adalah kunci kesuksesan. Setelah berbulan-bulan berjuang, akhirnya aku berhasil mencapai target yang diinginkan..."
              rows={4}
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          {/* Additional Options */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3">Opsi Tambahan</h3>
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="includeHashtags"
                  checked={includeHashtags}
                  onChange={(e) => setIncludeHashtags(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="includeHashtags" className="ml-2 block text-sm text-slate-700 dark:text-slate-300">
                  Sertakan hashtag yang relevan
                </label>
              </div>
            </div>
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
                  Membuat Caption...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Generate Caption Reaksi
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
                  🤖 AI sedang membuat caption reaksi yang emosional...
                </p>
                <p className="text-sm text-slate-500">
                  Menganalisis konteks → Menyesuaikan gaya → Menambahkan elemen emosional
                </p>
              </div>
            </div>
          )}

          {generatedCaptions.length > 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold">Generated Captions</h3>
                <div className="flex gap-2">
                  <button
                    onClick={handleGenerateVariations}
                    disabled={isGeneratingVariations}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:bg-slate-400 transition"
                  >
                    {isGeneratingVariations ? (
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <RefreshIcon className="w-4 h-4" />
                    )}
                    Tambah Variasi
                  </button>
                  <button
                    onClick={downloadAllCaptions}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    Download Semua
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {generatedCaptions.map((caption, index) => (
                  <div key={index} className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Caption {index + 1}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyCaption(caption)}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Salin caption"
                        >
                          <CopyIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => downloadCaption(caption, index)}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Unduh caption"
                        >
                          <DownloadIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                      {caption}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isGenerating && generatedCaptions.length === 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-12 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 text-center">
              <ChatBubbleIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                Belum Ada Caption
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Masukkan konteks dan klik "Generate Caption Reaksi" untuk membuat caption yang menarik
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
