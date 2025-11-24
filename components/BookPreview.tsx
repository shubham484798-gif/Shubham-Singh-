
import React from 'react';
import { BookMetadata, Chapter } from '../types';
import { Printer, FileText, Share2, Globe, UserCircle2, MoreHorizontal, Heart, MessageCircle, Send } from 'lucide-react';

interface BookPreviewProps {
  metadata: BookMetadata;
  chapters: Chapter[];
}

// Simple Markdown Parser with Image Support
const MarkdownText: React.FC<{ content: string }> = ({ content }) => {
  if (!content) return <p className="text-slate-400 italic">[This chapter is empty]</p>;

  const lines = content.split('\n');
  
  return (
    <>
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return <br key={i} className="mb-2" />;
        
        // Image Parsing: ![Alt](Url)
        if (trimmed.startsWith('![') && trimmed.includes('](')) {
            const alt = trimmed.substring(2, trimmed.indexOf(']'));
            const src = trimmed.substring(trimmed.indexOf('](') + 2, trimmed.lastIndexOf(')'));
            return (
                <div key={i} className="my-4 -mx-6 md:-mx-8 bg-slate-50 border-y border-slate-100">
                    <img 
                        src={src} 
                        alt={alt} 
                        className="w-full h-auto object-cover max-h-[500px]" 
                    />
                    <p className="px-6 py-2 text-sm text-slate-500 italic border-t border-slate-100 bg-white">{alt.replace('Illustration based on: ', '')}</p>
                </div>
            );
        }

        // Headers
        if (trimmed.startsWith('### ')) {
          return <h4 key={i} className="text-lg font-bold text-slate-900 mt-4 mb-2">{trimmed.replace('### ', '')}</h4>;
        }
        if (trimmed.startsWith('## ')) {
          return <h3 key={i} className="text-xl font-bold text-slate-900 mt-6 mb-3">{trimmed.replace('## ', '')}</h3>;
        }
        if (trimmed.startsWith('# ')) {
          return <h2 key={i} className="text-2xl font-bold text-slate-900 mt-8 mb-4">{trimmed.replace('# ', '')}</h2>;
        }

        // Bold text parsing
        const parts = trimmed.split(/(\*\*.*?\*\*)/g);
        
        return (
          <p key={i} className="mb-3 text-slate-800 leading-relaxed text-[17px] font-serif">
            {parts.map((part, j) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return <strong key={j} className="font-bold text-slate-900">{part.slice(2, -2)}</strong>;
              }
              const italicParts = part.split(/(\*.*?\*)/g);
              if (italicParts.length > 1) {
                return (
                  <span key={j}>
                    {italicParts.map((ip, k) => {
                       if (ip.startsWith('*') && ip.endsWith('*')) {
                         return <em key={k} className="italic text-slate-700">{ip.slice(1, -1)}</em>
                       }
                       return <span key={k}>{ip}</span>
                    })}
                  </span>
                )
              }
              return <span key={j}>{part}</span>;
            })}
          </p>
        );
      })}
    </>
  );
};

export const BookPreview: React.FC<BookPreviewProps> = ({ metadata, chapters }) => {
  
  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: metadata.title,
          text: `Check out my new book: ${metadata.title} by ${metadata.author}`,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      alert("Sharing is not supported on this device/browser.");
    }
  };

  const handleDownloadTxt = () => {
    let textContent = `TITLE: ${metadata.title}\n`;
    textContent += `AUTHOR: ${metadata.author}\n\n`;
    chapters.forEach((chapter, index) => {
      textContent += `CHAPTER ${index + 1}: ${chapter.title}\n`;
      const cleanContent = chapter.content.replace(/!\[.*?\]\(.*?\)/g, '[Image Omitted]');
      textContent += `${cleanContent}\n\n`;
    });

    const element = document.createElement("a");
    const file = new Blob([textContent], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `${(metadata.title || 'book').replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
    document.body.appendChild(element); 
    element.click();
    document.body.removeChild(element);
  };

  const handlePublishHtml = () => {
    // Inject rendered HTML content
    const formatContent = (text: string) => {
      return text
        .split('\n')
        .map(line => {
          const trimmed = line.trim();
          if(!trimmed) return '<br>';
          
          if (trimmed.startsWith('![')) {
            const alt = trimmed.substring(2, trimmed.indexOf(']'));
            const src = trimmed.substring(trimmed.indexOf('](') + 2, trimmed.lastIndexOf(')'));
            return `
              <div class="post-image-container">
                <img src="${src}" alt="${alt}" class="post-image" />
              </div>`;
          }

          if(trimmed.startsWith('##')) return `<h3>${trimmed.replace(/#/g, '')}</h3>`;
          
          let formattedLine = trimmed
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>');
            
          return `<p>${formattedLine}</p>`;
        })
        .join('');
    };

    const chapterCards = chapters.map((chapter, index) => `
      <div class="card">
        <div class="card-header">
           <div class="user-avatar">${metadata.author.charAt(0)}</div>
           <div class="user-info">
              <div class="author-name">${metadata.author}</div>
              <div class="post-meta">Chapter ${index + 1} • <span class="chapter-title">${chapter.title}</span></div>
           </div>
        </div>
        <div class="card-body">
           ${formatContent(chapter.content)}
        </div>
        <div class="card-footer">
           <div class="action-btn">❤️ Like</div>
           <div class="action-btn">💬 Comment</div>
           <div class="action-btn">↪ Share</div>
        </div>
      </div>
    `).join('');

    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${metadata.title}</title>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Roboto:wght@400;500;700&family=Merriweather:wght@300;400;700&display=swap" rel="stylesheet">
    <style>
        :root { --bg: #f0f2f5; --card: #ffffff; --text: #050505; --text-light: #65676b; --primary: #1877f2; }
        body { background-color: var(--bg); color: var(--text); font-family: 'Segoe UI', Helvetica, Arial, sans-serif; margin: 0; padding-bottom: 40px; }
        
        .navbar { position: sticky; top: 0; background: var(--card); padding: 0 16px; box-shadow: 0 1px 2px rgba(0,0,0,0.1); height: 60px; display: flex; align-items: center; justify-content: space-between; z-index: 100; }
        .nav-logo { font-weight: bold; font-size: 1.5rem; color: var(--primary); }
        .nav-title { font-weight: 600; font-size: 1rem; color: var(--text); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; max-width: 200px; }
        
        .container { max-width: 680px; margin: 0 auto; padding-top: 20px; }
        
        .card { background: var(--card); border-radius: 8px; box-shadow: 0 1px 2px rgba(0,0,0,0.1); margin-bottom: 16px; overflow: hidden; }
        
        /* Cover Card */
        .cover-card .cover-img { width: 100%; display: block; max-height: 500px; object-fit: cover; }
        .cover-details { padding: 16px; }
        .book-title { font-size: 1.75rem; font-weight: 800; margin: 0 0 4px 0; font-family: 'Noto Sans Devanagari', sans-serif; }
        .book-subtitle { font-size: 1rem; color: var(--text-light); margin-bottom: 12px; }
        
        /* Chapter Card */
        .card-header { padding: 12px 16px; display: flex; align-items: center; }
        .user-avatar { width: 40px; height: 40px; border-radius: 50%; background-color: #e4e6eb; display: flex; align-items: center; justify-content: center; font-weight: bold; color: var(--text-light); margin-right: 10px; }
        .user-info { display: flex; flex-direction: column; }
        .author-name { font-weight: 600; font-size: 0.95rem; color: var(--text); }
        .post-meta { font-size: 0.8rem; color: var(--text-light); }
        .chapter-title { font-weight: 500; color: var(--text); }
        
        .card-body { padding: 4px 16px 16px 16px; font-family: 'Merriweather', 'Noto Sans Devanagari', serif; font-size: 1.1rem; line-height: 1.6; color: #1c1e21; }
        .card-body p { margin-bottom: 1rem; }
        .card-body h3 { font-family: 'Segoe UI', sans-serif; font-size: 1.3rem; margin-top: 1.5rem; }
        
        .post-image-container { margin: 10px -16px; background: #f0f2f5; }
        .post-image { width: 100%; display: block; height: auto; }
        
        .card-footer { border-top: 1px solid #ced0d4; padding: 4px; display: flex; }
        .action-btn { flex: 1; padding: 8px; text-align: center; color: var(--text-light); font-weight: 600; font-size: 0.9rem; cursor: pointer; border-radius: 4px; }
        .action-btn:hover { background-color: #f2f3f5; }

        @media print {
           body { background: white; }
           .navbar, .card-footer { display: none; }
           .container { max-width: 100%; }
           .card { box-shadow: none; margin-bottom: 40px; border-bottom: 2px solid #eee; border-radius: 0; }
        }
    </style>
</head>
<body>
    <div class="navbar">
        <div class="nav-logo">KitabAI</div>
        <div class="nav-title">${metadata.title}</div>
    </div>

    <div class="container">
        <!-- Cover Post -->
        <div class="card cover-card">
            ${metadata.coverImageBase64 ? `<img src="${metadata.coverImageBase64}" class="cover-img" alt="Cover">` : ''}
            <div class="cover-details">
                <h1 class="book-title">${metadata.title}</h1>
                ${metadata.subtitle ? `<p class="book-subtitle">${metadata.subtitle}</p>` : ''}
                <p style="font-size: 0.9rem; color: #65676b;">By <strong>${metadata.author}</strong> • ${metadata.copyrightYear}</p>
                ${metadata.dedication ? `<p style="margin-top:10px; font-style:italic; color:#65676b;">Dedicated to: ${metadata.dedication}</p>` : ''}
            </div>
            <div class="card-footer">
                <div class="action-btn">📖 Start Reading</div>
                <div class="action-btn">↪ Share Book</div>
            </div>
        </div>

        <!-- Chapters -->
        ${chapterCards}
        
        <div style="text-align: center; color: #65676b; font-size: 0.9rem; padding: 20px;">
            End of Book • Generated with KitabAI
        </div>
    </div>
</body>
</html>`;

    const element = document.createElement("a");
    const file = new Blob([htmlContent], {type: 'text/html'});
    element.href = URL.createObjectURL(file);
    element.download = `${(metadata.title || 'book').replace(/[^a-z0-9]/gi, '_').toLowerCase()}.html`;
    document.body.appendChild(element); 
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="h-full overflow-hidden flex flex-col bg-[#f0f2f5]">
      {/* Sticky Feed Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold shadow-sm">
                {metadata.author ? metadata.author.charAt(0).toUpperCase() : 'A'}
            </div>
            <div>
                <h2 className="font-bold text-slate-900 leading-tight">{metadata.title || 'Untitled Book'}</h2>
                <p className="text-xs text-slate-500">{metadata.author || 'Author'}</p>
            </div>
        </div>

        <div className="flex items-center gap-2">
           <button onClick={handlePublishHtml} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full text-sm font-medium transition-colors shadow-sm">
              <Globe size={16} />
              <span className="hidden sm:inline">Publish Webpage</span>
           </button>
           <button onClick={handlePrint} className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors" title="Print / Save PDF">
              <Printer size={20} />
           </button>
           <button onClick={handleDownloadTxt} className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors" title="Download Text">
              <FileText size={20} />
           </button>
           <button onClick={handleShare} className="p-2 text-slate-600 hover:bg-slate-100 rounded-full transition-colors" title="Share">
              <Share2 size={20} />
           </button>
        </div>
      </div>

      {/* Feed Content */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-20 scroll-smooth">
        <div className="max-w-[680px] mx-auto space-y-6">
            
            {/* Cover Post */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden animate-fade-in">
                {/* Header */}
                <div className="p-4 flex items-center justify-between">
                     <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                            K
                        </div>
                        <div>
                            <p className="font-bold text-slate-900 text-sm">KitabAI Studio</p>
                            <p className="text-xs text-slate-500">Just now • <Globe size={10} className="inline ml-0.5" /></p>
                        </div>
                     </div>
                     <MoreHorizontal className="text-slate-400" size={20} />
                </div>

                {/* Content */}
                <div className="px-4 pb-2">
                    <p className="text-slate-800 mb-2">Proudly presenting my new book: <strong>{metadata.title}</strong>! 📚✨</p>
                    {metadata.topic && <p className="text-slate-600 text-sm mb-3">#About: {metadata.topic}</p>}
                </div>

                {/* Image */}
                {metadata.coverImageBase64 ? (
                    <img src={metadata.coverImageBase64} alt="Cover" className="w-full h-auto object-cover max-h-[600px] bg-slate-100" />
                ) : (
                    <div className="w-full h-64 bg-slate-100 flex items-center justify-center text-slate-400">
                        No Cover Image Generated
                    </div>
                )}

                {/* Footer Stats/Actions */}
                <div className="px-4 py-3 flex items-center justify-between text-slate-500 text-sm border-b border-slate-100">
                    <div className="flex items-center gap-1">👍 You and 1.2K others</div>
                    <div>{chapters.length} Chapters • 500 Shares</div>
                </div>
                <div className="px-2 py-1 flex items-center justify-between">
                    <button className="flex-1 py-2 hover:bg-slate-50 rounded-lg flex items-center justify-center gap-2 text-slate-600 font-medium transition-colors">
                        <Heart size={20} /> Like
                    </button>
                    <button className="flex-1 py-2 hover:bg-slate-50 rounded-lg flex items-center justify-center gap-2 text-slate-600 font-medium transition-colors">
                        <MessageCircle size={20} /> Comment
                    </button>
                    <button onClick={handleShare} className="flex-1 py-2 hover:bg-slate-50 rounded-lg flex items-center justify-center gap-2 text-slate-600 font-medium transition-colors">
                        <Share2 size={20} /> Share
                    </button>
                </div>
            </div>

            {/* Chapter Posts */}
            {chapters.map((chapter, index) => (
                <div key={chapter.id} className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    {/* Post Header */}
                    <div className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                             <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 font-bold overflow-hidden">
                                {metadata.author ? metadata.author.charAt(0) : <UserCircle2 />}
                             </div>
                             <div>
                                 <p className="font-bold text-slate-900 text-sm">{metadata.author || 'Author'}</p>
                                 <p className="text-xs text-slate-500">Chapter {index + 1} • <Globe size={10} className="inline ml-0.5" /></p>
                             </div>
                        </div>
                        <MoreHorizontal className="text-slate-400" size={20} />
                    </div>

                    {/* Chapter Title Area */}
                    <div className="px-4 pb-2">
                        <h2 className="text-xl font-bold text-slate-900 mb-1">{chapter.title}</h2>
                    </div>

                    {/* Content */}
                    <div className="px-4 pb-4">
                        <MarkdownText content={chapter.content} />
                    </div>

                    {/* Actions */}
                    <div className="px-2 py-1 flex items-center justify-between border-t border-slate-100">
                        <button className="flex-1 py-2 hover:bg-slate-50 rounded-lg flex items-center justify-center gap-2 text-slate-600 font-medium transition-colors">
                            <Heart size={18} /> Like
                        </button>
                        <button className="flex-1 py-2 hover:bg-slate-50 rounded-lg flex items-center justify-center gap-2 text-slate-600 font-medium transition-colors">
                            <MessageCircle size={18} /> Comment
                        </button>
                        <button className="flex-1 py-2 hover:bg-slate-50 rounded-lg flex items-center justify-center gap-2 text-slate-600 font-medium transition-colors">
                            <Send size={18} /> Send
                        </button>
                    </div>
                </div>
            ))}

            <div className="text-center pt-8 pb-12 text-slate-400 text-sm">
                <p>End of Preview</p>
                <div className="w-2 h-2 bg-slate-300 rounded-full mx-auto mt-2"></div>
            </div>

        </div>
      </div>
    </div>
  );
};
