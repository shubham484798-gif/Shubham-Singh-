
import React from 'react';
import { BookMetadata } from '../types';
import { Wand2, Loader2, BookOpen, AlertCircle } from 'lucide-react';

interface MetadataFormProps {
  metadata: BookMetadata;
  onChange: (data: BookMetadata) => void;
  onGenerateOutline: () => void;
  isGenerating: boolean;
  hasChapters: boolean;
}

export const MetadataForm: React.FC<MetadataFormProps> = ({
  metadata,
  onChange,
  onGenerateOutline,
  isGenerating,
  hasChapters
}) => {
  const handleChange = (field: keyof BookMetadata, value: string) => {
    onChange({ ...metadata, [field]: value });
  };

  return (
    <div className="max-w-4xl mx-auto p-8 animate-fade-in pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Book Essentials</h1>
        <p className="text-slate-600">Start by defining the core identity of your E-book.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Left Column: Basic Info */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
              <BookOpen size={20} className="text-indigo-600" />
              Title Page Info
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Book Title</label>
                <input
                  type="text"
                  value={metadata.title}
                  onChange={(e) => handleChange('title', e.target.value)}
                  placeholder="e.g. Dreams of Flight"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Subtitle <span className="text-slate-400 font-normal">(Optional)</span></label>
                <input
                  type="text"
                  value={metadata.subtitle}
                  onChange={(e) => handleChange('subtitle', e.target.value)}
                  placeholder="e.g. A 7-Day Guide to Changing Your Life"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Author Name</label>
                <input
                  type="text"
                  value={metadata.author}
                  onChange={(e) => handleChange('author', e.target.value)}
                  placeholder="Your Name"
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 bg-white"
                />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
             <h2 className="text-lg font-semibold text-slate-800 mb-4">Topic & AI Settings</h2>
             <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">What is your book about?</label>
                  <textarea
                    value={metadata.topic}
                    onChange={(e) => handleChange('topic', e.target.value)}
                    placeholder="Describe the subject matter. The AI will use this to generate the outline and content."
                    rows={4}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none text-slate-900 bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Content Language</label>
                  <select
                    value={metadata.language}
                    onChange={(e) => handleChange('language', e.target.value as 'Hindi' | 'English')}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 bg-white"
                  >
                    <option value="English">English</option>
                    <option value="Hindi">Hindi (हिंदी)</option>
                  </select>
                </div>
             </div>
          </div>
        </div>

        {/* Right Column: Legal & Dedication */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Dedication & Copyright</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Dedication</label>
                <textarea
                  value={metadata.dedication}
                  onChange={(e) => handleChange('dedication', e.target.value)}
                  placeholder="Who is this book dedicated to?"
                  rows={3}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none text-slate-900 bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Copyright Year</label>
                <input
                  type="text"
                  value={metadata.copyrightYear}
                  onChange={(e) => handleChange('copyrightYear', e.target.value)}
                  placeholder={new Date().getFullYear().toString()}
                  className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-slate-900 bg-white"
                />
                <p className="text-xs text-slate-500 mt-2">
                  Example Output: © {metadata.copyrightYear || new Date().getFullYear()} {metadata.author || "[Author]"}. All rights reserved.
                </p>
              </div>
            </div>
          </div>

          {/* AI Action Area */}
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 p-6 rounded-xl border border-indigo-100">
            <h2 className="text-lg font-semibold text-indigo-900 mb-2">Ready to start?</h2>
            <p className="text-sm text-indigo-700 mb-6">
              Gemini can generate a complete Table of Contents based on your title and topic.
            </p>
            
            {hasChapters ? (
              <div className="flex items-start gap-2 text-amber-700 bg-amber-50 p-3 rounded-lg border border-amber-200 mb-4">
                <AlertCircle size={20} className="shrink-0 mt-0.5" />
                <p className="text-sm">You already have chapters. Generating a new outline will append to the existing list.</p>
              </div>
            ) : null}

            <button
              onClick={onGenerateOutline}
              disabled={isGenerating || !metadata.topic || !metadata.title}
              className={`w-full py-3 px-4 rounded-lg flex items-center justify-center gap-2 font-medium text-white shadow-md transition-all ${
                isGenerating || !metadata.topic || !metadata.title
                  ? 'bg-slate-400 cursor-not-allowed'
                  : 'bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg active:scale-95'
              }`}
            >
              {isGenerating ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Thinking...</span>
                </>
              ) : (
                <>
                  <Wand2 size={20} />
                  <span>Generate Outline with AI</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
