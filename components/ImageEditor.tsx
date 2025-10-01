import React, { useState, useRef } from 'react';
import { editImageWithGemini } from '../services/geminiService';
import { CopyIcon, DownloadIcon, SparklesIcon, PencilIcon, UploadIcon, WandIcon, RefreshIcon, TagIcon, PaletteIcon } from './icons';
import { useToast } from './ToastProvider';
import { ApiKeyNotice } from './ApiKeyNotice';

interface ImageEditorProps {
  apiKey: string;
}

const EDIT_TYPES = [
  { id: 'enhance', name: 'Enhance', description: 'Tingkatkan kualitas dan detail', emoji: '✨' },
  { id: 'colorize', name: 'Colorize', description: 'Warnai gambar hitam putih', emoji: '🎨' },
  { id: 'upscale', name: 'Upscale', description: 'Perbesar resolusi gambar', emoji: '📈' },
  { id: 'denoise', name: 'Denoise', description: 'Hilangkan noise dan artefak', emoji: '🔇' },
  { id: 'sharpen', name: 'Sharpen', description: 'Tajamkan detail gambar', emoji: '🔍' },
  { id: 'style_transfer', name: 'Style Transfer', description: 'Ubah gaya artistik', emoji: '🎭' },
  { id: 'background_remove', name: 'Remove Background', description: 'Hapus latar belakang', emoji: '✂️' },
  { id: 'object_remove', name: 'Remove Object', description: 'Hapus objek tertentu', emoji: '🗑️' }
];

const EDIT_INTENSITY = [
  { id: 'light', name: 'Light', description: 'Perubahan ringan dan natural' },
  { id: 'medium', name: 'Medium', description: 'Perubahan sedang dan seimbang' },
  { id: 'strong', name: 'Strong', description: 'Perubahan kuat dan dramatis' }
];

const OUTPUT_FORMATS = [
  { id: 'png', name: 'PNG', description: 'Kualitas tinggi, transparansi' },
  { id: 'jpg', name: 'JPG', description: 'Ukuran kecil, kompatibel' },
  { id: 'webp', name: 'WebP', description: 'Modern, ukuran optimal' }
];

export const ImageEditor: React.FC<ImageEditorProps> = ({ apiKey }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [editType, setEditType] = useState<string>('enhance');
  const [intensity, setIntensity] = useState<string>('medium');
  const [outputFormat, setOutputFormat] = useState<string>('png');
  const [customInstructions, setCustomInstructions] = useState<string>('');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editedImages, setEditedImages] = useState<any[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const toast = useToast();

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('image/')) {
        setSelectedFile(file);
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        toast.success('Gambar berhasil dipilih!');
      } else {
        toast.error('Silakan pilih file gambar yang valid.');
      }
    }
  };

  const handleEdit = async () => {
    if (!apiKey || apiKey.trim() === '') {
      toast.error('API Key Gemini diperlukan untuk menggunakan fitur ini.');
      return;
    }

    if (!selectedFile) {
      toast.error('Silakan pilih gambar yang ingin diedit.');
      return;
    }

    setIsEditing(true);
    setEditedImages([]);

    try {
      const editedImage = await editImageWithGemini(
        {
          imageFile: selectedFile,
          editType: editType as any,
          intensity: intensity as any,
          customInstructions: customInstructions.trim() || undefined,
          outputFormat: outputFormat as any
        },
        apiKey
      );
      
      setEditedImages([editedImage]);
      toast.success('Gambar berhasil diedit!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal mengedit gambar.');
    } finally {
      setIsEditing(false);
    }
  };

  const downloadEditedImage = (imageUrl: string, index: number) => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `edited-image-${index + 1}-${Date.now()}.${outputFormat}`;
    link.click();
    toast.success('Gambar berhasil diunduh!');
  };

  const copyInstructions = (instructions: string) => {
    navigator.clipboard.writeText(instructions);
    toast.success('Instruksi berhasil disalin!');
  };

  const resetEditor = () => {
    setSelectedFile(null);
    setPreviewUrl('');
    setEditedImages([]);
    setCustomInstructions('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <PencilIcon className="w-8 h-8 text-indigo-500" />
          AI Image Editor
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Edit dan tingkatkan gambar dengan teknologi AI yang canggih
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Settings */}
        <div className="space-y-6">
          {/* File Upload */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <UploadIcon className="w-5 h-5 text-blue-500" />
              1. Upload Gambar
            </h3>
            <div className="space-y-4">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
              />
              
              {previewUrl && (
                <div className="relative">
                  <img
                    src={previewUrl}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                  <button
                    onClick={resetEditor}
                    className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full hover:bg-red-600 transition"
                    title="Hapus gambar"
                  >
                    <RefreshIcon className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Edit Type */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <WandIcon className="w-5 h-5 text-purple-500" />
              Jenis Edit
            </h3>
            <select
              value={editType}
              onChange={(e) => setEditType(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              {EDIT_TYPES.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.emoji} {type.name} - {type.description}
                </option>
              ))}
            </select>
          </div>

          {/* Intensity */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <PaletteIcon className="w-5 h-5 text-green-500" />
              Intensitas Edit
            </h3>
            <select
              value={intensity}
              onChange={(e) => setIntensity(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {EDIT_INTENSITY.map((intensityOption) => (
                <option key={intensityOption.id} value={intensityOption.id}>
                  {intensityOption.name} - {intensityOption.description}
                </option>
              ))}
            </select>
          </div>

          {/* Output Format */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <TagIcon className="w-5 h-5 text-yellow-500" />
              Format Output
            </h3>
            <select
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
            >
              {OUTPUT_FORMATS.map((format) => (
                <option key={format.id} value={format.id}>
                  {format.name} - {format.description}
                </option>
              ))}
            </select>
          </div>

          {/* Custom Instructions */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3">Instruksi Kustom (Opsional)</h3>
            <textarea
              value={customInstructions}
              onChange={(e) => setCustomInstructions(e.target.value)}
              placeholder="Contoh: Buat gambar lebih cerah, tambahkan efek vintage, atau hapus objek tertentu..."
              rows={3}
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
          </div>

          {/* Edit Button */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <button
              onClick={handleEdit}
              disabled={isEditing || !selectedFile}
              className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
            >
              {isEditing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Mengedit Gambar...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Edit Gambar
                </>
              )}
            </button>

          </div>
        </div>

        {/* Right Column - Results */}
        <div className="lg:col-span-2 space-y-6">
          {isEditing && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <div className="text-center space-y-4">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-slate-600 dark:text-slate-400">
                  🤖 AI sedang mengedit gambar...
                </p>
                <p className="text-sm text-slate-500">
                  Menganalisis gambar → Menerapkan edit → Menghasilkan hasil
                </p>
              </div>
            </div>
          )}

          {editedImages.length > 0 && (
            <div className="space-y-6">
              <h3 className="text-xl font-semibold">Edited Images</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {editedImages.map((image, index) => (
                  <div key={index} className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        Edited Image {index + 1}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => copyInstructions(image.instructions || '')}
                          className="p-1 text-slate-400 hover:text-indigo-500 transition"
                          title="Salin instruksi"
                        >
                          <CopyIcon className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => downloadEditedImage(image.url, index)}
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
                          alt={`Edited image ${index + 1}`}
                          className="w-full h-64 object-cover rounded-lg"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-200 rounded-lg flex items-center justify-center">
                          <button
                            onClick={() => downloadEditedImage(image.url, index)}
                            className="opacity-0 hover:opacity-100 bg-white text-slate-800 px-4 py-2 rounded-lg font-medium transition-all duration-200"
                          >
                            Download
                          </button>
                        </div>
                      </div>

                      {image.instructions && (
                        <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                          <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Applied Instructions:</p>
                          <p className="text-sm text-slate-800 dark:text-slate-200">
                            {image.instructions}
                          </p>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2">
                        <span className="text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 px-2 py-1 rounded">
                          {image.editType}
                        </span>
                        <span className="text-xs bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 px-2 py-1 rounded">
                          {image.intensity}
                        </span>
                        <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-2 py-1 rounded">
                          {image.format}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isEditing && editedImages.length === 0 && (
            <div className="bg-white dark:bg-slate-800/50 p-12 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 text-center">
              <PencilIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                Belum Ada Gambar yang Diedit
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Upload gambar dan klik "Edit Gambar" untuk memulai editing dengan AI
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
