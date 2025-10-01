import React, { useState, useEffect } from 'react';
import { CopyIcon, DownloadIcon, SparklesIcon, SaveIcon, FolderIcon, TrashIcon, EditIcon, PlusIcon, HeartIcon, TagIcon, ImageIcon, VideoIcon } from './icons';
import { useToast } from './ToastProvider';
import { ApiKeyNotice } from './ApiKeyNotice';

interface TemplateManagerProps {
  apiKey: string;
}

interface Template {
  id: string;
  name: string;
  type: 'spiritual' | 'caption' | 'content' | 'image' | 'video';
  settings: any;
  content: any;
  createdAt: string;
  updatedAt: string;
}

const TEMPLATE_TYPES = [
  { id: 'spiritual', name: 'Konten Spiritual', icon: HeartIcon, color: 'bg-red-500' },
  { id: 'caption', name: 'Caption Generator', icon: TagIcon, color: 'bg-blue-500' },
  { id: 'content', name: 'Konten Facebook', icon: ImageIcon, color: 'bg-green-500' },
  { id: 'image', name: 'Generator Gambar', icon: ImageIcon, color: 'bg-purple-500' },
  { id: 'video', name: 'Prompt Video', icon: VideoIcon, color: 'bg-orange-500' }
];

export const TemplateManager: React.FC<TemplateManagerProps> = ({ apiKey }) => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [newTemplate, setNewTemplate] = useState<Partial<Template>>({
    name: '',
    type: 'spiritual',
    settings: {},
    content: {}
  });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('all');

  const toast = useToast();

  // Load templates from localStorage on component mount
  useEffect(() => {
    const savedTemplates = localStorage.getItem('contentTemplates');
    if (savedTemplates) {
      try {
        setTemplates(JSON.parse(savedTemplates));
      } catch (error) {
        console.error('Error loading templates:', error);
      }
    }
  }, []);

  // Save templates to localStorage whenever templates change
  useEffect(() => {
    localStorage.setItem('contentTemplates', JSON.stringify(templates));
  }, [templates]);

  const saveTemplate = () => {
    if (!newTemplate.name?.trim()) {
      toast.error('Nama template tidak boleh kosong');
      return;
    }

    const template: Template = {
      id: isEditing ? selectedTemplate!.id : `template_${Date.now()}`,
      name: newTemplate.name.trim(),
      type: newTemplate.type || 'spiritual',
      settings: newTemplate.settings || {},
      content: newTemplate.content || {},
      createdAt: isEditing ? selectedTemplate!.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    if (isEditing) {
      setTemplates(prev => prev.map(t => t.id === template.id ? template : t));
      toast.success('Template berhasil diperbarui!');
    } else {
      setTemplates(prev => [...prev, template]);
      toast.success('Template berhasil disimpan!');
    }

    setIsCreating(false);
    setIsEditing(false);
    setNewTemplate({ name: '', type: 'spiritual', settings: {}, content: {} });
    setSelectedTemplate(null);
  };

  const deleteTemplate = (templateId: string) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus template ini?')) {
      setTemplates(prev => prev.filter(t => t.id !== templateId));
      if (selectedTemplate?.id === templateId) {
        setSelectedTemplate(null);
      }
      toast.success('Template berhasil dihapus!');
    }
  };

  const duplicateTemplate = (template: Template) => {
    const duplicatedTemplate: Template = {
      ...template,
      id: `template_${Date.now()}`,
      name: `${template.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setTemplates(prev => [...prev, duplicatedTemplate]);
    toast.success('Template berhasil diduplikasi!');
  };

  const exportTemplate = (template: Template) => {
    const dataStr = JSON.stringify(template, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `template-${template.name.replace(/[^a-zA-Z0-9]/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Template berhasil diekspor!');
  };

  const importTemplate = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const template = JSON.parse(e.target?.result as string);
        if (template.name && template.type) {
          const importedTemplate: Template = {
            ...template,
            id: `template_${Date.now()}`,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          setTemplates(prev => [...prev, importedTemplate]);
          toast.success('Template berhasil diimpor!');
        } else {
          toast.error('File template tidak valid');
        }
      } catch (error) {
        toast.error('Gagal mengimpor template');
      }
    };
    reader.readAsText(file);
  };

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all' || template.type === filterType;
    return matchesSearch && matchesType;
  });

  const getTemplateIcon = (type: string) => {
    const templateType = TEMPLATE_TYPES.find(t => t.id === type);
    return templateType?.icon || TagIcon;
  };

  const getTemplateColor = (type: string) => {
    const templateType = TEMPLATE_TYPES.find(t => t.id === type);
    return templateType?.color || 'bg-slate-500';
  };

  return (
    <div className="w-full max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-3">
          <FolderIcon className="w-8 h-8 text-indigo-500" />
          Template Manager
        </h2>
        <p className="mt-2 text-lg text-slate-600 dark:text-slate-400">
          Kelola dan simpan template konten untuk digunakan kembali
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Template List */}
        <div className="space-y-6">
          {/* Search and Filter */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xl font-semibold mb-4">Template Saya</h3>
            
            {/* Search */}
            <div className="mb-4">
              <input
                type="text"
                placeholder="Cari template..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Filter */}
            <div className="mb-4">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="all">Semua Tipe</option>
                {TEMPLATE_TYPES.map(type => (
                  <option key={type.id} value={type.id}>{type.name}</option>
                ))}
              </select>
            </div>

            {/* Template List */}
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {filteredTemplates.length === 0 ? (
                <div className="text-center py-8 text-slate-500">
                  {searchQuery ? 'Tidak ada template yang cocok' : 'Belum ada template tersimpan'}
                </div>
              ) : (
                filteredTemplates.map(template => {
                  const Icon = getTemplateIcon(template.type);
                  const colorClass = getTemplateColor(template.type);
                  return (
                    <div
                      key={template.id}
                      className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                        selectedTemplate?.id === template.id
                          ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30'
                          : 'border-slate-200 dark:border-slate-600 hover:border-indigo-300'
                      }`}
                      onClick={() => setSelectedTemplate(template)}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorClass}`}>
                          <Icon className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-medium truncate">{template.name}</div>
                          <div className="text-sm text-slate-500">
                            {TEMPLATE_TYPES.find(t => t.id === template.type)?.name}
                          </div>
                          <div className="text-xs text-slate-400">
                            {new Date(template.updatedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
            <h3 className="text-xl font-semibold mb-4">Aksi</h3>
            <div className="space-y-3">
              <button
                onClick={() => {
                  setIsCreating(true);
                  setIsEditing(false);
                  setNewTemplate({ name: '', type: 'spiritual', settings: {}, content: {} });
                }}
                className="w-full flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 transition"
              >
                <PlusIcon className="w-4 h-4 mr-2" />
                Buat Template Baru
              </button>

              <label className="w-full flex items-center justify-center px-4 py-2 border border-slate-300 dark:border-slate-600 text-sm font-medium rounded-md text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer">
                <SaveIcon className="w-4 h-4 mr-2" />
                Impor Template
                <input
                  type="file"
                  accept=".json"
                  onChange={importTemplate}
                  className="hidden"
                />
              </label>

              {selectedTemplate && (
                <>
                  <button
                    onClick={() => {
                      setIsEditing(true);
                      setIsCreating(false);
                      setNewTemplate(selectedTemplate);
                    }}
                    className="w-full flex items-center justify-center px-4 py-2 border border-slate-300 dark:border-slate-600 text-sm font-medium rounded-md text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                  >
                    <EditIcon className="w-4 h-4 mr-2" />
                    Edit Template
                  </button>

                  <button
                    onClick={() => duplicateTemplate(selectedTemplate)}
                    className="w-full flex items-center justify-center px-4 py-2 border border-slate-300 dark:border-slate-600 text-sm font-medium rounded-md text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                  >
                    <CopyIcon className="w-4 h-4 mr-2" />
                    Duplikasi
                  </button>

                  <button
                    onClick={() => exportTemplate(selectedTemplate)}
                    className="w-full flex items-center justify-center px-4 py-2 border border-slate-300 dark:border-slate-600 text-sm font-medium rounded-md text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                  >
                    <DownloadIcon className="w-4 h-4 mr-2" />
                    Ekspor
                  </button>

                  <button
                    onClick={() => deleteTemplate(selectedTemplate.id)}
                    className="w-full flex items-center justify-center px-4 py-2 border border-red-300 dark:border-red-600 text-sm font-medium rounded-md text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 transition"
                  >
                    <TrashIcon className="w-4 h-4 mr-2" />
                    Hapus
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Column - Template Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Template Editor */}
          {(isCreating || isEditing) && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <h3 className="text-xl font-semibold mb-4">
                {isCreating ? 'Buat Template Baru' : 'Edit Template'}
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Nama Template
                  </label>
                  <input
                    type="text"
                    value={newTemplate.name || ''}
                    onChange={(e) => setNewTemplate({ ...newTemplate, name: e.target.value })}
                    placeholder="Masukkan nama template"
                    className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Tipe Template
                  </label>
                  <select
                    value={newTemplate.type || 'spiritual'}
                    onChange={(e) => setNewTemplate({ ...newTemplate, type: e.target.value as any })}
                    className="w-full p-3 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    {TEMPLATE_TYPES.map(type => (
                      <option key={type.id} value={type.id}>{type.name}</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={saveTemplate}
                    className="flex-1 flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 transition"
                  >
                    <SaveIcon className="w-4 h-4 mr-2" />
                    {isEditing ? 'Perbarui' : 'Simpan'}
                  </button>
                  <button
                    onClick={() => {
                      setIsCreating(false);
                      setIsEditing(false);
                      setNewTemplate({ name: '', type: 'spiritual', settings: {}, content: {} });
                    }}
                    className="flex-1 flex items-center justify-center px-4 py-2 border border-slate-300 dark:border-slate-600 text-sm font-medium rounded-md text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                  >
                    Batal
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Template Details */}
          {selectedTemplate && !isCreating && !isEditing && (
            <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-semibold">{selectedTemplate.name}</h3>
                <div className="flex gap-2">
                  <button
                    onClick={() => exportTemplate(selectedTemplate)}
                    className="p-2 text-slate-400 hover:text-indigo-500 transition"
                    title="Ekspor template"
                  >
                    <DownloadIcon className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => duplicateTemplate(selectedTemplate)}
                    className="p-2 text-slate-400 hover:text-indigo-500 transition"
                    title="Duplikasi template"
                  >
                    <CopyIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Informasi Template</h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-500">Tipe:</span>
                      <span className="ml-2 font-medium">
                        {TEMPLATE_TYPES.find(t => t.id === selectedTemplate.type)?.name}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Dibuat:</span>
                      <span className="ml-2 font-medium">
                        {new Date(selectedTemplate.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500">Diperbarui:</span>
                      <span className="ml-2 font-medium">
                        {new Date(selectedTemplate.updatedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </div>

                {Object.keys(selectedTemplate.settings).length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Pengaturan</h4>
                    <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg">
                      <pre className="text-xs text-slate-700 dark:text-slate-300 overflow-x-auto">
                        {JSON.stringify(selectedTemplate.settings, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}

                {Object.keys(selectedTemplate.content).length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-2">Konten</h4>
                    <div className="bg-slate-50 dark:bg-slate-700 p-3 rounded-lg">
                      <pre className="text-xs text-slate-700 dark:text-slate-300 overflow-x-auto">
                        {JSON.stringify(selectedTemplate.content, null, 2)}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Empty State */}
          {!selectedTemplate && !isCreating && !isEditing && (
            <div className="bg-white dark:bg-slate-800/50 p-12 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 text-center">
              <FolderIcon className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100 mb-2">
                Pilih Template
              </h3>
              <p className="text-slate-500 dark:text-slate-400">
                Pilih template dari daftar di sebelah kiri untuk melihat detailnya
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
