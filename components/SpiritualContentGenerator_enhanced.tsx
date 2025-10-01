import React, { useState } from 'react';
import { generateSpiritualContent, generateSpiritualContentVariations, generateSpiritualImage } from '../services/geminiService';
import type { SpiritualSettings, SpiritualContent, SpiritualTheme } from '../types';
import { CopyIcon, DownloadIcon, SparklesIcon, HeartIcon, BookOpenIcon, UsersIcon, ClockIcon, TagIcon, RefreshIcon, PaletteIcon, SettingsIcon, HelpIcon } from './icons';
import { useToast } from './ToastProvider';
import { ApiKeyNotice } from './ApiKeyNotice';

interface SpiritualContentGeneratorProps {
  apiKey: string;
}

const THEME_OPTIONS: { value: SpiritualTheme; label: string; description: string; emoji: string }[] = [
  { value: 'parental_love', label: 'Cinta Orang Tua', description: 'Pengorbanan dan cinta kasih orang tua', emoji: '👨‍👩‍👧‍👦' },
  { value: 'faith_prayer', label: 'Iman & Doa', description: 'Kepercayaan dan spiritualitas', emoji: '🤲' },
  { value: 'life_struggles', label: 'Perjuangan Hidup', description: 'Kesulitan dan ketabahan', emoji: '💪' },
  { value: 'gratitude', label: 'Rasa Syukur', description: 'Penghargaan dan kebahagiaan', emoji: '🙏' },
  { value: 'family_bond', label: 'Ikatan Keluarga', description: 'Hubungan antar anggota keluarga', emoji: '❤️' },
  { value: 'perseverance', label: 'Ketekunan', description: 'Pantang menyerah dan semangat juang', emoji: '🔥' },
  { value: 'hope', label: 'Harapan', description: 'Optimisme dan keyakinan masa depan', emoji: '✨' },
  { value: 'sacrifice', label: 'Pengorbanan', description: 'Kerelaan berkorban untuk orang lain', emoji: '🕊️' },
  { value: 'wisdom', label: 'Kebijaksanaan', description: 'Pelajaran hidup dan nasihat', emoji: '🧠' },
  { value: 'reflection', label: 'Perenungan', description: 'Introspeksi dan kontemplasi', emoji: '🌙' }
];

const MOOD_OPTIONS: { value: SpiritualContent['mood']; label: string; description: string; emoji: string }[] = [
  { value: 'melancholic', label: 'Melankolis', description: 'Sedih dan mengharukan', emoji: '😢' },
  { value: 'hopeful', label: 'Penuh Harapan', description: 'Optimis dan membangkitkan semangat', emoji: '🌟' },
  { value: 'grateful', label: 'Bersyukur', description: 'Penuh rasa terima kasih', emoji: '🙏' },
  { value: 'reflective', label: 'Reflektif', description: 'Renungan mendalam', emoji: '🤔' },
  { value: 'emotional', label: 'Emosional', description: 'Sangat mengharukan', emoji: '💔' },
  { value: 'inspiring', label: 'Menginspirasi', description: 'Memotivasi dan membangkitkan semangat', emoji: '💫' }
];

const LENGTH_OPTIONS: { value: SpiritualContent['length']; label: string; description: string; wordCount: string }[] = [
  { value: 'short', label: 'Pendek', description: '2-3 kalimat singkat', wordCount: '30-50 kata' },
  { value: 'medium', label: 'Sedang', description: '3-4 kalimat', wordCount: '50-80 kata' },
  { value: 'long', label: 'Panjang', description: '4-5 kalimat', wordCount: '80-120 kata' }
];

const AUDIENCE_OPTIONS: { value: SpiritualSettings['targetAudience']; label: string; description: string; emoji: string }[] = [
  { value: 'general', label: 'Umum', description: 'Untuk semua kalangan', emoji: '👥' },
  { value: 'parents', label: 'Orang Tua', description: 'Khusus untuk para orang tua', emoji: '👨‍👩‍👧‍👦' },
  { value: 'youth', label: 'Generasi Muda', description: 'Untuk generasi muda', emoji: '👦👧' },
  { value: 'elderly', label: 'Lansia', description: 'Untuk lansia', emoji: '👴👵' },
  { value: 'families', label: 'Keluarga', description: 'Untuk keluarga', emoji: '🏠' }
];

const BACKGROUND_COLORS = [
  { name: 'Hijau', value: '#10b981', class: 'bg-green-500' },
  { name: 'Biru', value: '#3b82f6', class: 'bg-blue-500' },
  { name: 'Merah', value: '#ef4444', class: 'bg-red-500' },
  { name: 'Ungu', value: '#8b5cf6', class: 'bg-purple-500' },
  { name: 'Orange', value: '#f97316', class: 'bg-orange-500' },
  { name: 'Pink', value: '#ec4899', class: 'bg-pink-500' },
  { name: 'Teal', value: '#14b8a6', class: 'bg-teal-500' },
  { name: 'Indigo', value: '#6366f1', class: 'bg-indigo-500' }
];

const SOCIAL_MEDIA_FORMATS = [
  { name: 'Instagram Stories', ratio: '9:16', width: 400, height: 720 },
  { name: 'TikTok', ratio: '9:16', width: 400, height: 720 },
  { name: 'Instagram Post', ratio: '1:1', width: 400, height: 400 },
  { name: 'Facebook Post', ratio: '1.91:1', width: 400, height: 209 }
];

export const SpiritualContentGenerator: React.FC<SpiritualContentGeneratorProps> = ({ apiKey }) => {
  const [settings, setSettings] = useState<SpiritualSettings>({
    theme: 'parental_love',
    mood: 'emotional',
    length: 'long',
    includeReligiousText: true,
    targetAudience: 'general'
  });

  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedContent, setGeneratedContent] = useState<SpiritualContent | null>(null);
  const [variations, setVariations] = useState<SpiritualContent[]>([]);
  const [showVariations, setShowVariations] = useState<boolean>(false);
  const [isGeneratingVariations, setIsGeneratingVariations] = useState<boolean>(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false);
  const [generatedImages, setGeneratedImages] = useState<SpiritualContent[]>([]);
  
  // New enhanced features
  const [selectedBackgroundColor, setSelectedBackgroundColor] = useState<string>('#10b981');
  const [selectedFormat, setSelectedFormat] = useState<any>(SOCIAL_MEDIA_FORMATS[0]);
  const [showAdvancedSettings, setShowAdvancedSettings] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);
  const [isRegenerating, setIsRegenerating] = useState<number | null>(null);

  const toast = useToast();

  const handleGenerate = async () => {
    if (!apiKey) {
      toast.error('API Key Gemini diperlukan untuk menggunakan fitur ini.');
      return;
    }

    setIsGenerating(true);
    setGeneratedContent(null);
    setVariations([]);
    setShowVariations(false);
    setGeneratedImages([]);
    setProgress(0);

    try {
      // Generate 4 different spiritual contents
      const contents: SpiritualContent[] = [];
      for (let i = 0; i < 4; i++) {
        setProgress((i + 1) * 12.5); // 12.5% per content
        const content = await generateSpiritualContent(
          { ...settings, customPrompt: customPrompt || undefined },
          apiKey
        );
        contents.push(content);
      }
      
      // Generate images for each content
      const imagesWithContent: SpiritualContent[] = [];
      for (let i = 0; i < contents.length; i++) {
        setProgress(50 + (i + 1) * 12.5); // 50% + 12.5% per image
        try {
          const imageUrl = await generateSpiritualImage(contents[i], apiKey);
          imagesWithContent.push({ ...contents[i], imageUrl });
        } catch (error) {
          console.error('Error generating image:', error);
          imagesWithContent.push(contents[i]);
        }
      }
      
      setGeneratedImages(imagesWithContent);
      setGeneratedContent(imagesWithContent[0]);
      setProgress(100);
      toast.success('4 gambar spiritual berhasil dihasilkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan konten spiritual.');
    } finally {
      setIsGenerating(false);
      setProgress(0);
    }
  };

  const handleRegenerateIndividual = async (index: number) => {
    if (!apiKey) return;

    setIsRegenerating(index);
    try {
      // Regenerate content
      const newContent = await generateSpiritualContent(
        { ...settings, customPrompt: customPrompt || undefined },
        apiKey
      );
      
      // Regenerate image
      const imageUrl = await generateSpiritualImage(newContent, apiKey);
      
      // Update the specific image
      const updatedImages = [...generatedImages];
      updatedImages[index] = { ...newContent, imageUrl };
      setGeneratedImages(updatedImages);
      
      toast.success(`Gambar ${index + 1} berhasil di-regenerate!`);
    } catch (error: any) {
      toast.error('Gagal regenerate gambar individual.');
    } finally {
      setIsRegenerating(null);
    }
  };

  const handleBatchDownload = async () => {
    if (generatedImages.length === 0) return;

    for (let i = 0; i < generatedImages.length; i++) {
      const content = generatedImages[i];
      if (content.imageUrl) {
        await handleDownloadImage(content.imageUrl, content.title, content.content, i + 1);
        // Small delay between downloads
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    
    toast.success('Semua gambar berhasil diunduh!');
  };

  const handleGenerateVariations = async () => {
    if (!generatedContent || !apiKey) return;

    setIsGeneratingVariations(true);
    try {
      const newVariations = await generateSpiritualContentVariations(generatedContent, apiKey);
      setVariations(newVariations);
      setShowVariations(true);
      toast.success('Variasi konten berhasil dihasilkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan variasi konten.');
    } finally {
      setIsGeneratingVariations(false);
    }
  };

  const handleCopyContent = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success('Konten berhasil disalin!');
  };

  const handleDownloadContent = (content: SpiritualContent) => {
    const textContent = `${content.title}\n\n${content.content}\n\n${content.hashtags.join(' ')}`;
    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `konten-spiritual-${content.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Konten berhasil diunduh!');
  };

  const handleDownloadImage = (imageUrl: string, title: string, content: string, index?: number) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    const width = selectedFormat.width;
    const height = selectedFormat.height;
    canvas.width = width;
    canvas.height = height;
    
    if (!ctx) return;
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      
      // Top section: Image only
      const topHeight = height / 3;
      
      const imgAspectRatio = img.width / img.height;
      const canvasAspectRatio = width / topHeight;
      
      let drawWidth = width;
      let drawHeight = topHeight;
      let drawX = 0;
      let drawY = 0;
      
      if (imgAspectRatio > canvasAspectRatio) {
        drawHeight = topHeight;
        drawWidth = topHeight * imgAspectRatio;
        drawX = (width - drawWidth) / 2;
      } else {
        drawWidth = width;
        drawHeight = width / imgAspectRatio;
        drawY = (topHeight - drawHeight) / 2;
      }
      
      ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
      
      // Middle section: White background with text
      const middleY = topHeight;
      const middleHeight = height / 3;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, middleY, width, middleHeight);
      
      // Add text in middle section
      ctx.fillStyle = '#1f2937';
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      
      const words = content.split(' ');
      let line = '';
      let y = middleY + 40;
      
      for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;
        
        if (testWidth > width - 40 && i > 0) {
          ctx.fillText(line, width / 2, y);
          line = words[i] + ' ';
          y += 25;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line, width / 2, y);
      
      // Bottom section: Custom background color
      const bottomY = middleY + middleHeight;
      const bottomHeight = height / 3;
      ctx.fillStyle = selectedBackgroundColor;
      ctx.fillRect(0, bottomY, width, bottomHeight);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `gambar-spiritual-${index || 1}-${title.replace(/[^a-zA-Z0-9]/g, '-')}.png`;
          link.click();
          URL.revokeObjectURL(url);
          toast.success('Gambar berhasil diunduh!');
        }
      }, 'image/png');
    };
    
    img.src = imageUrl;
  };

  const handleGenerateImage = async () => {
    if (!generatedContent || !apiKey) return;

    setIsGeneratingImage(true);
    try {
      const imageUrl = await generateSpiritualImage(generatedContent, apiKey);
      setGeneratedContent({ ...generatedContent, imageUrl });
      toast.success('Gambar spiritual berhasil dihasilkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan gambar spiritual.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const formatContent = (content: string) => {
    return content.split('\n').map((paragraph, index) => (
      <p key={index} className="mb-3 leading-relaxed">
        {paragraph}
      </p>
    ));
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <HeartIcon className="w-8 h-8 text-red-500" />
          Generator Konten Spiritual
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Buat konten spiritual yang singkat, emosional, dan menyentuh hati seperti cerita kehidupan di TikTok/Instagram
        </p>
      </div>

      {/* Help Panel */}
      {showHelp && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-4">
            🎯 Cara Menggunakan Generator Konten Spiritual
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-800 dark:text-blue-200">
            <div>
              <h4 className="font-semibold mb-2">1. Pengaturan Dasar</h4>
              <ul className="space-y-1 list-disc list-inside">
                <li>Pilih tema yang sesuai dengan konten</li>
                <li>Tentukan mood yang diinginkan</li>
                <li>Atur panjang konten</li>
                <li>Pilih target audiens</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2">2. Fitur Lanjutan</h4>
              <ul className="space-y-1 list-disc list-inside">
                <li>Regenerate individual per gambar</li>
                <li>Download semua gambar sekaligus</li>
                <li>Pilih warna background custom</li>
                <li>Format media sosial yang berbeda</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Settings */}
        <div className="space-y-6">
          {/* Theme Selection */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <BookOpenIcon className="w-5 h-5 text-indigo-500" />
              1. Pilih Tema
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {THEME_OPTIONS.map((theme) => (
                <button
                  key={theme.value}
                  onClick={() => setSettings({ ...settings, theme: theme.value })}
                  className={`p-3 rounded-lg border-2 transition-all text-left ${
                    settings.theme === theme.value
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30'
                      : 'border-slate-200 dark:border-slate-600 hover:border-indigo-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{theme.emoji}</div>
                  <div className="text-sm font-medium">{theme.label}</div>
                  <div className="text-xs text-slate-500 mt-1">{theme.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Mood Selection */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <HeartIcon className="w-5 h-5 text-pink-500" />
              2. Pilih Mood
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {MOOD_OPTIONS.map((mood) => (
                <button
                  key={mood.value}
                  onClick={() => setSettings({ ...settings, mood: mood.value })}
                  className={`p-3 rounded-lg border-2 transition-all text-left ${
                    settings.mood === mood.value
                      ? 'border-pink-500 bg-pink-50 dark:bg-pink-900/30'
                      : 'border-slate-200 dark:border-slate-600 hover:border-pink-300'
                  }`}
                >
                  <div className="text-2xl mb-1">{mood.emoji}</div>
                  <div className="text-sm font-medium">{mood.label}</div>
                  <div className="text-xs text-slate-500 mt-1">{mood.description}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Length Selection */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <ClockIcon className="w-5 h-5 text-green-500" />
              3. Panjang Konten
            </h3>
            <div className="space-y-3">
              {LENGTH_OPTIONS.map((length) => (
                <button
                  key={length.value}
                  onClick={() => setSettings({ ...settings, length: length.value })}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    settings.length === length.value
                      ? 'border-green-500 bg-green-50 dark:bg-green-900/30'
                      : 'border-slate-200 dark:border-slate-600 hover:border-green-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{length.label}</div>
                      <div className="text-sm text-slate-500">{length.description}</div>
                    </div>
                    <div className="text-xs text-slate-400">{length.wordCount}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Audience Selection */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <UsersIcon className="w-5 h-5 text-blue-500" />
              4. Target Audiens
            </h3>
            <div className="space-y-3">
              {AUDIENCE_OPTIONS.map((audience) => (
                <button
                  key={audience.value}
                  onClick={() => setSettings({ ...settings, targetAudience: audience.value })}
                  className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                    settings.targetAudience === audience.value
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                      : 'border-slate-200 dark:border-slate-600 hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="text-xl">{audience.emoji}</div>
                    <div>
                      <div className="font-medium">{audience.label}</div>
                      <div className="text-sm text-slate-500">{audience.description}</div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Advanced Settings */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold flex items-center gap-2">
                <SettingsIcon className="w-5 h-5 text-purple-500" />
                5. Pengaturan Lanjutan
              </h3>
              <button
                onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                className="text-sm text-indigo-600 hover:text-indigo-700"
              >
                {showAdvancedSettings ? 'Tutup' : 'Buka'}
              </button>
            </div>

            {showAdvancedSettings && (
              <div className="space-y-4">
                {/* Background Color */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Warna Background
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {BACKGROUND_COLORS.map((color) => (
                      <button
                        key={color.value}
                        onClick={() => setSelectedBackgroundColor(color.value)}
                        className={`w-12 h-12 rounded-lg border-2 ${
                          selectedBackgroundColor === color.value
                            ? 'border-slate-800 dark:border-slate-200'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Social Media Format */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Format Media Sosial
                  </label>
                  <select
                    value={selectedFormat.name}
                    onChange={(e) => setSelectedFormat(SOCIAL_MEDIA_FORMATS.find(f => f.name === e.target.value) || SOCIAL_MEDIA_FORMATS[0])}
                    className="w-full p-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100"
                  >
                    {SOCIAL_MEDIA_FORMATS.map((format) => (
                      <option key={format.name} value={format.name}>
                        {format.name} ({format.ratio})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Additional Options */}
                <div className="space-y-4">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="includeReligiousText"
                      checked={settings.includeReligiousText}
                      onChange={(e) => setSettings({ ...settings, includeReligiousText: e.target.checked })}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <label htmlFor="includeReligiousText" className="ml-2 block text-sm text-slate-700 dark:text-slate-300">
                      Sertakan teks keagamaan (ayat Al-Quran, doa, kata-kata bijak)
                    </label>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      Konteks Khusus (Opsional)
                    </label>
                    <textarea
                      value={customPrompt}
                      onChange={(e) => setCustomPrompt(e.target.value)}
                      placeholder="Contoh: tentang seorang ibu yang berjuang sendirian, tentang kehilangan orang tua, dll."
                      rows={3}
                      className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Generate Button */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Membuat Konten Spiritual...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Buat Konten Spiritual
                </>
              )}
            </button>

            {/* Progress Bar */}
            {isGenerating && progress > 0 && (
              <div className="mt-4">
                <div className="flex justify-between text-sm text-slate-600 dark:text-slate-400 mb-1">
                  <span>Progress</span>
                  <span>{Math.round(progress)}%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
              </div>
            )}

            {!apiKey && <ApiKeyNotice className="text-xs mt-2 text-center" message="Masukkan API Key Gemini untuk menggunakan fitur ini." />}
          </div>
        </div>

        {/* Right Column - Results */}
        <div className="lg:col-span-2 space-y-6">
          {isGenerating && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <div className="text-center space-y-4">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-slate-600 dark:text-slate-400">
                  🤖 AI sedang membuat konten spiritual yang emosional...
                </p>
                <p className="text-sm text-slate-500">
                  Menganalisis tema → Menulis konten singkat → Menambahkan elemen emosional
                </p>
              </div>
            </div>
          )}

          {generatedImages.length > 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold">4 Gambar Spiritual</h3>
                <div className="flex gap-2">
                  <button
                    onClick={handleBatchDownload}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    Download Semua
                  </button>
                  <button
                    onClick={() => setShowHelp(!showHelp)}
                    className="p-2 text-slate-400 hover:text-indigo-500 transition"
                    title="Bantuan"
                  >
                    <HelpIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {generatedImages.map((content, index) => (
                  <div key={content.id} className="space-y-4">
                    <div className="text-center">
                      <h4 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">
                        Gambar {index + 1}
                      </h4>
                    </div>

                    {content.imageUrl && (
                      <div className="space-y-2">
                        <div className="w-full max-w-sm mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
                          {/* Top Image - No Text */}
                          <div className="w-full h-48 overflow-hidden">
                            <img 
                              src={content.imageUrl} 
                              alt={`Gambar Spiritual ${index + 1}`} 
                              className="w-full h-full object-cover"
                            />
                          </div>
                          
                          {/* Middle Text with White Background */}
                          <div className="bg-white p-4 text-center">
                            <p className="text-gray-700 text-sm leading-relaxed font-bold">
                              {content.content}
                            </p>
                          </div>
                          
                          {/* Bottom Custom Background Color */}
                          <div 
                            className="w-full h-48"
                            style={{ backgroundColor: selectedBackgroundColor }}
                          >
                            {/* Empty background */}
                          </div>
                        </div>
                        
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => handleDownloadImage(content.imageUrl!, content.title, content.content, index + 1)}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
                          >
                            <DownloadIcon className="w-4 h-4" />
                            Download
                          </button>
                          <button
                            onClick={() => handleRegenerateIndividual(index)}
                            disabled={isRegenerating === index}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 disabled:bg-slate-400 transition"
                          >
                            {isRegenerating === index ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                              <RefreshIcon className="w-4 h-4" />
                            )}
                            Regenerate
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="text-center">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <div className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                          {content.title}
                        </div>
                        <button
                          onClick={() => {
                            const titleWithHashtags = `${content.title} ${content.hashtags.join(' ')}`;
                            navigator.clipboard.writeText(titleWithHashtags);
                            toast.success('Judul + hashtag berhasil disalin!');
                          }}
                          className="p-1 text-gray-400 hover:text-indigo-500 transition"
                          title="Salin judul + hashtag"
                        >
                          <CopyIcon className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">
                        {content.hashtags.map((hashtag, hashtagIndex) => (
                          <span key={hashtagIndex}>
                            {hashtagIndex === 0 ? '' : ' '}{hashtag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {showVariations && variations.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Variasi Konten</h3>
              {variations.map((variation, index) => (
                <div key={variation.id} className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold">Variasi {index + 1}</h4>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleCopyContent(variation.content)}
                        className="p-2 text-slate-400 hover:text-indigo-500 transition"
                        title="Salin konten"
                      >
                        <CopyIcon className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDownloadContent(variation)}
                        className="p-2 text-slate-400 hover:text-indigo-500 transition"
                        title="Unduh konten"
                      >
                        <DownloadIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h5 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">
                        {variation.title}
                      </h5>
                      <div className="text-slate-700 dark:text-slate-300">
                        {formatContent(variation.content)}
                      </div>
                    </div>

                    {variation.religiousText && (
                      <div className="bg-yellow-50 dark:bg-yellow-900/20 p-4 rounded-lg border border-yellow-200 dark:border-yellow-800">
                        <h6 className="font-medium text-yellow-800 dark:text-yellow-300 mb-2">Teks Keagamaan:</h6>
                        <p className="text-yellow-700 dark:text-yellow-400 italic">{variation.religiousText}</p>
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {variation.hashtags.map((hashtag, hashtagIndex) => (
                        <span
                          key={hashtagIndex}
                          className="text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded"
                        >
                          {hashtag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
