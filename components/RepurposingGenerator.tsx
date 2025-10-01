import React, { useState } from 'react';
import { generateRepurposingIdeas } from '../services/geminiService';
import { CopyIcon, DownloadIcon, SparklesIcon, ShareIcon, InstagramIcon, TikTokIcon, FacebookIcon, XIcon, LinkedInIcon, YouTubeIcon, PinterestIcon } from './icons';
import { useToast } from './ToastProvider';
import { ApiKeyNotice } from './ApiKeyNotice';

interface RepurposingGeneratorProps {
  apiKey: string;
}

const PLATFORMS = [
  { id: 'facebook', name: 'Facebook', icon: FacebookIcon, color: 'bg-blue-600', description: 'Post, Stories, Reels' },
  { id: 'instagram', name: 'Instagram', icon: InstagramIcon, color: 'bg-gradient-to-r from-purple-500 to-pink-500', description: 'Feed, Stories, Reels, IGTV' },
  { id: 'tiktok', name: 'TikTok', icon: TikTokIcon, color: 'bg-black', description: 'Short videos, trending content' },
  { id: 'youtube', name: 'YouTube', icon: YouTubeIcon, color: 'bg-red-600', description: 'Long-form videos, Shorts' },
  { id: 'twitter', name: 'Twitter/X', icon: XIcon, color: 'bg-black', description: 'Tweets, threads, spaces' },
  { id: 'linkedin', name: 'LinkedIn', icon: LinkedInIcon, color: 'bg-blue-700', description: 'Professional posts, articles' },
  { id: 'pinterest', name: 'Pinterest', icon: PinterestIcon, color: 'bg-red-500', description: 'Pins, boards, ideas' }
];

const CONTENT_TYPES = [
  { id: 'blog_post', name: 'Blog Post', description: 'Artikel panjang dan mendalam', emoji: '📝' },
  { id: 'social_media', name: 'Social Media', description: 'Konten untuk platform sosial', emoji: '📱' },
  { id: 'video', name: 'Video', description: 'Konten video dan visual', emoji: '🎥' },
  { id: 'podcast', name: 'Podcast', description: 'Konten audio dan diskusi', emoji: '🎙️' },
  { id: 'infographic', name: 'Infographic', description: 'Visual data dan informasi', emoji: '📊' },
  { id: 'newsletter', name: 'Newsletter', description: 'Email marketing dan update', emoji: '📧' },
  { id: 'webinar', name: 'Webinar', description: 'Presentasi online dan edukasi', emoji: '💻' },
  { id: 'ebook', name: 'E-book', description: 'Dokumen digital dan guide', emoji: '📚' }
];

const REPURPOSING_STRATEGIES = [
  { id: 'adapt', name: 'Adapt', description: 'Sesuaikan format dan gaya untuk platform', emoji: '🔄' },
  { id: 'extract', name: 'Extract', description: 'Ambil poin-poin penting untuk konten singkat', emoji: '✂️' },
  { id: 'expand', name: 'Expand', description: 'Kembangkan menjadi konten yang lebih detail', emoji: '📈' },
  { id: 'reformat', name: 'Reformat', description: 'Ubah format (text ke video, dll)', emoji: '🎨' },
  { id: 'series', name: 'Series', description: 'Buat seri konten dari satu topik', emoji: '📺' },
  { id: 'update', name: 'Update', description: 'Update dengan informasi terbaru', emoji: '🆕' }
];

export const RepurposingGenerator: React.FC<RepurposingGeneratorProps> = ({ apiKey }) => {
  const [originalContent, setOriginalContent] = useState<string>('');
  const [contentType, setContentType] = useState<string>('blog_post');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['facebook', 'instagram']);
  const [strategy, setStrategy] = useState<string>('adapt');
  const [targetAudience, setTargetAudience] = useState<string>('general');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [repurposingIdeas, setRepurposingIdeas] = useState<any[]>([]);

  const toast = useToast();

  const handlePlatformToggle = (platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId) 
        ? prev.filter(id => id !== platformId)
        : [...prev, platformId]
    );
  };

  const handleGenerate = async () => {
    if (!apiKey || apiKey.trim() === '') {
      toast.error('API Key Gemini diperlukan untuk menggunakan fitur ini.');
      return;
    }

    if (!originalContent.trim()) {
      toast.error('Silakan masukkan konten asli yang ingin di-repurpose.');
      return;
    }

    if (selectedPlatforms.length === 0) {
      toast.error('Pilih minimal satu platform untuk repurposing.');
      return;
    }

    setIsGenerating(true);
    setRepurposingIdeas([]);

    try {
      const ideas = await generateRepurposingIdeas(
        {
          originalContent: originalContent.trim(),
          contentType,
          platforms: selectedPlatforms,
          strategy,
          targetAudience
        },
        apiKey
      );
      
      setRepurposingIdeas(ideas);
      toast.success('Ide repurposing berhasil dihasilkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan ide repurposing.');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyIdea = (idea: string) => {
    navigator.clipboard.writeText(idea);
    toast.success('Ide berhasil disalin!');
  };

  const downloadIdea = (idea: string, platform: string) => {
    const blob = new Blob([idea], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `repurposing-${platform}-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Ide berhasil diunduh!');
  };

  const downloadAllIdeas = () => {
    const allIdeas = repurposingIdeas.map((idea, index) => 
      `=== ${idea.platform.toUpperCase()} - ${idea.title} ===\n${idea.idea}\n\n`
    ).join('');
    
    const blob = new Blob([allIdeas], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `semua-repurposing-ideas-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Semua ide berhasil diunduh!');
  };

  const getPlatformIcon = (platformId: string) => {
    const platform = PLATFORMS.find(p => p.id === platformId);
    return platform?.icon || ShareIcon;
  };

  const getPlatformColor = (platformId: string) => {
    const platform = PLATFORMS.find(p => p.id === platformId);
    return platform?.color || 'bg-slate-500';
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <ShareIcon className="w-8 h-8 text-indigo-500" />
          Repurposing Generator
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Ubah satu konten menjadi berbagai format untuk platform yang berbeda
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Settings */}
        <div className="space-y-6">
          {/* Content Type */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <ShareIcon className="w-5 h-5 text-purple-500" />
              Jenis Konten Asli
            </h3>
            <select
              value={contentType}
              onChange={(e) => setContentType(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {CONTENT_TYPES.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.emoji} {type.name} - {type.description}
                </option>
              ))}
            </select>
          </div>

          {/* Target Platforms */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <InstagramIcon className="w-5 h-5 text-blue-500" />
              Platform Target
            </h3>
            <div className="space-y-2">
              {PLATFORMS.map((platform) => {
                const Icon = platform.icon;
                return (
                  <label key={platform.id} className="flex items-center p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedPlatforms.includes(platform.id)}
                      onChange={() => handlePlatformToggle(platform.id)}
                      className="w-4 h-4 text-blue-600 bg-slate-100 border-slate-300 rounded focus:ring-blue-500"
                    />
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center ml-3 mr-3 ${platform.color}`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-medium">{platform.name}</div>
                      <div className="text-xs text-slate-500">{platform.description}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Strategy */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <ShareIcon className="w-5 h-5 text-green-500" />
              Strategi Repurposing
            </h3>
            <select
              value={strategy}
              onChange={(e) => setStrategy(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {REPURPOSING_STRATEGIES.map((strategyOption) => (
                <option key={strategyOption.id} value={strategyOption.id}>
                  {strategyOption.emoji} {strategyOption.name} - {strategyOption.description}
                </option>
              ))}
            </select>
          </div>

          {/* Target Audience */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3">Target Audiens</h3>
            <select
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value="general">Umum</option>
              <option value="youth">Generasi Muda (18-25)</option>
              <option value="adults">Dewasa (25-45)</option>
              <option value="seniors">Lansia (45+)</option>
              <option value="parents">Orang Tua</option>
              <option value="professionals">Profesional</option>
              <option value="students">Pelajar</option>
              <option value="entrepreneurs">Pengusaha</option>
            </select>
          </div>

          {/* Original Content */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3">Konten Asli</h3>
            <textarea
              value={originalContent}
              onChange={(e) => setOriginalContent(e.target.value)}
              placeholder="Masukkan konten asli yang ingin di-repurpose. Contoh: 'Hari ini aku belajar bahwa kesabaran adalah kunci kesuksesan. Setelah berbulan-bulan berjuang, akhirnya aku berhasil mencapai target yang diinginkan...'"
              rows={6}
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
            <div className="mt-2 text-sm text-slate-500">
              {originalContent.length} karakter
            </div>
          </div>

          {/* Generate Button */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <button
              onClick={handleGenerate}
              disabled={isGenerating || !originalContent.trim() || selectedPlatforms.length === 0}
              className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Membuat Ide Repurposing...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Generate Repurposing Ideas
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
                  🤖 AI sedang membuat ide repurposing...
                </p>
                <p className="text-sm text-slate-500">
                  Menganalisis konten → Menyesuaikan platform → Membuat strategi repurposing
                </p>
              </div>
            </div>
          )}

          {repurposingIdeas.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Ide Repurposing</h3>
                <button
                  onClick={downloadAllIdeas}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
                >
                  <DownloadIcon className="w-4 h-4" />
                  Download Semua
                </button>
              </div>

              {repurposingIdeas.map((idea, index) => {
                const Icon = getPlatformIcon(idea.platform);
                const colorClass = getPlatformColor(idea.platform);
                return (
                  <div key={index} className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorClass}`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className="text-lg font-semibold">{idea.platform.toUpperCase()}</h4>
                          <p className="text-sm text-slate-500">{idea.title}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyIdea(idea.idea)}
                          className="p-2 text-slate-400 hover:text-indigo-500 transition"
                          title="Salin ide"
                        >
                          <CopyIcon className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => downloadIdea(idea.idea, idea.platform)}
                          className="p-2 text-slate-400 hover:text-indigo-500 transition"
                          title="Unduh ide"
                        >
                          <DownloadIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                      <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                        {idea.idea}
                      </p>
                    </div>

                    {idea.tips && (
                      <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <h5 className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-2">Tips:</h5>
                        <p className="text-sm text-blue-700 dark:text-blue-400">{idea.tips}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {!isGenerating && repurposingIdeas.length === 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-12 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 text-center">
              <ShareIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                Belum Ada Ide Repurposing
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Masukkan konten asli, pilih platform, dan klik "Generate Repurposing Ideas"
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
