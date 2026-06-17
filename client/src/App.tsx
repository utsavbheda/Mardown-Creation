import React, { useState } from 'react';
import axios from 'axios';
import { ThemeProvider } from './context/ThemeContext';
import { ThemeToggle } from './components/ThemeToggle';
import { FileUploader } from './components/FileUploader';
import { MarkdownPreview } from './components/MarkdownPreview';
import { FileStack, Download, RefreshCw, AlertCircle } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface ConversionResult {
  id: string;
  originalName: string;
  markdown?: string;
  originalSize?: number;
  convertedSize?: number;
  conversionTime?: number;
  status: 'success' | 'error';
  error?: string;
}

const API_URL = 'http://localhost:5000/api/convert';

interface SortableItemProps {
  result: ConversionResult;
}

function SortableItem({ result }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: result.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing">
      {result.status === 'success' && result.markdown ? (
        <MarkdownPreview
          filename={result.originalName}
          markdown={result.markdown}
          stats={{
            originalSize: result.originalSize || 0,
            convertedSize: result.convertedSize || 0,
            conversionTime: result.conversionTime || 0
          }}
        />
      ) : (
        <div className="p-4 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertCircle className="text-red-500" />
            <div>
              <p className="font-medium text-red-700 dark:text-red-400">{result.originalName}</p>
              <p className="text-sm text-red-600 dark:text-red-500">Failed: {result.error}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AppContent() {
  const [results, setResults] = useState<ConversionResult[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleFilesSelected = async (files: File[]) => {
    setIsUploading(true);
    setError(null);
    setUploadProgress(0);

    const formData = new FormData();
    files.forEach(file => formData.append('files', file));

    try {
      const response = await axios.post<ConversionResult[]>(API_URL, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / (progressEvent.total || 1));
          setUploadProgress(percentCompleted);
        }
      });
      setResults(prev => [...response.data, ...prev]);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to convert files');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setResults((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const downloadAllAsZip = async () => {
    const successfulResults = results.filter(r => r.status === 'success' && r.markdown);
    if (successfulResults.length === 0) return;

    try {
      const response = await axios.post(`${API_URL}/download-zip`, {
        files: successfulResults.map(r => ({ name: r.originalName, content: r.markdown }))
      }, { responseType: 'blob' });

      const url = URL.createObjectURL(new Blob([response.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'converted_files.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      alert('Failed to download ZIP');
    }
  };

  const clearResults = () => setResults([]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-10 border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-primary-600 rounded-lg text-white">
              <FileStack size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight">MarkDownify</h1>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-12">
          {/* Hero Section */}
          <section className="text-center space-y-4">
            <h2 className="text-4xl font-extrabold sm:text-5xl">
              Convert Documents to <span className="text-primary-600">Markdown</span>
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Transform your DOCX, PDF, HTML, and TXT files into clean, web-ready Markdown instantly.
            </p>
          </section>

          {/* Upload Section */}
          <section>
            <FileUploader onFilesSelected={handleFilesSelected} isUploading={isUploading} />

            {isUploading && (
              <div className="mt-8 flex flex-col items-center gap-3">
                <div className="w-full max-w-md bg-gray-200 dark:bg-gray-700 rounded-full h-2.5">
                  <div
                    className="bg-primary-600 h-2.5 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <div className="flex items-center gap-2">
                   <RefreshCw className="animate-spin text-primary-600" size={20} />
                   <p className="text-gray-600 dark:text-gray-400">Uploading & Converting... {uploadProgress}%</p>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-8 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-3 text-red-600 dark:text-red-400">
                <AlertCircle />
                <p>{error}</p>
              </div>
            )}
          </section>

          {/* Results Section */}
          {results.length > 0 && (
            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <h3 className="text-2xl font-bold">Converted Files</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Drag to reorder</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={clearResults}
                    className="text-sm font-medium text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  >
                    Clear All
                  </button>
                  <button
                    onClick={downloadAllAsZip}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900 rounded-lg text-sm font-bold hover:opacity-90 transition-opacity"
                  >
                    <Download size={16} />
                    Download All (ZIP)
                  </button>
                </div>
              </div>

              <div className="space-y-8">
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext
                    items={results}
                    strategy={verticalListSortingStrategy}
                  >
                    {results.map((result) => (
                      <SortableItem key={result.id} result={result} />
                    ))}
                  </SortableContext>
                </DndContext>
              </div>
            </section>
          )}
        </div>
      </main>

      <footer className="py-8 border-t border-gray-200 dark:border-gray-800">
        <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
          <p>© {new Date().getFullYear()} MarkDownify. Production-ready file converter.</p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;
