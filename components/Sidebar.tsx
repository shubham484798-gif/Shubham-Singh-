
import React from 'react';
import { Book, FileText, Image as ImageIcon, Plus, Trash2, Eye } from 'lucide-react';
import { ViewState, Chapter } from '../types';

interface SidebarProps {
  currentView: ViewState;
  chapters: Chapter[];
  currentChapterId: string | null;
  onViewChange: (view: ViewState) => void;
  onChapterSelect: (id: string) => void;
  onAddChapter: () => void;
  onDeleteChapter: (id: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  chapters,
  currentChapterId,
  onViewChange,
  onChapterSelect,
  onAddChapter,
  onDeleteChapter,
}) => {
  return (
    <div className="w-64 bg-slate-900 text-slate-300 flex flex-col h-full border-r border-slate-700 shadow-xl print:hidden">
      <div className="p-6 border-b border-slate-800 flex items-center gap-2">
        <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-500/30">
          K
        </div>
        <span className="text-xl font-bold text-white tracking-tight">KitabAI</span>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        {/* Essentials Section */}
        <div className="px-4 mb-6">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Create</h3>
          <nav className="space-y-1">
            <button
              onClick={() => onViewChange(ViewState.METADATA)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200 ${
                currentView === ViewState.METADATA ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Book size={18} />
              <span>Details & Metadata</span>
            </button>
            <button
              onClick={() => onViewChange(ViewState.COVER)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200 ${
                currentView === ViewState.COVER ? 'bg-indigo-600 text-white shadow-md' : 'hover:bg-slate-800 hover:text-white'
              }`}
            >
              <ImageIcon size={18} />
              <span>Cover Design</span>
            </button>
          </nav>
        </div>

        {/* Chapters Section */}
        <div className="px-4 mb-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Write</h3>
            <button 
              onClick={onAddChapter}
              className="text-slate-400 hover:text-white hover:bg-slate-800 rounded p-1 transition-colors"
              title="Add Chapter"
            >
              <Plus size={16} />
            </button>
          </div>
          
          <div className="space-y-1">
            {chapters.length === 0 && (
              <p className="text-xs text-slate-600 italic px-2">No chapters created yet.</p>
            )}
            {chapters.map((chapter, index) => (
              <div 
                key={chapter.id} 
                className={`group flex items-center justify-between w-full px-3 py-2 rounded-md text-sm transition-all duration-200 cursor-pointer ${
                  currentView === ViewState.CHAPTER && currentChapterId === chapter.id 
                    ? 'bg-slate-800 text-indigo-300 border-l-2 border-indigo-500' 
                    : 'hover:bg-slate-800/50 hover:text-white'
                }`}
                onClick={() => onChapterSelect(chapter.id)}
              >
                <div className="flex items-center gap-3 overflow-hidden">
                  <span className="text-xs font-mono opacity-50 w-4">{index + 1}</span>
                  <span className="truncate flex-1">{chapter.title}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteChapter(chapter.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-opacity"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Finalize Section */}
        <div className="px-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Publish</h3>
          <button
              onClick={() => onViewChange(ViewState.PREVIEW)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-200 ${
                currentView === ViewState.PREVIEW ? 'bg-emerald-600 text-white shadow-md' : 'text-emerald-400 hover:bg-slate-800 hover:text-emerald-300'
              }`}
            >
              <Eye size={18} />
              <span>Preview & Export</span>
            </button>
        </div>
      </div>

      <div className="p-4 border-t border-slate-800 text-xs text-slate-600 text-center">
        Powered by Google Gemini 2.5
      </div>
    </div>
  );
};
