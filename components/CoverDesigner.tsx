import React from 'react';
import { BookMetadata } from '../types';
import { Wand2, Loader2, Download, RefreshCw } from 'lucide-react';

interface CoverDesignerProps {
  metadata: BookMetadata;
  onGenerateCover: () => void;
  isGenerating: boolean;
}

export const CoverDesigner: React.FC<CoverDesignerProps> = ({
  metadata,
  onGenerateCover,
  isGenerating
}) => {
  return (
    <div className="h-full overflow-y-auto p-8 flex flex-col items-center">
      <div className="max-w-4xl w-full">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Cover Studio</h1>
          <p className="text-slate-600">Design an eye-catching cover for "{metadata.title || 'Your Book'}"</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Controls */}
          <div className="order-2 lg:order-1 space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <h3 className="font-semibold text-slate-800 mb-4">Cover Details</h3>
              <dl className="space-y-4 text-sm">
                <div>
                  <dt className="text-slate-500">Title</dt>
                  <dd className="font-medium text-slate-900 text-lg">{metadata.title || 'Untitled'}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Subtitle</dt>
                  <dd className="font-medium text-slate-900">{metadata.subtitle || '-'}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Author</dt>
                  <dd className="font-medium text-slate-900">{metadata.author || 'Unknown Author'}</dd>
                </div>
              </dl>
            </div>

            <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
              <h3 className="font-semibold text-indigo-900 mb-2">AI Image Generation</h3>
              <p className="text-sm text-indigo-700 mb-6">
                Generate a unique background image based on your book's title and topic using Gemini.
              </p>
              
              <button
                onClick={onGenerateCover}
                disabled={isGenerating || !metadata.title}
                className={`w-full py-3 px-4 rounded-lg flex items-center justify-center gap-2 font-medium text-white shadow-md transition-all ${
                  isGenerating || !metadata.title
                    ? 'bg-slate-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg active:scale-95'
                }`}
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Generating Art...</span>
                  </>
                ) : (
                  <>
                    {metadata.coverImageBase64 ? <RefreshCw size={20} /> : <Wand2 size={20} />}
                    <span>{metadata.coverImageBase64 ? 'Regenerate Cover' : 'Generate Cover Art'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Preview Area */}
          <div className="order-1 lg:order-2 flex justify-center">
            <div className="relative w-[320px] aspect-[2/3] bg-white rounded-r-lg shadow-2xl border-l-4 border-slate-200 transform hover:scale-[1.02] transition-transform duration-300">
               {/* Spine effect */}
               <div className="absolute left-0 top-0 bottom-0 w-2 bg-gradient-to-r from-black/20 to-transparent z-10"></div>
               
               {/* Cover Content */}
               <div className="absolute inset-0 flex flex-col overflow-hidden rounded-r-lg bg-slate-100">
                  {/* Background Image */}
                  {metadata.coverImageBase64 ? (
                    <img 
                      src={metadata.coverImageBase64} 
                      alt="Book Cover" 
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center">
                      <span className="text-slate-400 font-medium">No Image</span>
                    </div>
                  )}

                  {/* Gradient Overlay for Text Readability */}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/70"></div>

                  {/* Typography Layer */}
                  <div className="relative z-10 h-full flex flex-col justify-between p-8 text-center text-white drop-shadow-lg">
                    <div className="pt-8">
                      <h1 className="font-serif text-3xl font-bold leading-tight mb-2 tracking-wide uppercase">
                        {metadata.title || "Book Title"}
                      </h1>
                      {metadata.subtitle && (
                        <p className="font-sans text-sm font-light tracking-wider opacity-90 border-t border-white/40 pt-2 inline-block px-4">
                          {metadata.subtitle}
                        </p>
                      )}
                    </div>
                    
                    <div className="pb-8">
                      <p className="font-sans text-xs uppercase tracking-[0.2em] mb-1 opacity-80">Written By</p>
                      <p className="font-serif text-lg italic font-medium">{metadata.author || "Author Name"}</p>
                    </div>
                  </div>
               </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};