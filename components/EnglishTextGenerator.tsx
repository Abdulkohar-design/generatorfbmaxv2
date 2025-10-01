import React, { useState } from 'react';
import { generateEnglishText, translateText } from '../services/geminiService';
import { CopyIcon, DownloadIcon, SparklesIcon, TagIcon, RefreshIcon, TranslateIcon, GlobeIcon, UsersIcon, WandIcon } from './icons';
import { useToast } from './ToastProvider';

interface EnglishTextGeneratorProps {
  apiKey: string;
}

const TEXT_CATEGORIES = [
  { id: 'social_media', name: 'Social Media', description: 'Konten untuk platform sosial', emoji: '📱' },
  { id: 'marketing', name: 'Marketing', description: 'Konten pemasaran dan iklan', emoji: '📢' },
  { id: 'blog', name: 'Blog Post', description: 'Artikel blog dan website', emoji: '📝' },
  { id: 'email', name: 'Email', description: 'Email marketing dan komunikasi', emoji: '📧' },
  { id: 'presentation', name: 'Presentation', description: 'Presentasi dan slide', emoji: '📊' },
  { id: 'product', name: 'Product Description', description: 'Deskripsi produk dan layanan', emoji: '📦' },
  { id: 'news', name: 'News', description: 'Berita dan informasi', emoji: '📰' },
  { id: 'academic', name: 'Academic', description: 'Konten akademik dan penelitian', emoji: '🎓' }
];

const TEXT_TONES = [
  { id: 'professional', name: 'Professional', description: 'Formal dan profesional', emoji: '👔' },
  { id: 'casual', name: 'Casual', description: 'Santai dan friendly', emoji: '😊' },
  { id: 'persuasive', name: 'Persuasive', description: 'Meyakinkan dan persuasif', emoji: '💪' },
  { id: 'informative', name: 'Informative', description: 'Informatif dan edukatif', emoji: '📚' },
  { id: 'emotional', name: 'Emotional', description: 'Emosional dan menyentuh', emoji: '💝' },
  { id: 'humorous', name: 'Humorous', description: 'Lucu dan menghibur', emoji: '😂' }
];

const TEXT_LENGTHS = [
  { id: 'short', name: 'Short', description: '1-2 kalimat singkat', wordCount: '10-30 kata' },
  { id: 'medium', name: 'Medium', description: '2-3 paragraf', wordCount: '50-150 kata' },
  { id: 'long', name: 'Long', description: 'Artikel lengkap', wordCount: '200-500 kata' }
];

const TARGET_AUDIENCES = [
  { id: 'general', name: 'General', description: 'Audiens umum', emoji: '👥' },
  { id: 'business', name: 'Business', description: 'Profesional dan bisnis', emoji: '💼' },
  { id: 'youth', name: 'Youth', description: 'Generasi muda', emoji: '👦👧' },
  { id: 'academic', name: 'Academic', description: 'Akademik dan penelitian', emoji: '🎓' },
  { id: 'technical', name: 'Technical', description: 'Teknis dan spesifik', emoji: '⚙️' }
];

export const EnglishTextGenerator: React.FC<EnglishTextGeneratorProps> = ({ apiKey }) => {
  const [textCategory, setTextCategory] = useState<string>('social_media');
  const [textTone, setTextTone] = useState<string>('professional');
  const [textLength, setTextLength] = useState<string>('medium');
  const [targetAudience, setTargetAudience] = useState<string>('general');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [generatedTexts, setGeneratedTexts] = useState<any[]>([]);
  const [translationText, setTranslationText] = useState<string>('');
  const [translationResult, setTranslationResult] = useState<string>('');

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
      const texts = await generateEnglishText(
        {
          category: textCategory as any,
          tone: textTone as any,
          length: textLength as any,
          targetAudience,
          customPrompt: customPrompt.trim()
        },
        apiKey
      );
      
      setGeneratedTexts(texts);
      toast.success('Teks Inggris berhasil dihasilkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan teks Inggris.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTranslate = async () => {
    if (!apiKey || apiKey.trim() === '') {
      toast.error('API Key Gemini diperlukan untuk menggunakan fitur ini.');
      return;
    }

    if (!translationText.trim()) {
      toast.error('Silakan masukkan teks yang ingin diterjemahkan.');
      return;
    }

    setIsTranslating(true);
    setTranslationResult('');

    try {
      const result = await translateText(
        {
          text: translationText.trim(),
          targetLanguage: 'english'
        },
        apiKey
      );
      
      setTranslationResult(result);
      toast.success('Teks berhasil diterjemahkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menerjemahkan teks.');
    } finally {
      setIsTranslating(false);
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
    link.download = `english-text-${index + 1}-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Teks berhasil diunduh!');
  };

  const downloadAllTexts = () => {
    const allTexts = generatedTexts.map((text, index) => 
      `=== ENGLISH TEXT ${index + 1} ===\n${text.text}\n\n`
    ).join('');
    
    const blob = new Blob([allTexts], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `semua-english-texts-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Semua teks berhasil diunduh!');
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <GlobeIcon className="w-8 h-8 text-indigo-500" />
          English Text Generator
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Buat teks dalam bahasa Inggris yang profesional dan menarik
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

          {/* Text Tone */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <TranslateIcon className="w-5 h-5 text-blue-500" />
              Nada Teks
            </h3>
            <select
              value={textTone}
              onChange={(e) => setTextTone(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {TEXT_TONES.map((tone) => (
                <option key={tone.id} value={tone.id}>
                  {tone.emoji} {tone.name} - {tone.description}
                </option>
              ))}
            </select>
          </div>

          {/* Text Length */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <RefreshIcon className="w-5 h-5 text-green-500" />
              Panjang Teks
            </h3>
            <select
              value={textLength}
              onChange={(e) => setTextLength(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {TEXT_LENGTHS.map((length) => (
                <option key={length.id} value={length.id}>
                  {length.emoji} {length.name} - {length.description} ({length.wordCount})
                </option>
              ))}
            </select>
          </div>

          {/* Target Audience */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <UsersIcon className="w-5 h-5 text-indigo-500" />
              Target Audiens
            </h3>
            <select
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              {TARGET_AUDIENCES.map((audience) => (
                <option key={audience.id} value={audience.id}>
                  {audience.emoji} {audience.name} - {audience.description}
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
              placeholder="Contoh: Write about the benefits of sustainable living, Create a product description for a new smartphone, etc."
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
                  Generate English Text
                </>
              )}
            </button>

          </div>
        </div>

        {/* Right Column - Results */}
        <div className="lg:col-span-2 space-y-6">
          {/* Translation Section */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <TranslateIcon className="w-5 h-5 text-indigo-500" />
              Quick Translation
            </h3>
            <div className="space-y-4">
              <textarea
                value={translationText}
                onChange={(e) => setTranslationText(e.target.value)}
                placeholder="Masukkan teks dalam bahasa Indonesia untuk diterjemahkan ke bahasa Inggris..."
                rows={3}
                className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
              <button
                onClick={handleTranslate}
                disabled={isTranslating || !translationText.trim()}
                className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
              >
                {isTranslating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Menerjemahkan...
                  </>
                ) : (
                  <>
                    <TranslateIcon className="w-4 h-4 mr-2" />
                    Translate to English
                  </>
                )}
              </button>
              
              {translationResult && (
                <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-slate-600 dark:text-slate-400">Translation Result:</span>
                    <button
                      onClick={() => copyText(translationResult)}
                      className="p-1 text-slate-400 hover:text-indigo-500 transition"
                      title="Salin terjemahan"
                    >
                      <CopyIcon className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-slate-800 dark:text-slate-200">{translationResult}</p>
                </div>
              )}
            </div>
          </div>

          {isGenerating && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <div className="text-center space-y-4">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-slate-600 dark:text-slate-400">
                  🤖 AI sedang membuat teks dalam bahasa Inggris...
                </p>
                <p className="text-sm text-slate-500">
                  Menganalisis konteks → Menyesuaikan tone → Membuat teks profesional
                </p>
              </div>
            </div>
          )}

          {generatedTexts.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Generated English Texts</h3>
                <button
                  onClick={downloadAllTexts}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
                >
                  <DownloadIcon className="w-4 h-4" />
                  Download Semua
                </button>
              </div>

              <div className="space-y-4">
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

                    <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                      <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                        {text.text}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-4">
                      <span className="text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded">
                        {text.category}
                      </span>
                      <span className="text-xs bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 px-2 py-1 rounded">
                        {text.tone}
                      </span>
                      <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-1 rounded">
                        {text.length}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isGenerating && generatedTexts.length === 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-12 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 text-center">
              <GlobeIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                Belum Ada Teks Inggris
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Masukkan topik dan klik "Generate English Text" untuk membuat teks profesional
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
