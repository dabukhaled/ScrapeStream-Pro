
import React, { useState, useRef, useEffect } from 'react';
import { ExtractedVideoCandidate } from '../types';

interface BrowserFrameProps {
  currentUrl: string;
  onAnalyze: (url: string) => void;
  onNavigate: (url: string) => void;
  onAddToFavorites: (url: string, title?: string) => void;
  onAddToPlaylist: (url: string, title?: string) => void;
}

const BrowserFrame: React.FC<BrowserFrameProps> = ({ 
    currentUrl, 
    onAnalyze, 
    onNavigate, 
    onAddToFavorites, 
    onAddToPlaylist 
}) => {
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number, visible: boolean }>({ x: 0, y: 0, visible: false });
  const [inputUrl, setInputUrl] = useState(currentUrl);
  const [isLoading, setIsLoading] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
      setInputUrl(currentUrl);
      setIsLoading(true);
  }, [currentUrl]);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    const x = Math.min(e.pageX, window.innerWidth - 220);
    const y = Math.min(e.pageY, window.innerHeight - 250);
    setContextMenu({ x, y, visible: true });
  };

  const closeMenu = () => setContextMenu({ ...contextMenu, visible: false });

  const handleGo = () => {
      let finalUrl = inputUrl;
      if (!finalUrl.startsWith('http')) {
          if (finalUrl.includes('.') && !finalUrl.includes(' ')) {
              finalUrl = 'https://' + finalUrl;
          } else {
              finalUrl = 'https://www.google.com/search?q=' + encodeURIComponent(finalUrl);
          }
      }
      onNavigate(finalUrl);
  }

  const handleReload = () => {
    setIsLoading(true); 
    const u = currentUrl; 
    onNavigate(''); 
    setTimeout(() => onNavigate(u), 10);
  }

  return (
    <div className="flex flex-col h-full bg-white relative" onClick={closeMenu} onContextMenu={handleContextMenu}>
      {/* Chrome-like Tab Bar */}
      <div className="h-9 bg-gray-900 flex items-end px-2 space-x-1 border-b border-gray-900 select-none">
          <div className="bg-gray-800 text-gray-200 px-4 py-1.5 rounded-t-lg text-xs flex items-center gap-2 max-w-xs border-t border-l border-r border-gray-700 relative">
             <img src={`https://www.google.com/s2/favicons?domain=${currentUrl}`} className="w-3 h-3" alt="" />
             <span className="truncate w-32">Active Tab</span>
             <button className="hover:bg-gray-700 rounded-full p-0.5 ml-2"><svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg></button>
          </div>
          <button className="text-gray-500 hover:text-gray-300 p-1"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg></button>
      </div>

      {/* Address Bar & Toolbar */}
      <div className="h-10 bg-gray-800 flex items-center px-3 gap-3 border-b border-gray-950 shadow-sm z-10">
        <div className="flex items-center gap-1">
            <button className="text-gray-400 hover:text-white p-1 rounded hover:bg-gray-700 transition-colors" title="Back">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"/></svg>
            </button>
            <button className="text-gray-400 hover:text-white p-1 rounded hover:bg-gray-700 transition-colors" title="Forward">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
            </button>
            <button onClick={handleReload} className={`text-gray-400 hover:text-white p-1 rounded hover:bg-gray-700 transition-colors ${isLoading ? 'animate-spin' : ''}`} title="Refresh">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
            </button>
        </div>
        
        <div className="flex-1 relative group">
            <input 
                type="text" 
                value={inputUrl}
                onFocus={(e) => e.target.select()}
                onChange={(e) => setInputUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleGo()}
                className="w-full bg-gray-900 text-gray-200 pl-3 pr-3 py-1.5 rounded-md text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 border border-gray-700" 
                placeholder="Enter URL..."
            />
        </div>
        
        {/* Action Buttons */}
        <div className="flex items-center gap-1 border-l border-gray-700 pl-2">
             <button 
                onClick={() => onAnalyze(currentUrl)}
                className="text-gray-400 hover:text-green-400 p-1.5 rounded hover:bg-gray-700 transition-colors flex items-center gap-1" title="Extract Videos">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
            </button>
            <button 
                onClick={() => onAddToPlaylist(currentUrl)}
                className="text-gray-400 hover:text-blue-400 p-1.5 rounded hover:bg-gray-700 transition-colors flex items-center gap-1" title="Add to Playlist">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
            </button>
            <button 
                onClick={() => onAddToFavorites(currentUrl)}
                className="text-gray-400 hover:text-yellow-400 p-1.5 rounded hover:bg-gray-700 transition-colors flex items-center gap-1" title="Add to Favorites">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
            </button>
        </div>
      </div>

      {/* Browser View / Iframe */}
      <div className="flex-1 relative bg-gray-100 w-full h-full overflow-hidden">
        {!currentUrl.includes('wikipedia') && (
             <div className="absolute top-0 left-0 right-0 bg-yellow-100 text-yellow-800 text-xs px-2 py-1 z-0 text-center border-b border-yellow-200">
                Note: In Web Preview mode, external sites (like YouTube) may refuse connection due to X-Frame-Options. This app is designed for Electron (`webview` tag).
             </div>
        )}

        <iframe 
            ref={iframeRef}
            src={currentUrl} 
            className="w-full h-full border-none relative z-0"
            title="Browser View"
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
            onLoad={() => setIsLoading(false)}
        />
        
        {/* Context Menu Overlay */}
        {contextMenu.visible && (
          <div 
            className="fixed z-50 w-60 bg-gray-800 border border-gray-700 rounded-lg shadow-2xl py-1 text-sm text-gray-200"
            style={{ top: contextMenu.y, left: contextMenu.x }}
            onClick={(e) => e.stopPropagation()} 
          >
             <div className="px-3 py-2 border-b border-gray-700 text-[10px] text-gray-500 font-mono break-all bg-gray-900/50">
                 {currentUrl.substring(0, 35)}...
             </div>
            
            <div className="py-1">
                <div 
                    className="px-4 py-2 hover:bg-blue-600 cursor-pointer flex items-center gap-3 transition-colors"
                    onClick={() => { onAddToFavorites(currentUrl); closeMenu(); }}
                >
                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path></svg>
                    Add to Favorites
                </div>
                <div 
                    className="px-4 py-2 hover:bg-blue-600 cursor-pointer flex items-center gap-3 transition-colors"
                    onClick={() => { onAddToPlaylist(currentUrl); closeMenu(); }}
                >
                     <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg>
                    Add to Playlist
                </div>
            </div>

            <div className="border-t border-gray-700 my-1"></div>
            
            <div 
                className="px-4 py-2 hover:bg-green-600 hover:text-white text-green-400 font-bold cursor-pointer flex items-center gap-3 transition-colors"
                onClick={() => {
                    onAnalyze(currentUrl);
                    closeMenu();
                }}
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                Extract Videos
            </div>

            <div className="border-t border-gray-700 my-1"></div>
            
            <div className="px-4 py-2 hover:bg-blue-600 cursor-pointer flex items-center gap-3" onClick={() => { navigator.clipboard.writeText(currentUrl); closeMenu(); }}>
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg>
                Copy Page Link
            </div>
            <div className="px-4 py-2 hover:bg-blue-600 cursor-pointer flex items-center gap-3" onClick={() => { handleReload(); closeMenu(); }}>
                 <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                Reload Page
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BrowserFrame;
