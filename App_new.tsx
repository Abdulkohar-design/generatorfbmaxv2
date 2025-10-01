import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat, Type } from "@google/genai";
import { FileUpload } from './components/FileUpload';
import { MetadataForm } from './components/MetadataForm';
import { FacebookPreview } from './components/FacebookPreview';
import { UGCProductGenerator } from './components/UGCProductGenerator';
import { SpiritualContentGenerator } from './components/SpiritualContentGenerator';
import { generateFacebookMetadata, generateReactionCaption, generateImagePrompt, generateVeoVideoPrompts, analyzeToneAndAudience, generateImageToVideoPrompt, generateRepurposingIdeas, generateQuotes, generateImageWithImagen, editImageWithGemini, generateImagePromptSuggestions, generateEnglishText, translateText, generateTextForImage, optimizeUGCContent, suggestUGCTags, generateUGCContent, analyzeUGCPerformance } from './services/geminiService';
import type { GeneratedMetadata, EditableMetadata, ReactionStyle, OutputLength, ToneAnalysisResult, RepurposingIdea, ImageToVideoResult, QuoteCategory, ChatMessage, ActiveTab, TextCategory, GeneratedText, TextImageCategory, UGCContent, UGCStats } from './types';
import { SparklesIcon, CopyIcon, WandIcon, VideoIcon, TargetIcon, LightbulbIcon, TagIcon, ImageToVideoIcon, KeyIcon, ShareIcon, InstagramIcon, TikTokIcon, XIcon, LinkedInIcon, ChatBubbleIcon, QuoteIcon, DownloadIcon, FacebookIcon, ImageIcon, PencilIcon, SendIcon, UGCIcon, HeartIcon, SettingsIcon, HelpIcon, RefreshIcon } from './components/icons';
import { useToast } from './components/ToastProvider';
import { ApiKeyNotice } from './components/ApiKeyNotice';

const App: React.FC = () => {
  // State Umum
  const [apiKey, setApiKey] = useState<string>('');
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

  // Navigation items
  const navigationItems = [
    { id: 'spiritual', label: 'Konten Spiritual', icon: HeartIcon, description: 'Generator konten spiritual dengan gambar' },
    { id: 'content', label: 'Konten Facebook', icon: FacebookIcon, description: 'Generator metadata Facebook' },
    { id: 'reaction', label: 'Caption Reaksi', icon: ChatBubbleIcon, description: 'Generator caption reaksi' },
    { id: 'imagePrompt', label: 'Prompt Gambar', icon: ImageIcon, description: 'Generator prompt gambar AI' },
    { id: 'videoPrompt', label: 'Prompt Video', icon: VideoIcon, description: 'Generator prompt video' },
    { id: 'toneAnalysis', label: 'Analisis Nada', icon: TargetIcon, description: 'Analisis nada dan audiens' },
    { id: 'repurposing', label: 'Repurposing', icon: ShareIcon, description: 'Ide konten lintas platform' },
    { id: 'quotes', label: 'Kutipan', icon: QuoteIcon, description: 'Generator kutipan inspiratif' },
    { id: 'imageGen', label: 'Generator Gambar', icon: WandIcon, description: 'Generator gambar AI' },
    { id: 'imageEdit', label: 'Edit Gambar', icon: PencilIcon, description: 'Edit gambar dengan AI' },
    { id: 'englishText', label: 'Teks Inggris', icon: TagIcon, description: 'Generator teks bilingual' },
    { id: 'textForImage', label: 'Teks untuk Gambar', icon: ImageToVideoIcon, description: 'Generator teks untuk gambar' },
    { id: 'ugcProduct', label: 'UGC Produk', icon: UGCIcon, description: 'Generator UGC produk' }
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
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={isSidebarOpen ? "Masukkan API Key" : "API Key"}
              className="w-full px-3 py-2 text-sm border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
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
          {!apiKey && (
            <div className="mb-6">
              <ApiKeyNotice message="Masukkan API Key Gemini di sidebar untuk menggunakan fitur AI." />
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
                <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                  <h3 className="text-xl font-semibold mb-4">Generated Metadata</h3>
                  <MetadataForm 
                    generatedMetadata={generatedMetadata}
                    editableMetadata={editableMetadata}
                    onMetadataChange={handleMetadataChange}
                    isLoading={isLoading}
                  />
                </div>
              )}
            </div>
          )}
          {activeTab === 'ugcProduct' && <UGCProductGenerator apiKey={apiKey} />}
        </main>
      </div>
    </div>
  );
};

export default App;
