import React, { useState } from 'react';
import { CopyIcon, DownloadIcon, SparklesIcon, InstagramIcon, TikTokIcon, FacebookIcon, XIcon, LinkedInIcon, TagIcon, ClockIcon, UsersIcon, HeartIcon } from './icons';
import { useToast } from './ToastProvider';
import { ApiKeyNotice } from './ApiKeyNotice';

interface CaptionGeneratorProps {
  apiKey: string;
}

const PLATFORM_OPTIONS = [
  { id: 'instagram', name: 'Instagram', icon: InstagramIcon, color: 'bg-gradient-to-r from-purple-500 to-pink-500' },
  { id: 'tiktok', name: 'TikTok', icon: TikTokIcon, color: 'bg-black' },
  { id: 'facebook', name: 'Facebook', icon: FacebookIcon, color: 'bg-blue-600' },
  { id: 'twitter', name: 'Twitter/X', icon: XIcon, color: 'bg-black' },
  { id: 'linkedin', name: 'LinkedIn', icon: LinkedInIcon, color: 'bg-blue-700' }
];

const CONTENT_TYPES = [
  { id: 'spiritual', name: 'Konten Spiritual', emoji: '🙏', description: 'Konten keagamaan dan spiritual' },
  { id: 'motivational', name: 'Motivasi', emoji: '💪', description: 'Konten motivasi dan inspirasi' },
  { id: 'lifestyle', name: 'Lifestyle', emoji: '✨', description: 'Konten gaya hidup dan personal' },
  { id: 'business', name: 'Bisnis', emoji: '💼', description: 'Konten bisnis dan profesional' },
  { id: 'education', name: 'Edukasi', emoji: '📚', description: 'Konten edukatif dan informatif' },
  { id: 'entertainment', name: 'Hiburan', emoji: '🎭', description: 'Konten hiburan dan fun' }
];

const TONE_OPTIONS = [
  { id: 'friendly', name: 'Ramah', emoji: '😊', description: 'Tone yang hangat dan ramah' },
  { id: 'professional', name: 'Profesional', emoji: '👔', description: 'Tone formal dan profesional' },
  { id: 'casual', name: 'Santai', emoji: '😎', description: 'Tone informal dan santai' },
  { id: 'emotional', name: 'Emosional', emoji: '💝', description: 'Tone yang menyentuh hati' },
  { id: 'humorous', name: 'Humoris', emoji: '😄', description: 'Tone yang lucu dan menghibur' },
  { id: 'inspiring', name: 'Menginspirasi', emoji: '🌟', description: 'Tone yang memotivasi' }
];

const LENGTH_OPTIONS = [
  { id: 'short', name: 'Pendek', description: '1-2 kalimat', maxChars: 100 },
  { id: 'medium', name: 'Sedang', description: '2-3 kalimat', maxChars: 200 },
  { id: 'long', name: 'Panjang', description: '3-4 kalimat', maxChars: 300 }
];

export const CaptionGenerator: React.FC<CaptionGeneratorProps> = ({ apiKey }) => {
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['instagram']);
  const [contentType, setContentType] = useState<string>('spiritual');
  const [tone, setTone] = useState<string>('friendly');
  const [length, setLength] = useState<string>('medium');
  const [topic, setTopic] = useState<string>('');
  const [includeHashtags, setIncludeHashtags] = useState<boolean>(true);
  const [includeEmojis, setIncludeEmojis] = useState<boolean>(true);
  const [includeCTA, setIncludeCTA] = useState<boolean>(true);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedCaptions, setGeneratedCaptions] = useState<any[]>([]);

  const toast = useToast();

  const handlePlatformToggle = (platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId) 
        ? prev.filter(id => id !== platformId)
        : [...prev, platformId]
    );
  };

  const generateCaptions = async () => {
    if (!apiKey || apiKey.trim() === '') {
      toast.error('API Key Gemini diperlukan untuk menggunakan fitur ini.');
      return;
    }

    if (!topic.trim()) {
      toast.error('Silakan masukkan topik atau tema konten.');
      return;
    }

    setIsGenerating(true);
    setGeneratedCaptions([]);

    try {
      // Simulate API call - replace with actual Gemini API call
      const captions = [];
      for (const platform of selectedPlatforms) {
        const platformName = PLATFORM_OPTIONS.find(p => p.id === platform)?.name || platform;
        const caption = await generateCaptionForPlatform(platform, topic, contentType, tone, length, includeHashtags, includeEmojis, includeCTA);
        captions.push({
          platform,
          platformName,
          caption,
          hashtags: generateHashtags(topic, contentType),
          cta: generateCTA(contentType)
        });
      }
      
      setGeneratedCaptions(captions);
      toast.success('Caption berhasil dihasilkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan caption.');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateCaptionForPlatform = async (platform: string, topic: string, contentType: string, tone: string, length: string, includeHashtags: boolean, includeEmojis: boolean, includeCTA: boolean) => {
    // This would be replaced with actual Gemini API call
    const templates = {
      instagram: [
        `✨ ${topic} yang menginspirasi hari ini! 💫`,
        `Hari ini aku belajar tentang ${topic} 🌟`,
        `${topic} - pelajaran hidup yang berharga 🙏`
      ],
      tiktok: [
        `POV: Kamu baru sadar tentang ${topic} 😱`,
        `${topic} yang bikin aku mikir... 🤔`,
        `Fakta tentang ${topic} yang harus kamu tahu! 💡`
      ],
      facebook: [
        `Hari ini aku ingin berbagi tentang ${topic}.`,
        `Refleksi tentang ${topic} yang mengubah perspektifku.`,
        `${topic} - sebuah perjalanan yang penuh makna.`
      ],
      twitter: [
        `${topic} - thread 🧵`,
        `Hot take: ${topic} adalah...`,
        `${topic} dalam 280 karakter atau kurang.`
      ],
      linkedin: [
        `Professional insight: ${topic}`,
        `Key takeaways from ${topic}`,
        `${topic} - a valuable lesson learned.`
      ]
    };

    const platformTemplates = templates[platform as keyof typeof templates] || templates.instagram;
    return platformTemplates[Math.floor(Math.random() * platformTemplates.length)];
  };

  const generateHashtags = (topic: string, contentType: string) => {
    const baseHashtags = ['#fyp', '#viral', '#trending'];
    const contentHashtags = {
      spiritual: ['#spiritual', '#motivation', '#inspiration', '#blessed'],
      motivational: ['#motivation', '#success', '#mindset', '#goals'],
      lifestyle: ['#lifestyle', '#life', '#personal', '#daily'],
      business: ['#business', '#entrepreneur', '#success', '#professional'],
      education: ['#education', '#learning', '#knowledge', '#tips'],
      entertainment: ['#fun', '#entertainment', '#comedy', '#laugh']
    };
    
    return [...baseHashtags, ...(contentHashtags[contentType as keyof typeof contentHashtags] || [])];
  };

  const generateCTA = (contentType: string) => {
    const ctaOptions = {
      spiritual: ['Bagikan pendapatmu di komentar! 🙏', 'Apa pelajaran hidup terbaikmu? 💭'],
      motivational: ['Apa goals kamu tahun ini? 🎯', 'Share success story kamu! 💪'],
      lifestyle: ['Ceritakan pengalamanmu! 📝', 'Tag teman yang perlu baca ini! 👥'],
      business: ['Connect dengan aku di LinkedIn! 💼', 'DM untuk kolaborasi! 🤝'],
      education: ['Ada yang mau ditanyakan? 🤔', 'Save post ini untuk referensi! 📌'],
      entertainment: ['Like kalau relate! 👍', 'Share ke story kamu! 📱']
    };
    
    const options = ctaOptions[contentType as keyof typeof ctaOptions] || ctaOptions.spiritual;
    return options[Math.floor(Math.random() * options.length)];
  };

  const copyCaption = (caption: string, hashtags: string[], cta: string) => {
    const fullCaption = `${caption}\n\n${hashtags.join(' ')}\n\n${cta}`;
    navigator.clipboard.writeText(fullCaption);
    toast.success('Caption berhasil disalin!');
  };

  const downloadCaption = (platform: string, caption: string, hashtags: string[], cta: string) => {
    const fullCaption = `${caption}\n\n${hashtags.join(' ')}\n\n${cta}`;
    const blob = new Blob([fullCaption], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `caption-${platform}-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Caption berhasil diunduh!');
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <TagIcon className="w-8 h-8 text-indigo-500" />
          Caption Generator
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Buat caption yang menarik dan sesuai dengan platform media sosial
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Settings */}
        <div className="space-y-6">
          {/* Platform Selection */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <UsersIcon className="w-5 h-5 text-blue-500" />
              Pilih Platform
            </h3>
            <div className="space-y-2">
              {PLATFORM_OPTIONS.map((platform) => {
                const Icon = platform.icon;
                return (
                  <label key={platform.id} className="flex items-center p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedPlatforms.includes(platform.id)}
                      onChange={() => handlePlatformToggle(platform.id)}
                      className="w-4 h-4 text-indigo-600 bg-slate-100 border-slate-300 rounded focus:ring-indigo-500"
                    />
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center ml-3 mr-3 ${platform.color}`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-sm font-medium">{platform.name}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Content Type */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <HeartIcon className="w-5 h-5 text-pink-500" />
              Jenis Konten
            </h3>
            <select
              value={contentType}
              onChange={(e) => setContentType(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-pink-500 focus:border-transparent"
            >
              {CONTENT_TYPES.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.emoji} {type.name} - {type.description}
                </option>
              ))}
            </select>
          </div>

          {/* Tone */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <ClockIcon className="w-5 h-5 text-green-500" />
              Tone & Gaya
            </h3>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {TONE_OPTIONS.map((toneOption) => (
                <option key={toneOption.id} value={toneOption.id}>
                  {toneOption.emoji} {toneOption.name} - {toneOption.description}
                </option>
              ))}
            </select>
          </div>

          {/* Length */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <TagIcon className="w-5 h-5 text-purple-500" />
              Panjang Caption
            </h3>
            <select
              value={length}
              onChange={(e) => setLength(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {LENGTH_OPTIONS.map((lengthOption) => (
                <option key={lengthOption.id} value={lengthOption.id}>
                  📏 {lengthOption.name} - {lengthOption.description} ({lengthOption.maxChars} karakter)
                </option>
              ))}
            </select>
          </div>

          {/* Topic Input */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xl font-semibold mb-4">5. Topik Konten</h3>
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Contoh: cinta orang tua, perjuangan hidup, kesuksesan, dll."
              rows={3}
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          {/* Additional Options */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xl font-semibold mb-4">6. Opsi Tambahan</h3>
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
                  Sertakan hashtag
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="includeEmojis"
                  checked={includeEmojis}
                  onChange={(e) => setIncludeEmojis(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="includeEmojis" className="ml-2 block text-sm text-slate-700 dark:text-slate-300">
                  Sertakan emoji
                </label>
              </div>
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="includeCTA"
                  checked={includeCTA}
                  onChange={(e) => setIncludeCTA(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="includeCTA" className="ml-2 block text-sm text-slate-700 dark:text-slate-300">
                  Sertakan call-to-action
                </label>
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <button
              onClick={generateCaptions}
              disabled={isGenerating || !topic.trim()}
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
                  Generate Caption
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
                  🤖 AI sedang membuat caption yang menarik...
                </p>
                <p className="text-sm text-slate-500">
                  Menganalisis platform → Menyesuaikan tone → Menambahkan elemen menarik
                </p>
              </div>
            </div>
          )}

          {generatedCaptions.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold">Generated Captions</h3>
              {generatedCaptions.map((captionData, index) => {
                const platform = PLATFORM_OPTIONS.find(p => p.id === captionData.platform);
                const Icon = platform?.icon || TagIcon;
                return (
                  <div key={index} className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${platform?.color || 'bg-slate-500'}`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <h4 className="text-lg font-semibold">{captionData.platformName}</h4>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyCaption(captionData.caption, captionData.hashtags, captionData.cta)}
                          className="p-2 text-slate-400 hover:text-indigo-500 transition"
                          title="Salin caption"
                        >
                          <CopyIcon className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => downloadCaption(captionData.platform, captionData.caption, captionData.hashtags, captionData.cta)}
                          className="p-2 text-slate-400 hover:text-indigo-500 transition"
                          title="Unduh caption"
                        >
                          <DownloadIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                        <p className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                          {captionData.caption}
                        </p>
                      </div>

                      {includeHashtags && captionData.hashtags.length > 0 && (
                        <div>
                          <h5 className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Hashtags:</h5>
                          <div className="flex flex-wrap gap-2">
                            {captionData.hashtags.map((hashtag: string, hashtagIndex: number) => (
                              <span
                                key={hashtagIndex}
                                className="text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded"
                              >
                                {hashtag}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {includeCTA && captionData.cta && (
                        <div>
                          <h5 className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Call-to-Action:</h5>
                          <p className="text-sm text-slate-700 dark:text-slate-300 italic">{captionData.cta}</p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
