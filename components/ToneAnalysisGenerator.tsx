import React, { useState } from 'react';
import { analyzeToneAndAudience } from '../services/geminiService';
import { CopyIcon, DownloadIcon, SparklesIcon, TargetIcon, UsersIcon, TagIcon, LightbulbIcon, ChartBarIcon } from './icons';
import { useToast } from './ToastProvider';
import { ApiKeyNotice } from './ApiKeyNotice';

interface ToneAnalysisGeneratorProps {
  apiKey: string;
}

const CONTENT_TYPES = [
  { id: 'social_media', name: 'Social Media', description: 'Konten untuk platform sosial', emoji: '📱' },
  { id: 'blog', name: 'Blog Post', description: 'Artikel blog dan website', emoji: '📝' },
  { id: 'marketing', name: 'Marketing', description: 'Konten pemasaran dan iklan', emoji: '📢' },
  { id: 'educational', name: 'Educational', description: 'Konten edukatif dan tutorial', emoji: '🎓' },
  { id: 'news', name: 'News', description: 'Konten berita dan informasi', emoji: '📰' },
  { id: 'entertainment', name: 'Entertainment', description: 'Konten hiburan dan fun', emoji: '🎭' },
  { id: 'business', name: 'Business', description: 'Konten bisnis dan profesional', emoji: '💼' },
  { id: 'personal', name: 'Personal', description: 'Konten personal dan lifestyle', emoji: '👤' }
];

const TARGET_AUDIENCES = [
  { id: 'general', name: 'General', description: 'Audiens umum dan luas', emoji: '👥' },
  { id: 'youth', name: 'Youth (18-25)', description: 'Generasi muda dan millennial', emoji: '👦👧' },
  { id: 'adults', name: 'Adults (25-45)', description: 'Dewasa muda dan profesional', emoji: '👨👩' },
  { id: 'seniors', name: 'Seniors (45+)', description: 'Lansia dan mature audience', emoji: '👴👵' },
  { id: 'parents', name: 'Parents', description: 'Orang tua dan keluarga', emoji: '👨‍👩‍👧‍👦' },
  { id: 'professionals', name: 'Professionals', description: 'Profesional dan business', emoji: '💼' },
  { id: 'students', name: 'Students', description: 'Pelajar dan mahasiswa', emoji: '🎓' },
  { id: 'entrepreneurs', name: 'Entrepreneurs', description: 'Pengusaha dan startup', emoji: '🚀' }
];

export const ToneAnalysisGenerator: React.FC<ToneAnalysisGeneratorProps> = ({ apiKey }) => {
  const [contentText, setContentText] = useState<string>('');
  const [contentType, setContentType] = useState<string>('social_media');
  const [targetAudience, setTargetAudience] = useState<string>('general');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const toast = useToast();

  const handleAnalyze = async () => {
    if (!apiKey || apiKey.trim() === '') {
      toast.error('API Key Gemini diperlukan untuk menggunakan fitur ini.');
      return;
    }

    if (!contentText.trim()) {
      toast.error('Silakan masukkan teks konten yang ingin dianalisis.');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      const result = await analyzeToneAndAudience(
        {
          content: contentText.trim(),
          contentType,
          targetAudience
        },
        apiKey
      );
      
      setAnalysisResult(result);
      toast.success('Analisis nada dan audiens berhasil!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menganalisis konten.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyAnalysis = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Analisis berhasil disalin!');
  };

  const downloadAnalysis = () => {
    if (!analysisResult) return;

    const analysisText = `
ANALISIS NADA DAN AUDIENS
========================

TONE KONTEN:
${analysisResult.tone}

TARGET AUDIENS:
${analysisResult.audience}

POIN PEMBICARAAN UTAMA:
${analysisResult.talkingPoints.map((point: string, index: number) => `${index + 1}. ${point}`).join('\n')}

REKOMENDASI:
${analysisResult.recommendations || 'Tidak ada rekomendasi spesifik'}

DETAIL ANALISIS:
${analysisResult.details || 'Tidak ada detail tambahan'}
    `.trim();

    const blob = new Blob([analysisText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tone-analysis-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Analisis berhasil diunduh!');
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <TargetIcon className="w-8 h-8 text-indigo-500" />
          Analisis Nada & Audiens
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Analisis tone, target audiens, dan poin pembicaraan utama dari konten Anda
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Settings */}
        <div className="space-y-6">
          {/* Content Type */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <TagIcon className="w-5 h-5 text-purple-500" />
              Jenis Konten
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

          {/* Target Audience */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <UsersIcon className="w-5 h-5 text-blue-500" />
              Target Audiens
            </h3>
            <select
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              className="w-full p-3 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {TARGET_AUDIENCES.map((audience) => (
                <option key={audience.id} value={audience.id}>
                  {audience.emoji} {audience.name} - {audience.description}
                </option>
              ))}
            </select>
          </div>

          {/* Content Input */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-lg font-semibold mb-3">Konten yang akan Dianalisis</h3>
            <textarea
              value={contentText}
              onChange={(e) => setContentText(e.target.value)}
              placeholder="Masukkan teks konten yang ingin dianalisis. Contoh: 'Hari ini aku belajar bahwa kesabaran adalah kunci kesuksesan. Setelah berbulan-bulan berjuang, akhirnya aku berhasil mencapai target yang diinginkan...'"
              rows={8}
              className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
            />
            <div className="mt-2 text-sm text-slate-500">
              {contentText.length} karakter
            </div>
          </div>

          {/* Analyze Button */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !contentText.trim()}
              className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Menganalisis...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-5 h-5 mr-2" />
                  Analisis Nada & Audiens
                </>
              )}
            </button>

          </div>
        </div>

        {/* Right Column - Results */}
        <div className="lg:col-span-2 space-y-6">
          {isAnalyzing && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <div className="text-center space-y-4">
                <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-slate-600 dark:text-slate-400">
                  🤖 AI sedang menganalisis nada dan audiens...
                </p>
                <p className="text-sm text-slate-500">
                  Menganalisis tone → Mengidentifikasi audiens → Menentukan poin pembicaraan
                </p>
              </div>
            </div>
          )}

          {analysisResult && (
            <div className="space-y-6">
              {/* Tone Analysis */}
              <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    <TargetIcon className="w-5 h-5 text-indigo-500" />
                    Analisis Nada
                  </h3>
                  <button
                    onClick={() => copyAnalysis(analysisResult.tone)}
                    className="p-2 text-slate-400 hover:text-indigo-500 transition"
                    title="Salin analisis nada"
                  >
                    <CopyIcon className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <p className="text-slate-800 dark:text-slate-200">
                    {analysisResult.tone}
                  </p>
                </div>
              </div>

              {/* Audience Analysis */}
              <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    <UsersIcon className="w-5 h-5 text-blue-500" />
                    Target Audiens
                  </h3>
                  <button
                    onClick={() => copyAnalysis(analysisResult.audience)}
                    className="p-2 text-slate-400 hover:text-indigo-500 transition"
                    title="Salin analisis audiens"
                  >
                    <CopyIcon className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-700 rounded-lg">
                  <p className="text-slate-800 dark:text-slate-200">
                    {analysisResult.audience}
                  </p>
                </div>
              </div>

              {/* Talking Points */}
              <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold flex items-center gap-2">
                    <LightbulbIcon className="w-5 h-5 text-yellow-500" />
                    Poin Pembicaraan Utama
                  </h3>
                  <button
                    onClick={() => copyAnalysis(analysisResult.talkingPoints.join('\n'))}
                    className="p-2 text-slate-400 hover:text-indigo-500 transition"
                    title="Salin poin pembicaraan"
                  >
                    <CopyIcon className="w-5 h-5" />
                  </button>
                </div>
                <div className="space-y-3">
                  {analysisResult.talkingPoints.map((point: string, index: number) => (
                    <div key={index} className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 bg-indigo-500 text-white rounded-full flex items-center justify-center text-sm font-medium flex-shrink-0">
                          {index + 1}
                        </div>
                        <p className="text-slate-800 dark:text-slate-200">{point}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              {analysisResult.recommendations && (
                <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold flex items-center gap-2">
                      <ChartBarIcon className="w-5 h-5 text-green-500" />
                      Rekomendasi
                    </h3>
                    <button
                      onClick={() => copyAnalysis(analysisResult.recommendations)}
                      className="p-2 text-slate-400 hover:text-indigo-500 transition"
                      title="Salin rekomendasi"
                    >
                      <CopyIcon className="w-5 h-5" />
                    </button>
                  </div>
                  <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="text-slate-800 dark:text-slate-200">
                      {analysisResult.recommendations}
                    </p>
                  </div>
                </div>
              )}

              {/* Download All */}
              <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Download Analisis Lengkap</h3>
                  <button
                    onClick={downloadAnalysis}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 transition"
                  >
                    <DownloadIcon className="w-4 h-4" />
                    Download Semua
                  </button>
                </div>
              </div>
            </div>
          )}

          {!isAnalyzing && !analysisResult && (
            <div className="bg-white dark:bg-slate-800/50 p-12 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 text-center">
              <TargetIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                Belum Ada Analisis
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Masukkan konten dan klik "Analisis Nada & Audiens" untuk mendapatkan insight mendalam
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
