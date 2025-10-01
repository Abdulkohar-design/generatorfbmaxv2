import React, { useState } from 'react';
import { generateQuotes, generateImageWithImagen } from '../services/geminiService';
import { CopyIcon, DownloadIcon, SparklesIcon, QuoteIcon, HeartIcon, LightbulbIcon, TagIcon, RefreshIcon, ImageIcon } from './icons';
import { useToast } from './ToastProvider';
import { ApiKeyNotice } from './ApiKeyNotice';

interface QuotesGeneratorProps {
  apiKey: string;
}

const QUOTE_CATEGORIES = [
  { id: 'motivation', name: 'Motivasi', description: 'Kutipan motivasi dan inspirasi', emoji: '💪' },
  { id: 'success', name: 'Kesuksesan', description: 'Kutipan tentang kesuksesan', emoji: '🏆' },
  { id: 'love', name: 'Cinta', description: 'Kutipan tentang cinta dan hubungan', emoji: '💕' },
  { id: 'life', name: 'Kehidupan', description: 'Kutipan tentang kehidupan', emoji: '🌟' },
  { id: 'wisdom', name: 'Kebijaksanaan', description: 'Kutipan bijak dan filosofis', emoji: '🧠' },
  { id: 'happiness', name: 'Kebahagiaan', description: 'Kutipan tentang kebahagiaan', emoji: '😊' },
  { id: 'friendship', name: 'Persahabatan', description: 'Kutipan tentang persahabatan', emoji: '👥' },
  { id: 'dreams', name: 'Mimpi', description: 'Kutipan tentang mimpi dan harapan', emoji: '✨' },
  { id: 'struggle', name: 'Perjuangan', description: 'Kutipan tentang perjuangan', emoji: '🔥' },
  { id: 'gratitude', name: 'Rasa Syukur', description: 'Kutipan tentang rasa syukur', emoji: '🙏' }
];

const QUOTE_STYLES = [
  { id: 'short', name: 'Pendek', description: '1-2 kalimat singkat', emoji: '📝' },
  { id: 'medium', name: 'Sedang', description: '2-3 kalimat', emoji: '📄' },
  { id: 'long', name: 'Panjang', description: '3-4 kalimat', emoji: '📜' }
];

const QUOTE_TONES = [
  { id: 'inspirational', name: 'Inspiratif', description: 'Menginspirasi dan memotivasi', emoji: '🌟' },
  { id: 'philosophical', name: 'Filosofis', description: 'Mendalam dan bijak', emoji: '🤔' },
  { id: 'emotional', name: 'Emosional', description: 'Menyentuh hati', emoji: '💝' },
  { id: 'humorous', name: 'Humoris', description: 'Lucu dan menghibur', emoji: '😄' },
  { id: 'serious', name: 'Serius', description: 'Formal dan profesional', emoji: '🎭' },
  { id: 'poetic', name: 'Puitis', description: 'Indah dan berima', emoji: '🎨' }
];

const QUOTE_LANGUAGES = [
  { id: 'indonesian', name: 'Bahasa Indonesia', description: 'Kutipan dalam bahasa Indonesia', emoji: '🇮🇩' },
  { id: 'english', name: 'English', description: 'Kutipan dalam bahasa Inggris', emoji: '🇺🇸' },
  { id: 'bilingual', name: 'Bilingual', description: 'Kutipan dalam dua bahasa', emoji: '🌍' }
];

export const QuotesGenerator: React.FC<QuotesGeneratorProps> = ({ apiKey }) => {
  const [category, setCategory] = useState<string>('motivation');
  const [style, setStyle] = useState<string>('medium');
  const [tone, setTone] = useState<string>('inspirational');
  const [language, setLanguage] = useState<string>('indonesian');
  const [customTopic, setCustomTopic] = useState<string>('');
  const [includeAuthor, setIncludeAuthor] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isGeneratingVariations, setIsGeneratingVariations] = useState<boolean>(false);
  const [isGeneratingImages, setIsGeneratingImages] = useState<boolean>(false);
  const [generatedQuotes, setGeneratedQuotes] = useState<any[]>([]);

  const toast = useToast();

  const handleGenerate = async () => {
    if (!apiKey || apiKey.trim() === '') {
      toast.error('API Key Gemini diperlukan untuk menggunakan fitur ini.');
      return;
    }

    setIsGenerating(true);
    setGeneratedQuotes([]);

    try {
      console.log('Generating quotes with settings:', {
        category: category,
        style: style,
        tone: tone,
        language: language,
        customTopic: customTopic.trim() || undefined,
        includeAuthor
      });
      
      const quotes = await generateQuotes(
        {
          category: category,
          style: style,
          tone: tone,
          language: language,
          customTopic: customTopic.trim() || undefined,
          includeAuthor
        },
        apiKey
      );
      
      setGeneratedQuotes(quotes);
      toast.success('Kutipan inspiratif berhasil dihasilkan!');
      
      // Langsung generate gambar setelah kutipan berhasil
      await generateQuoteImages(quotes);
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan kutipan.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateVariations = async () => {
    if (!apiKey || generatedQuotes.length === 0) return;

    setIsGeneratingVariations(true);
    try {
      const variations = await generateQuotes(
        {
          category: category as any,
          style: style as any,
          tone: tone as any,
          language: language as any,
          customTopic: customTopic.trim() || undefined,
          includeAuthor
        },
        apiKey
      );
      
      setGeneratedQuotes(prev => [...prev, ...variations]);
      toast.success('Variasi kutipan berhasil dihasilkan!');
    } catch (error: any) {
      toast.error('Gagal menghasilkan variasi kutipan.');
    } finally {
      setIsGeneratingVariations(false);
    }
  };

  const copyQuote = (quote: string) => {
    navigator.clipboard.writeText(quote);
    toast.success('Kutipan berhasil disalin!');
  };

  const generateQuoteImages = async (quotesToProcess?: any[]) => {
    const quotes = quotesToProcess || generatedQuotes;
    
    if (!apiKey || apiKey.trim() === '') {
      toast.error('API Key Gemini diperlukan untuk menggunakan fitur ini.');
      return;
    }

    if (quotes.length === 0) {
      toast.error('Silakan generate kutipan terlebih dahulu.');
      return;
    }

    console.log('Starting image generation for', quotes.length, 'quotes in', language, 'language');
    setIsGeneratingImages(true);
    try {
      const updatedQuotes = [...quotes];
      
      for (let i = 0; i < updatedQuotes.length; i++) {
        const quote = updatedQuotes[i];
        const imagePrompt = `Create a beautiful quote image with the following specifications:
        
QUOTE: "${quote.quote}"
AUTHOR: ${quote.author ? `- ${quote.author}` : ''}
LANGUAGE: ${language}

DESIGN REQUIREMENTS:
- Style: Modern, clean, and elegant typography
- Layout: Vertical orientation (9:16 aspect ratio) 
- Background: Beautiful gradient or subtle pattern that complements the text
- Colors: Professional and inspiring color scheme that enhances readability
- Typography: Bold, readable font for the quote (${language === 'indonesian' ? 'Indonesian font style' : 'English font style'})
- Author: Smaller, elegant font for attribution, positioned below the quote with proper spacing
- Spacing: Generous padding around text, no text overlapping
- Visual elements: Subtle decorative elements or icons related to the quote theme
- Text positioning: Center the text with proper margins, ensure text is never cut off or overlapped
- Quote layout: If quote is long, break it into multiple lines with proper line spacing
- Author positioning: Always place author name below the quote with clear separation

TECHNICAL SPECS:
- High resolution (at least 1080x1920)
- Clean, minimalist design
- Text should be clearly readable with high contrast
- Professional appearance suitable for social media
- No watermarks or additional text beyond the quote and author
- Ensure text is the main focus, background elements should not interfere with readability
- Author name should never overlap with quote text`;

        try {
          const imageUrl = await generateImageWithImagen(imagePrompt, '9:16', apiKey);
          updatedQuotes[i] = { ...quote, imageUrl };
        } catch (error) {
          console.error(`Error generating image for quote ${i + 1}:`, error);
        }
      }
      
      setGeneratedQuotes(updatedQuotes);
      toast.success('Gambar kutipan berhasil dihasilkan!');
    } catch (error: any) {
      toast.error('Gagal menghasilkan gambar kutipan.');
    } finally {
      setIsGeneratingImages(false);
    }
  };

  const downloadQuote = (quote: string, index: number) => {
    const blob = new Blob([quote], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kutipan-${index + 1}-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Kutipan berhasil diunduh!');
  };

  const downloadAllQuotes = () => {
    const allQuotes = generatedQuotes.map((quote, index) => 
      `=== KUTIPAN ${index + 1} ===\n${quote.quote}\n${quote.author ? `- ${quote.author}` : ''}\n\n`
    ).join('');
    
    const blob = new Blob([allQuotes], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `semua-kutipan-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Semua kutipan berhasil diunduh!');
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <QuoteIcon className="w-8 h-8 text-indigo-500" />
          Generator Kutipan
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Buat kutipan inspiratif dan motivasi untuk berbagai keperluan konten
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Settings */}
        <div className="space-y-6">
          {/* Category */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <HeartIcon className="w-5 h-5 text-pink-500" />
              Kategori Kutipan
            </h3>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              {QUOTE_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.emoji} {cat.name} - {cat.description}
                </option>
              ))}
            </select>
          </div>

          {/* Style */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <TagIcon className="w-5 h-5 text-blue-500" />
              Gaya Kutipan
            </h3>
            <select
              value={style}
              onChange={(e) => setStyle(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {QUOTE_STYLES.map((styleOption) => (
                <option key={styleOption.id} value={styleOption.id}>
                  {styleOption.emoji} {styleOption.name} - {styleOption.description}
                </option>
              ))}
            </select>
          </div>

          {/* Tone */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <LightbulbIcon className="w-5 h-5 text-yellow-500" />
              Nada Kutipan
            </h3>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            >
              {QUOTE_TONES.map((toneOption) => (
                <option key={toneOption.id} value={toneOption.id}>
                  {toneOption.emoji} {toneOption.name} - {toneOption.description}
                </option>
              ))}
            </select>
          </div>

          {/* Language */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <QuoteIcon className="w-5 h-5 text-green-500" />
              Bahasa
            </h3>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {QUOTE_LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.emoji} {lang.name} - {lang.description}
                </option>
              ))}
            </select>
          </div>

          {/* Custom Topic */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3">Topik Kustom (Opsional)</h3>
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="Contoh: kesuksesan, cinta, perjuangan, dll."
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          {/* Additional Options */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3">Opsi Tambahan</h3>
            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="includeAuthor"
                  checked={includeAuthor}
                  onChange={(e) => setIncludeAuthor(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="includeAuthor" className="ml-2 block text-sm text-slate-700 dark:text-slate-300">
                  Sertakan nama penulis "vdmax"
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
                    Membuat Kutipan...
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-5 h-5 mr-2" />
                    Generate Kutipan
                  </>
                )}
              </button>

              {generatedQuotes.length > 0 && (
                <button
                  onClick={handleGenerateVariations}
                  disabled={isGeneratingVariations}
                  className="w-full flex items-center justify-center px-6 py-3 border border-slate-300 dark:border-slate-600 text-base font-medium rounded-md text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
                >
                  {isGeneratingVariations ? (
                    <>
                      <div className="w-5 h-5 border-2 border-slate-400 border-t-transparent rounded-full animate-spin mr-2"></div>
                      Membuat Variasi...
                    </>
                  ) : (
                    <>
                      <RefreshIcon className="w-5 h-5 mr-2" />
                      Tambah Variasi
                    </>
                  )}
                </button>
              )}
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
                  🤖 AI sedang membuat kutipan inspiratif...
                </p>
                <p className="text-sm text-slate-500">
                  Menganalisis kategori → Menyesuaikan tone → Membuat kutipan yang bermakna
                </p>
              </div>
            </div>
          )}

          {generatedQuotes.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Generated Quotes</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => generateQuoteImages()}
                    disabled={isGeneratingImages}
                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 text-white text-sm rounded-lg hover:bg-purple-700 disabled:bg-slate-400 transition"
                  >
                    {isGeneratingImages ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Generating Images...
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-4 h-4" />
                        🎨 Generate Images
                      </>
                    )}
                  </button>
                  <button
                    onClick={downloadAllQuotes}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    Download Semua
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {generatedQuotes.map((quote, index) => (
                  <div key={index} className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                    <div className="flex items-start justify-between mb-4">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Kutipan {index + 1}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyQuote(quote.quote)}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Salin kutipan"
                        >
                          <CopyIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => downloadQuote(quote.quote, index)}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Unduh kutipan"
                        >
                          <DownloadIcon className="w-4 h-4" />
                        </button>
                        {quote.imageUrl && (
                          <button
                            onClick={() => {
                              const link = document.createElement('a');
                              link.href = quote.imageUrl;
                              link.download = `quote-image-${index + 1}.png`;
                              link.click();
                              toast.success('Gambar kutipan berhasil diunduh!');
                            }}
                            className="p-1 text-slate-400 hover:text-purple-500 transition"
                            title="Unduh gambar kutipan"
                          >
                            <ImageIcon className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      {quote.imageUrl ? (
                        <div className="space-y-4">
                          {/* Gambar kutipan */}
                          <div className="w-full max-w-sm mx-auto">
                            <img 
                              src={quote.imageUrl} 
                              alt={`Quote ${index + 1}`}
                              className="w-full h-auto rounded-lg shadow-lg border border-slate-200 dark:border-slate-600"
                            />
                          </div>
                          
                          {/* Teks kutipan terpisah */}
                          <div className="p-4 bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-700 dark:to-slate-800 rounded-lg border border-slate-200 dark:border-slate-600">
                            <div className="text-center">
                              <p className="text-slate-800 dark:text-slate-200 text-lg italic leading-relaxed mb-3">
                                "{quote.quote}"
                              </p>
                              {quote.author && includeAuthor && (
                                <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">
                                  — {quote.author}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                          <div className="text-center">
                            <p className="text-slate-800 dark:text-slate-200 text-lg italic leading-relaxed mb-3">
                              "{quote.quote}"
                            </p>
                            {quote.author && includeAuthor && (
                              <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">
                                — {quote.author}
                              </p>
                            )}
                          </div>
                        </div>
                      )}


                      {quote.category && (
                        <div className="flex flex-wrap gap-2">
                          <span className="text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded">
                            {quote.category}
                          </span>
                          <span className="text-xs bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 px-2 py-1 rounded">
                            {quote.tone}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isGenerating && generatedQuotes.length === 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-12 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 text-center">
              <QuoteIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                Belum Ada Kutipan
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Pilih kategori dan klik "Generate Kutipan" untuk membuat kutipan inspiratif
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
