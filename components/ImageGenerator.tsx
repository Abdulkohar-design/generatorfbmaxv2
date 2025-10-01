import React, { useState } from 'react';
import { generateImageWithImagen } from '../services/geminiService';
import { CopyIcon, DownloadIcon, SparklesIcon, ImageIcon, WandIcon, RefreshIcon, TagIcon, PaletteIcon, CameraIcon } from './icons';
import { useToast } from './ToastProvider';
import { ApiKeyNotice } from './ApiKeyNotice';

interface ImageGeneratorProps {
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

const ASPECT_RATIOS = [
  { id: '1:1', name: 'Square (1:1)', description: 'Instagram post, Facebook' },
  { id: '4:3', name: 'Standard (4:3)', description: 'Traditional photo' },
  { id: '16:9', name: 'Widescreen (16:9)', description: 'YouTube, presentations' },
  { id: '9:16', name: 'Vertical (9:16)', description: 'Instagram Stories, TikTok' },
  { id: '3:2', name: 'Classic (3:2)', description: 'Photography standard' },
  { id: '21:9', name: 'Ultrawide (21:9)', description: 'Cinematic' }
];

const QUALITY_LEVELS = [
  { id: 'standard', name: 'Standard', description: 'Kualitas standar, cepat' },
  { id: 'high', name: 'High', description: 'Kualitas tinggi, lebih detail' },
  { id: 'ultra', name: 'Ultra', description: 'Kualitas maksimal, detail sempurna' }
];

export const ImageGenerator: React.FC<ImageGeneratorProps> = ({ apiKey }) => {
  const [imageStyle, setImageStyle] = useState<string>('realistic');
  const [imageType, setImageType] = useState<string>('portrait');
  const [aspectRatio, setAspectRatio] = useState<string>('1:1');
  const [quality, setQuality] = useState<string>('high');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedImages, setGeneratedImages] = useState<any[]>([]);

  const toast = useToast();

  const handleGenerate = async () => {
    if (!apiKey || apiKey.trim() === '') {
      toast.error('API Key Gemini diperlukan untuk menggunakan fitur ini.');
      return;
    }

    if (!customPrompt.trim()) {
      toast.error('Silakan masukkan deskripsi gambar yang ingin dibuat.');
      return;
    }

    setIsGenerating(true);
    setGeneratedImages([]);

    try {
      const images = await generateImageWithImagen(
        {
          prompt: customPrompt.trim(),
          style: imageStyle,
          type: imageType,
          aspectRatio,
          quality: quality as any
        },
        apiKey
      );
      
      setGeneratedImages(images);
      toast.success('Gambar AI berhasil dihasilkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan gambar.');
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = (imageUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `ai-generated-image-${index + 1}-${Date.now()}.png`;
    link.click();
    toast.success('Gambar berhasil diunduh!');
  };

  const downloadAllImages = () => {
    generatedImages.forEach((image, index) => {
      setTimeout(() => {
        downloadImage(image.url, index);
      }, index * 500); // Delay untuk menghindari spam download
    });
    toast.success('Semua gambar akan diunduh!');
  };

  const copyPrompt = (prompt: string) => {
    navigator.clipboard.writeText(prompt);
    toast.success('Prompt berhasil disalin!');
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <ImageIcon className="w-8 h-8 text-indigo-500" />
          AI Image Generator
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Buat gambar AI yang menakjubkan dengan teknologi Imagen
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

          {/* Aspect Ratio */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <WandIcon className="w-5 h-5 text-green-500" />
              Rasio Aspek
            </h3>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {ASPECT_RATIOS.map((ratio) => (
                <option key={ratio.id} value={ratio.id}>
                  {ratio.name} - {ratio.description}
                </option>
              ))}
            </select>
          </div>

          {/* Quality */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <TagIcon className="w-5 h-5 text-yellow-500" />
              Kualitas
            </h3>
            <select
              value={quality}
              onChange={(e) => setQuality(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            >
              {QUALITY_LEVELS.map((qualityOption) => (
                <option key={qualityOption.id} value={qualityOption.id}>
                  {qualityOption.name} - {qualityOption.description}
                </option>
              ))}
            </select>
          </div>

          {/* Custom Prompt */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3">Deskripsi Gambar</h3>
            <textarea
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Contoh: Seorang wanita muda dengan rambut panjang, memakai gaun putih, berdiri di tengah taman bunga dengan sinar matahari yang lembut..."
              rows={4}
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
            <div className="mt-2 text-sm text-slate-500">
              {customPrompt.length} karakter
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
                  Membuat Gambar...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Generate Image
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
                  🤖 AI sedang membuat gambar yang menakjubkan...
                </p>
                <p className="text-sm text-slate-500">
                  Menganalisis prompt → Menyesuaikan style → Menghasilkan gambar
                </p>
              </div>
            </div>
          )}

          {generatedImages.length > 0 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold">Generated Images</h3>
                <button
                  onClick={downloadAllImages}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
                >
                  <DownloadIcon className="w-4 h-4" />
                  Download All
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {generatedImages.map((image, index) => (
                  <div key={index} className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Image {index + 1}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyPrompt(image.prompt)}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Salin prompt"
                        >
                          <CopyIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => downloadImage(image.url, index)}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Unduh gambar"
                        >
                          <DownloadIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="relative">
                        <img
                          src={image.url}
                          alt={`Generated image ${index + 1}`}
                          className="w-full h-64 object-cover rounded-lg"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-200 rounded-lg flex items-center justify-center">
                          <button
                            onClick={() => downloadImage(image.url, index)}
                            className="opacity-0 hover:opacity-100 bg-white text-slate-800 px-4 py-2 rounded-lg font-medium transition-all duration-200"
                          >
                            Download
                          </button>
                        </div>
                      </div>

                      <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Prompt:</p>
                        <p className="text-sm text-slate-800 dark:text-slate-200">
                          {image.prompt}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded">
                          {image.style}
                        </span>
                        <span className="text-xs bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 px-2 py-1 rounded">
                          {image.type}
                        </span>
                        <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-1 rounded">
                          {image.aspectRatio}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isGenerating && generatedImages.length === 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-12 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 text-center">
              <ImageIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                Belum Ada Gambar
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Masukkan deskripsi gambar dan klik "Generate Image" untuk membuat gambar AI
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
