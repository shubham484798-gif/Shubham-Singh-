
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { MetadataForm } from './components/MetadataForm';
import { CoverDesigner } from './components/CoverDesigner';
import { ChapterEditor } from './components/ChapterEditor';
import { BookPreview } from './components/BookPreview';
import { ViewState, Chapter, BookMetadata, GenerationState } from './types';
import * as GeminiService from './services/geminiService';

const generateId = () => Math.random().toString(36).substr(2, 9);

const App: React.FC = () => {
  // --- State Initialization with LocalStorage ---
  const [view, setView] = useState<ViewState>(ViewState.METADATA);
  
  const [metadata, setMetadata] = useState<BookMetadata>(() => {
    const saved = localStorage.getItem('kitabai_metadata');
    return saved ? JSON.parse(saved) : {
      title: '',
      subtitle: '',
      author: '',
      language: 'Hindi',
      topic: '',
      dedication: '',
      copyrightYear: new Date().getFullYear().toString(),
      coverImageBase64: null,
    };
  });

  const [chapters, setChapters] = useState<Chapter[]>(() => {
    const saved = localStorage.getItem('kitabai_chapters');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentChapterId, setCurrentChapterId] = useState<string | null>(null);
  
  const [genState, setGenState] = useState<GenerationState>({
    isGenerating: false,
    error: null,
  });

  // --- Auto-Save Effect ---
  useEffect(() => {
    localStorage.setItem('kitabai_metadata', JSON.stringify(metadata));
  }, [metadata]);

  useEffect(() => {
    localStorage.setItem('kitabai_chapters', JSON.stringify(chapters));
  }, [chapters]);

  // --- Handlers ---

  const handleAddChapter = () => {
    const newChapter: Chapter = {
      id: generateId(),
      title: 'New Chapter',
      content: ''
    };
    setChapters([...chapters, newChapter]);
    setCurrentChapterId(newChapter.id);
    setView(ViewState.CHAPTER);
  };

  const handleDeleteChapter = (id: string) => {
    const newChapters = chapters.filter(c => c.id !== id);
    setChapters(newChapters);
    if (currentChapterId === id) {
      if (newChapters.length > 0) {
        setCurrentChapterId(newChapters[0].id);
      } else {
        setCurrentChapterId(null);
        setView(ViewState.METADATA);
      }
    }
  };

  const handleUpdateChapter = (id: string, updates: Partial<Chapter>) => {
    setChapters(chapters.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const handleChapterSelect = (id: string) => {
    setCurrentChapterId(id);
    setView(ViewState.CHAPTER);
  };

  // --- AI Operations ---

  const generateOutline = async () => {
    if (!metadata.topic || !metadata.title) return;
    
    setGenState({ isGenerating: true, error: null });
    try {
      const titles = await GeminiService.generateOutline(metadata.topic, metadata.language, metadata.title);
      
      const newChapters: Chapter[] = titles.map(title => ({
        id: generateId(),
        title: title,
        content: ''
      }));

      setChapters(prev => [...prev, ...newChapters]);
      // Notify user visually? For now just done.
    } catch (err) {
      setGenState({ isGenerating: false, error: 'Failed to generate outline. Please try again.' });
    } finally {
      setGenState({ isGenerating: false, error: null });
    }
  };

  const generateChapterContent = async () => {
    if (!currentChapterId) return;
    const currentChapter = chapters.find(c => c.id === currentChapterId);
    if (!currentChapter) return;

    setGenState({ isGenerating: true, error: null });
    try {
      const newContent = await GeminiService.generateChapterContent(
        currentChapter.title,
        metadata.title,
        metadata.topic,
        metadata.language,
        currentChapter.content
      );

      handleUpdateChapter(currentChapter.id, { 
        content: currentChapter.content + (currentChapter.content ? '\n\n' : '') + newContent 
      });

    } catch (err) {
      setGenState({ isGenerating: false, error: 'Failed to generate content. Please check API key.' });
    } finally {
      setGenState({ isGenerating: false, error: null });
    }
  };

  const generateCover = async () => {
    if (!metadata.title) return;

    setGenState({ isGenerating: true, error: null });
    try {
      const base64Image = await GeminiService.generateCoverImage(
        metadata.title,
        metadata.subtitle,
        metadata.topic
      );
      setMetadata(prev => ({ ...prev, coverImageBase64: base64Image }));
    } catch (err) {
      setGenState({ isGenerating: false, error: 'Failed to generate cover image.' });
    } finally {
      setGenState({ isGenerating: false, error: null });
    }
  };

  // --- Render ---

  const renderContent = () => {
    switch (view) {
      case ViewState.METADATA:
        return (
          <MetadataForm
            metadata={metadata}
            onChange={setMetadata}
            onGenerateOutline={generateOutline}
            isGenerating={genState.isGenerating}
            hasChapters={chapters.length > 0}
          />
        );
      case ViewState.COVER:
        return (
          <CoverDesigner
            metadata={metadata}
            onGenerateCover={generateCover}
            isGenerating={genState.isGenerating}
          />
        );
      case ViewState.CHAPTER:
        const chapter = chapters.find(c => c.id === currentChapterId);
        if (!chapter) return <div className="p-8 text-slate-500">Select a chapter from the sidebar or add a new one.</div>;
        return (
          <ChapterEditor
            chapter={chapter}
            metadata={metadata}
            onUpdate={handleUpdateChapter}
            onGenerateContent={generateChapterContent}
            isGenerating={genState.isGenerating}
          />
        );
      case ViewState.PREVIEW:
        return (
          <BookPreview 
            metadata={metadata}
            chapters={chapters}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen w-full font-sans bg-slate-100 text-slate-900">
      <Sidebar
        currentView={view}
        chapters={chapters}
        currentChapterId={currentChapterId}
        onViewChange={setView}
        onChapterSelect={handleChapterSelect}
        onAddChapter={handleAddChapter}
        onDeleteChapter={handleDeleteChapter}
      />
      
      <main className="flex-1 h-full overflow-hidden relative transition-all">
        {renderContent()}
        
        {/* Global Error Toast */}
        {genState.error && (
          <div className="absolute bottom-6 right-6 bg-red-50 text-red-700 px-6 py-4 rounded-xl shadow-2xl border border-red-200 animate-bounce flex items-center gap-2 z-50">
            <span className="font-bold">Error:</span> {genState.error}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
