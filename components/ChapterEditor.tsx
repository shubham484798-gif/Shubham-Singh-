
import React, { useRef, useState } from 'react';
import { Chapter, BookMetadata } from '../types';
import { Loader2, Sparkles, ImagePlus } from 'lucide-react';
import * as GeminiService from '../services/geminiService';

interface ChapterEditorProps {
  chapter: Chapter;
  metadata: BookMetadata;
  onUpdate: (id: string, updates: Partial<Chapter>) => void;
  onGenerateContent: () => void;
  isGenerating: boolean;
}

export const ChapterEditor: React.FC<ChapterEditorProps> = ({
  chapter,
  metadata,
  onUpdate,
  onGenerateContent,
  isGenerating: globalIsGenerating
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isCreatingImage, setIsCreatingImage] = useState(false);

  const handleInsertIllustration = async () => {
    if (!textareaRef.current) return;
    
    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    
    // Get context: either the selected text, or the paragraph before the cursor
    let context = textarea.value.substring(start, end).trim();
    
    if (!context) {
      // If no selection, grab the last 200 chars before cursor to understand context
      const textBefore = textarea.value.substring(0, start);
      context = textBefore.slice(-300);
    }

    if (!context) {
      alert("Please write some text or select a paragraph to illustrate first.");
      return;
    }

    setIsCreatingImage(true);
    try {
      const base64Image = await GeminiService.generateIllustration(context, metadata.title, metadata.topic);
      
      // Markdown image syntax
      const imageMarkdown = `\n\n![Illustration based on: ${context.substring(0, 30)}...](${base64Image})\n\n`;
      
      // Insert into textarea
      const newContent = 
        textarea.value.substring(0, end) + 
        imageMarkdown + 
        textarea.value.substring(end);
      
      onUpdate(chapter.id, { content: newContent });
    } catch (e) {
      alert("Could not generate illustration. Please try again.");
    } finally {
      setIsCreatingImage(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Editor Toolbar */}
      <div className="flex items-center justify-between px-8 py-4 border-b border-slate-200 bg-white shadow-sm z-10 sticky top-0">
        <div className="flex-1 mr-4">
          <input
            type="text"
            value={chapter.title}
            onChange={(e) => onUpdate(chapter.id, { title: e.target.value })}
            className="w-full text-3xl font-serif font-bold text-slate-900 placeholder-slate-300 outline-none bg-transparent"
            placeholder="Chapter Title"
          />
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={handleInsertIllustration}
            disabled={globalIsGenerating || isCreatingImage}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-indigo-200 ${
              isCreatingImage
                ? 'bg-indigo-50 text-indigo-400 cursor-not-allowed'
                : 'bg-white text-indigo-600 hover:bg-indigo-50'
            }`}
            title="Create an AI illustration for the selected text"
          >
            {isCreatingImage ? <Loader2 size={16} className="animate-spin" /> : <ImagePlus size={16} />}
            <span>{isCreatingImage ? 'Painting...' : 'Add Image'}</span>
          </button>

          <button
            onClick={onGenerateContent}
            disabled={globalIsGenerating || isCreatingImage}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              globalIsGenerating
                ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md'
            }`}
            title="Generate or continue content with AI"
          >
            {globalIsGenerating ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
            <span>{chapter.content ? 'Continue Writing' : 'Draft Chapter'}</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-slate-100 p-8">
        <div className="max-w-3xl mx-auto min-h-full bg-white shadow-md rounded-lg overflow-hidden relative">
           <textarea
            ref={textareaRef}
            value={chapter.content}
            onChange={(e) => onUpdate(chapter.id, { content: e.target.value })}
            placeholder="Start writing your masterpiece here... select text and click 'Add Image' to visualize scenes."
            className="w-full h-full min-h-[800px] p-12 resize-none outline-none text-lg leading-relaxed font-serif text-slate-900 placeholder-slate-300 bg-white"
            style={{ minHeight: 'calc(100vh - 200px)' }}
           />
           {/* Visual hint for Markdown images in raw text mode */}
           {chapter.content.includes('![') && (
             <div className="absolute bottom-4 right-4 text-xs text-slate-400 bg-white/80 p-2 rounded backdrop-blur-sm border border-slate-100">
               Contains hidden images (Visible in Preview)
             </div>
           )}
        </div>
      </div>
      
      {/* Footer Info */}
      <div className="px-6 py-3 bg-white border-t border-slate-200 text-xs font-medium text-slate-500 flex justify-between items-center shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
        <span>{chapter.content.split(/\s+/).filter(Boolean).length} words</span>
        <span className="bg-slate-100 px-2 py-1 rounded text-slate-600">{metadata.language} Mode</span>
      </div>
    </div>
  );
};
