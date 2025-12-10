
import React, { useState } from 'react';
import ActivityBar from './components/ActivityBar';
import SidePanel from './components/Sidebar';
import BrowserFrame from './components/BrowserFrame';
import { apiService } from './services/api';
import { AnalyzedResult, ExtractedVideoCandidate, Room, ViewType } from './types';
import { dbService } from './services/db';

function App() {
  const [activeView, setActiveView] = useState<ViewType>('browser');
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true);
  
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [analyzedResults, setAnalyzedResults] = useState<AnalyzedResult[]>([]);
  // Use a Wikipedia link as default because it allows iframing.
  // In a real Electron app, <webview> handles any URL.
  const [currentBrowserUrl, setCurrentBrowserUrl] = useState('https://en.m.wikipedia.org/wiki/Special:Random'); 
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [activeVideo, setActiveVideo] = useState<ExtractedVideoCandidate | null>(null);

  const handleViewChange = (view: ViewType) => {
    if (activeView === view) {
      // Toggle if clicking same icon
      setIsSidePanelOpen(!isSidePanelOpen);
    } else {
      setActiveView(view);
      setIsSidePanelOpen(true);
    }
  };

  const handleAnalyze = async (url: string) => {
    // Open the extractor panel to show results
    setActiveView('extractor');
    setIsSidePanelOpen(true);
    
    setIsLoadingAnalysis(true);
    try {
        const newResults = await apiService.analyzeUrls([url]);
        setAnalyzedResults(prev => [...newResults, ...prev]);
    } catch (e) {
        console.error(e);
    } finally {
        setIsLoadingAnalysis(false);
    }
  };

  const handlePlayVideo = (video: ExtractedVideoCandidate) => {
      setActiveVideo(video);
  };

  // --- Global Actions for Context Menus ---

  const handleAddToFavorites = async (url: string, title?: string) => {
    const name = title || new URL(url).hostname;
    await dbService.saveFavorite({
      id: crypto.randomUUID(),
      isPublic: false, // Default to private
      name: name,
      type: 'item',
      videoData: {
        id: crypto.randomUUID(),
        url: url,
        sourceType: 'direct_link',
        fromStrategy: 'simple_static',
        label: name
      } as ExtractedVideoCandidate
    });
    alert(`Added to Favorites: ${name}`);
    // Force refresh sidebar if needed (in a real app, use context or subscription)
    if (activeView === 'favorites') {
       // Trigger re-render logic or event
    }
  };

  const handleAddToPlaylist = async (url: string, title?: string, videoCandidate?: ExtractedVideoCandidate) => {
    // In a real app, this would show a modal to select the playlist
    // Here we just simulate adding to the "Current Room" playlist
    if (!currentRoom) {
      alert("Please select a room first to add items to its playlist.");
      return;
    }
    alert(`Added "${title || url}" to room "${currentRoom.name}" playlist.`);
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 font-sans overflow-hidden">
      
      {/* 1. Left Activity Bar */}
      <ActivityBar activeView={activeView} onViewChange={handleViewChange} />

      {/* 2. Side Panel (Dynamic Content) */}
      <SidePanel 
        activeView={activeView}
        isVisible={isSidePanelOpen}
        currentRoom={currentRoom}
        onRoomSelect={setCurrentRoom}
        analysisResults={analyzedResults}
        onPlayVideo={handlePlayVideo}
        isLoadingAnalysis={isLoadingAnalysis}
        onAddToPlaylist={handleAddToPlaylist}
      />

      {/* 3. Main Area (Browser + Video Player Overlay) */}
      <div className="flex-1 flex flex-col min-w-0 bg-gray-900 relative">
        
        {/* Top Video Player (Only visible when a video is selected) */}
        {activeVideo && (
            <div className="flex-shrink-0 bg-black w-full border-b border-gray-800 relative group z-30 shadow-2xl transition-all duration-300" style={{ height: '40vh' }}>
                 <div className="absolute top-0 left-0 right-0 p-2 bg-gradient-to-b from-black/80 to-transparent flex justify-between items-start z-20">
                    <div className="text-white px-2">
                        <h2 className="font-bold text-sm shadow-black drop-shadow-md">{activeVideo.label || 'Playing Video'}</h2>
                        <p className="text-xs text-gray-300 opacity-80">{activeVideo.extensionGuess} &bull; {activeVideo.fromStrategy}</p>
                    </div>
                    <button 
                        onClick={() => setActiveVideo(null)} 
                        className="bg-gray-800 hover:bg-red-600 text-white p-1.5 rounded-full transition-colors"
                        title="Close Player"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                    </button>
                 </div>
                 
                 <video 
                    src={activeVideo.url} 
                    controls 
                    autoPlay 
                    className="w-full h-full"
                    style={{ backgroundColor: '#000' }}
                 >
                    {/* Note: For HLS/DASH in production, we would mount hls.js or dash.js here via a React ref */}
                    Your browser does not support the video tag.
                 </video>
            </div>
        )}

        {/* Browser Area */}
        <div className="flex-1 relative">
            <BrowserFrame 
                currentUrl={currentBrowserUrl}
                onNavigate={setCurrentBrowserUrl}
                onAnalyze={handleAnalyze}
                onAddToFavorites={handleAddToFavorites}
                onAddToPlaylist={handleAddToPlaylist}
            />
        </div>
      </div>
    </div>
  );
}

export default App;
