import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat, Type } from "@google/genai";
import { FileUpload } from './components/FileUpload';
import { MetadataForm } from './components/MetadataForm';
import { FacebookPreview } from './components/FacebookPreview';
import { UGCProductGenerator } from './components/UGCProductGenerator';
import { SpiritualContentGenerator } from './components/SpiritualContentGenerator';
import { CaptionGenerator } from './components/CaptionGenerator';
import { TemplateManager } from './components/TemplateManager';
import { ReactionCaptionGenerator } from './components/ReactionCaptionGenerator';
import { ImagePromptGenerator } from './components/ImagePromptGenerator';
import { VideoPromptGenerator } from './components/VideoPromptGenerator';
import { ToneAnalysisGenerator } from './components/ToneAnalysisGenerator';
import { RepurposingGenerator } from './components/RepurposingGenerator';
import { QuotesGenerator } from './components/QuotesGenerator';
import { ImageGenerator } from './components/ImageGenerator';
import { ImageEditor } from './components/ImageEditor';
import { EnglishTextGenerator } from './components/EnglishTextGenerator';
import { TextForImageGenerator } from './components/TextForImageGenerator';
import { generateFacebookMetadata, generateReactionCaption, generateImagePrompt, generateVeoVideoPrompts, analyzeToneAndAudience, generateImageToVideoPrompt, generateRepurposingIdeas, generateQuotes, generateImageWithImagen, editImageWithGemini, generateImagePromptSuggestions, generateEnglishText, translateText, generateTextForImage, optimizeUGCContent, suggestUGCTags, generateUGCContent, analyzeUGCPerformance } from './services/geminiService';
import type { GeneratedMetadata, EditableMetadata, ReactionStyle, OutputLength, ToneAnalysisResult, RepurposingIdea, ImageToVideoResult, QuoteCategory, ChatMessage, ActiveTab, TextCategory, GeneratedText, TextImageCategory, UGCContent, UGCStats } from './types';
import { SparklesIcon, CopyIcon, WandIcon, VideoIcon, TargetIcon, LightbulbIcon, TagIcon, ImageToVideoIcon, KeyIcon, ShareIcon, InstagramIcon, TikTokIcon, XIcon, LinkedInIcon, ChatBubbleIcon, QuoteIcon, DownloadIcon, FacebookIcon, ImageIcon, PencilIcon, SendIcon, UGCIcon, HeartIcon, SettingsIcon, HelpIcon, RefreshIcon, FolderIcon, TrashIcon } from './components/icons';
import { useToast } from './components/ToastProvider';

const App: React.FC = () => {
  // State Umum
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem('gemini_api_key') || '';
  });
  const [activeTab, setActiveTab] = useState<ActiveTab>('spiritual');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [showHelp, setShowHelp] = useState<boolean>(false);

  // State untuk fitur-fitur
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [generatedMetadata, setGeneratedMetadata] = useState<GeneratedMetadata | null>(null);
  const [editableMetadata, setEditableMetadata] = useState<EditableMetadata>({
    titles: ['', '', ''],
    descriptions: ['', '', ''],
    hashtags: [],
    cta: '',
    location: ''
  });

  const toast = useToast();

  // Handle API key change
  const handleApiKeyChange = (key: string) => {
    console.log('API Key changed:', key);
    setApiKey(key);
    localStorage.setItem('gemini_api_key', key);
    if (key.trim()) {
      toast.success('API Key berhasil disimpan!');
    }
  };

  // Handle file selection
  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    const url = URL.createObjectURL(selectedFile);
    setPreviewUrl(url);
  };

  // Handle metadata change
  const handleMetadataChange = (newMetadata: EditableMetadata) => {
    setEditableMetadata(newMetadata);
  };

  // Generate metadata
  const handleGenerateMetadata = async () => {
    if (!file || !apiKey) {
      toast.error('File dan API Key diperlukan');
      return;
    }

    setIsLoading(true);
    try {
      const metadata = await generateFacebookMetadata(file, apiKey);
      setGeneratedMetadata(metadata);
      setEditableMetadata({
        titles: metadata.titles,
        descriptions: metadata.descriptions,
        hashtags: metadata.hashtags,
        cta: metadata.cta,
        location: metadata.location
      });
      toast.success('Metadata berhasil dihasilkan!');
    } catch (error: any) {
      toast.error(error.message || 'Gagal menghasilkan metadata');
    } finally {
      setIsLoading(false);
    }
  };

  // Navigation items - Urutan sesuai gambar lama + fitur baru
  const navigationItems = [
    // === FITUR DARI GAMBAR LAMA (urutan sesuai gambar) ===
    { id: 'content', label: 'Generator Konten', icon: FacebookIcon, description: 'Generator metadata Facebook' },
    { id: 'quotes', label: 'Generator Kutipan', icon: QuoteIcon, description: 'Generator kutipan inspiratif' },
    { id: 'imageGen', label: 'Generator Gambar', icon: WandIcon, description: 'Generator gambar AI' },
    { id: 'videoPrompt', label: 'Prompt Video VEO', icon: VideoIcon, description: 'Generator prompt video' },
    { id: 'englishText', label: 'Generator Teks', icon: TagIcon, description: 'Generator teks bilingual' },
    { id: 'textForImage', label: 'Gambar Teks', icon: ImageToVideoIcon, description: 'Generator teks untuk gambar' },
    { id: 'ugcProduct', label: 'UGC Produk', icon: UGCIcon, description: 'Generator UGC produk' },
    { id: 'spiritual', label: 'Konten Spiritual', icon: HeartIcon, description: 'Generator konten spiritual dengan gambar' },
    
    // === FITUR BARU YANG DISARANKAN ===
    { id: 'caption', label: 'Caption Generator', icon: TagIcon, description: 'Generator caption untuk media sosial' },
    { id: 'templates', label: 'Template Manager', icon: FolderIcon, description: 'Kelola template konten' },
    { id: 'reaction', label: 'Caption Reaksi', icon: ChatBubbleIcon, description: 'Generator caption reaksi' },
    { id: 'imagePrompt', label: 'Prompt Gambar', icon: ImageIcon, description: 'Generator prompt gambar AI' },
    { id: 'toneAnalysis', label: 'Analisis Nada', icon: TargetIcon, description: 'Analisis nada dan audiens' },
    { id: 'repurposing', label: 'Repurposing', icon: ShareIcon, description: 'Ide konten lintas platform' },
    { id: 'imageEdit', label: 'Edit Gambar', icon: PencilIcon, description: 'Edit gambar dengan AI' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex">
      {/* Sidebar */}
      <div className={`${isSidebarOpen ? 'w-64' : 'w-16'} bg-white dark:bg-slate-800 shadow-lg border-r border-slate-200 dark:border-slate-700 flex-shrink-0 transition-all duration-300`}>
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center space-x-3">
            <SparklesIcon className="w-8 h-8 text-indigo-600" />
            {isSidebarOpen && (
                <div>
                <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  Content Generator
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  AI-Powered Tools
                </p>
                      </div>
                    )}
                  </div>
          </div>

        {/* API Key */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <div className="space-y-2">
            {isSidebarOpen && (
              <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                API Key Gemini
              </label>
            )}
            <div className="relative">
              <input
                type="password"
                value={apiKey}
                onChange={(e) => handleApiKeyChange(e.target.value)}
                placeholder={isSidebarOpen ? "Masukkan API Key Gemini" : "API Key"}
                className="w-full px-3 py-2 pr-8 text-sm border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              {apiKey && (
                <button
                  onClick={() => handleApiKeyChange('')}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-red-500 transition"
                  title="Hapus API Key"
                >
                  <TrashIcon className="w-4 h-4" />
                </button>
              )}
            </div>
            <div className={`text-xs ${apiKey && apiKey.trim() !== '' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {apiKey && apiKey.trim() !== '' ? `✓ API Key aktif (${apiKey.length} karakter)` : '⚠ API Key diperlukan'}
            </div>
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
          {navigationItems.map((item) => {
            const Icon = item.icon;
    return (
                <button 
                key={item.id}
                onClick={() => setActiveTab(item.id as ActiveTab)}
                className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors group ${
                  activeTab === item.id
                    ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700'
                }`}
                title={isSidebarOpen ? undefined : item.label}
              >
                <Icon className="w-5 h-5 mr-3 flex-shrink-0" />
                {isSidebarOpen && (
                  <div className="flex-1 text-left">
                    <div className="font-medium">{item.label}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.description}
            </div>
                </div>
            )}
                        </button>
            );
          })}
        </nav>

        {/* Footer */}
            <div className="p-4 border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center space-x-2">
                    <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              title={isSidebarOpen ? "Tutup sidebar" : "Buka sidebar"}
            >
              <SettingsIcon className="w-5 h-5" />
                    </button>
                <button
              onClick={() => setShowHelp(!showHelp)}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              title="Bantuan"
            >
              <HelpIcon className="w-5 h-5" />
                </button>
            </div>
        </div>
            </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="bg-white dark:bg-slate-800 shadow-sm border-b border-slate-200 dark:border-slate-700 px-6 py-4">
          <div className="flex items-center justify-between">
                            <div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                {navigationItems.find(item => item.id === activeTab)?.label}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {navigationItems.find(item => item.id === activeTab)?.description}
                                    </p>
                                </div>
            <div className="flex items-center space-x-2">
                                <button
                onClick={() => window.location.reload()}
                className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
                title="Refresh"
                                >
                <RefreshIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                </div>

        {/* Content Area */}
        <main className="flex-1 p-6 overflow-auto">
          {!apiKey || apiKey.trim() === '' ? (
            <div className="mb-6 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <KeyIcon className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                <div>
                  <h3 className="text-sm font-semibold text-yellow-800 dark:text-yellow-200">
                    API Key Gemini Diperlukan
                  </h3>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300">
                    Masukkan API Key Gemini di sidebar kiri untuk menggunakan fitur AI.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="mb-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
              <div className="flex items-center gap-2">
                <KeyIcon className="w-5 h-5 text-green-600 dark:text-green-400" />
                <div>
                  <h3 className="text-sm font-semibold text-green-800 dark:text-green-200">
                    API Key Gemini Aktif
                  </h3>
                  <p className="text-sm text-green-700 dark:text-green-300">
                    API Key tersimpan ({apiKey.length} karakter) - Semua fitur AI siap digunakan!
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Help Panel */}
          {showHelp && (
            <div className="mb-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-100 mb-2">
                🎯 Cara Menggunakan
              </h3>
              <div className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                <p>1. <strong>Masukkan API Key</strong> di sidebar kiri</p>
                <p>2. <strong>Pilih fitur</strong> yang ingin digunakan</p>
                <p>3. <strong>Ikuti instruksi</strong> pada setiap halaman</p>
                <p>4. <strong>Generate konten</strong> dengan tombol yang tersedia</p>
                                </div>
                            </div>
                        )}

          {/* Render Active Tab Content */}
          {activeTab === 'spiritual' && <SpiritualContentGenerator apiKey={apiKey} />}
          {activeTab === 'caption' && <CaptionGenerator apiKey={apiKey} />}
          {activeTab === 'templates' && <TemplateManager apiKey={apiKey} />}
          {activeTab === 'content' && (
            <div className="space-y-6">
                <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                <h3 className="text-xl font-semibold mb-4">Generator Metadata Facebook</h3>
                <FileUpload 
                  id="content-file-upload" 
                  onFileSelect={handleFileSelect} 
                  previewUrl={previewUrl} 
                  isLoading={isLoading} 
                  file={file} 
                />
                        <button
                  onClick={handleGenerateMetadata}
                  disabled={!file || !apiKey || isLoading}
                  className="mt-4 w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 disabled:cursor-not-allowed transition"
                        >
                  {isLoading ? 'Generating...' : 'Generate Metadata'}
                        </button>
            </div>

              {generatedMetadata && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                      <h3 className="text-xl font-semibold mb-4">Generated Metadata</h3>
                      <MetadataForm 
                        generatedMetadata={generatedMetadata}
                        editableMetadata={editableMetadata}
                        onMetadataChange={handleMetadataChange}
                        isLoading={isLoading}
                      />
                    </div>
                    
                    <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                      <h3 className="text-xl font-semibold mb-4">Preview Facebook</h3>
                      <FacebookPreview 
                        metadata={editableMetadata}
                        previewUrl={previewUrl}
                      />
                    </div>
                  </div>
                  
                  {/* Additional Features */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <button
                      onClick={() => setActiveTab('repurposing')}
                      className="p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition"
                    >
                      <div className="flex items-center space-x-3">
                        <ShareIcon className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                        <div className="text-left">
                          <h4 className="font-semibold text-indigo-900 dark:text-indigo-100">Ide Konten Lintas Platform</h4>
                          <p className="text-sm text-indigo-700 dark:text-indigo-300">Dapatkan ide konten untuk berbagai platform</p>
                        </div>
                      </div>
                    </button>
                    
                    <button
                      onClick={() => setActiveTab('toneAnalysis')}
                      className="p-4 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/40 transition"
                    >
                      <div className="flex items-center space-x-3">
                        <TargetIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                        <div className="text-left">
                          <h4 className="font-semibold text-purple-900 dark:text-purple-100">Penganalisis Nada & Audiens</h4>
                          <p className="text-sm text-purple-700 dark:text-purple-300">Dapatkan wawasan strategis</p>
                        </div>
                      </div>
                    </button>
                    
                    <button
                      onClick={() => setActiveTab('reaction')}
                      className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40 transition"
                    >
                      <div className="flex items-center space-x-3">
                        <ChatBubbleIcon className="w-6 h-6 text-green-600 dark:text-green-400" />
                        <div className="text-left">
                          <h4 className="font-semibold text-green-900 dark:text-green-100">Generator Caption Reaksi</h4>
                          <p className="text-sm text-green-700 dark:text-green-300">Buat caption reaksi yang menarik</p>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
        )}
          {activeTab === 'reaction' && <ReactionCaptionGenerator apiKey={apiKey} />}
          {activeTab === 'imagePrompt' && <ImagePromptGenerator apiKey={apiKey} />}
          {activeTab === 'videoPrompt' && <VideoPromptGenerator apiKey={apiKey} />}
          {activeTab === 'toneAnalysis' && <ToneAnalysisGenerator apiKey={apiKey} />}
          {activeTab === 'repurposing' && <RepurposingGenerator apiKey={apiKey} />}
          {activeTab === 'quotes' && <QuotesGenerator apiKey={apiKey} />}
          {activeTab === 'imageGen' && <ImageGenerator apiKey={apiKey} />}
          {activeTab === 'imageEdit' && <ImageEditor apiKey={apiKey} />}
          {activeTab === 'englishText' && <EnglishTextGenerator apiKey={apiKey} />}
          {activeTab === 'textForImage' && <TextForImageGenerator apiKey={apiKey} />}
        {activeTab === 'ugcProduct' && <UGCProductGenerator apiKey={apiKey} />}
      </main>
      </div>
    </div>
  );
};

export default App;
