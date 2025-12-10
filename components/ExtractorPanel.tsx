
import React, { useState } from 'react';
import { AnalyzedResult, ExtractedVideoCandidate } from '../types';

interface ExtractorPanelProps {
  results: AnalyzedResult[];
  onPlay: (candidate: ExtractedVideoCandidate) => void;
  isLoading: boolean;
  onAddToPlaylist: (url: string, title?: string, candidate?: ExtractedVideoCandidate) => void;
}

const ExtractorPanel: React.FC<ExtractorPanelProps> = ({ results, onPlay, isLoading, onAddToPlaylist }) => {
  const [contextMenu, setContextMenu] = useState<{ visible: boolean; x: number; y: number; candidate: ExtractedVideoCandidate | null }>({
      visible: false, x: 0, y: 0, candidate: null
  });

  const handleContextMenu = (e: React.MouseEvent, candidate: ExtractedVideoCandidate) => {
      e.preventDefault();
      setContextMenu({
          visible: true,
          x: e.pageX,
          y: e.pageY,
          candidate
      });
  };

  const closeMenu = () => setContextMenu({ ...contextMenu, visible: false });

  return (
    <div className="flex flex-col h-full bg-gray-950" onClick={closeMenu}>
       {isLoading && (
           <div className="bg-blue-900/20 border-b border-blue-900/50 p-2 text-center">
               <span className="text-xs text-blue-400 animate-pulse font-mono">Running LinkAnalyzer Pipeline...</span>
           </div>
       )}
      
      <div className="flex-1 space-y-4 p-2 pb-10">
        {results.length === 0 && !isLoading && (
            <div className="flex flex-col items-center justify-center text-gray-600 h-64 text-center px-4">
                <svg className="w-12 h-12 mb-2 opacity-20" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                <p className="text-xs">No videos extracted yet.</p>
                <p className="text-[10px] mt-1">Right-click on any page in the browser and select "Extract Videos".</p>
            </div>
        )}

        {results.map((res, idx) => (
          <div key={`${res.pageUrl}-${idx}`} className="bg-gray-900 rounded border border-gray-800 overflow-hidden">
            <div className="bg-gray-800 px-3 py-2 flex items-center justify-between border-b border-gray-800">
                <h3 className="font-semibold text-xs truncate text-gray-300 w-40" title={res.title || res.pageUrl}>{res.title || new URL(res.pageUrl).hostname}</h3>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-700 text-gray-400">{res.siteType}</span>
            </div>
            
            <div className="divide-y divide-gray-800">
              {res.candidates.map((cand) => (
                <div 
                    key={cand.id} 
                    className="p-3 hover:bg-gray-800/50 transition-colors group cursor-context-menu"
                    onContextMenu={(e) => handleContextMenu(e, cand)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                             <span className={`text-[10px] font-bold px-1 rounded ${cand.extensionGuess === 'm3u8' ? 'bg-purple-900 text-purple-200' : 'bg-blue-900 text-blue-200'}`}>
                                {cand.extensionGuess}
                            </span>
                             <span className="text-xs text-gray-300 truncate block max-w-[150px]">{cand.label || 'Video'}</span>
                        </div>
                         <p className="text-[9px] text-gray-500 mt-1 truncate max-w-[180px]">{cand.url}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button 
                        onClick={() => onPlay(cand)}
                        className="flex-1 bg-blue-700 hover:bg-blue-600 text-white py-1 rounded text-[10px] font-bold flex items-center justify-center gap-1">
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                        Play
                    </button>
                    <button 
                        onClick={() => onAddToPlaylist(cand.url, cand.label, cand)}
                        className="px-2 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 rounded" title="Add to Room">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

       {/* Candidate Context Menu */}
       {contextMenu.visible && contextMenu.candidate && (
          <div 
             className="fixed z-50 bg-gray-800 border border-gray-700 rounded shadow-2xl text-gray-200 py-1 text-sm min-w-[160px]"
             style={{ top: contextMenu.y, left: contextMenu.x }}
          >
              <div className="px-3 py-1.5 border-b border-gray-700 text-[10px] uppercase text-gray-500 font-bold truncate">
                  {contextMenu.candidate.extensionGuess} Source
              </div>
              <div className="py-1">
                  <div className="px-4 py-2 hover:bg-blue-600 cursor-pointer flex items-center gap-2" onClick={() => { onPlay(contextMenu.candidate!); closeMenu(); }}>
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg> Play Video
                  </div>
                  <div className="px-4 py-2 hover:bg-blue-600 cursor-pointer flex items-center gap-2" onClick={() => { onAddToPlaylist(contextMenu.candidate!.url, contextMenu.candidate!.label, contextMenu.candidate!); closeMenu(); }}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path></svg> Add to Playlist
                  </div>
                   <div className="px-4 py-2 hover:bg-blue-600 cursor-pointer flex items-center gap-2" onClick={() => { navigator.clipboard.writeText(contextMenu.candidate!.url); closeMenu(); }}>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path></svg> Copy Stream Link
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};

export default ExtractorPanel;
