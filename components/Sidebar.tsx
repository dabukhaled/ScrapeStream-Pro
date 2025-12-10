
import React, { useEffect, useState } from 'react';
import { Room, Favorite, ViewType, AnalyzedResult, ExtractedVideoCandidate } from '../types';
import { dbService } from '../services/db';
import { MOCK_PASSWORD } from '../constants';
import ExtractorPanel from './ExtractorPanel';

interface SidePanelProps {
  activeView: ViewType;
  currentRoom: Room | null;
  onRoomSelect: (room: Room) => void;
  analysisResults: AnalyzedResult[];
  onPlayVideo: (video: ExtractedVideoCandidate) => void;
  isLoadingAnalysis: boolean;
  isVisible: boolean;
  onAddToPlaylist: (url: string, title?: string, candidate?: ExtractedVideoCandidate) => void;
}

const SidePanel: React.FC<SidePanelProps> = ({ 
  activeView, 
  currentRoom, 
  onRoomSelect, 
  analysisResults,
  onPlayVideo,
  isLoadingAnalysis,
  isVisible,
  onAddToPlaylist
}) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [isPrivateAccess, setIsPrivateAccess] = useState(false);
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [pwdInput, setPwdInput] = useState('');

  // Context Menu State
  const [contextMenu, setContextMenu] = useState<{ 
      visible: boolean; 
      x: number; 
      y: number; 
      type: 'room' | 'favorite' | 'playlistItem' | null;
      itemId: string | null 
  }>({ visible: false, x: 0, y: 0, type: null, itemId: null });

  useEffect(() => {
    const loadData = async () => {
      await dbService.seed();
      setRooms(await dbService.getRooms());
      setFavorites(await dbService.getFavorites());
    };
    loadData();
  }, []);

  const handleRoomClick = (room: Room) => {
    if (room.isPrivate && !isPrivateAccess) {
        setShowPwdModal(true);
    } else {
        onRoomSelect(room);
    }
  };

  const handlePwdSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (pwdInput === MOCK_PASSWORD) {
          setIsPrivateAccess(true);
          setShowPwdModal(false);
      } else {
          alert("Incorrect Password");
      }
      setPwdInput('');
  };

  // Context Menu Handler
  const handleContextMenu = (e: React.MouseEvent, type: 'room' | 'favorite' | 'playlistItem', id: string) => {
      e.preventDefault();
      e.stopPropagation();
      setContextMenu({
          visible: true,
          x: e.pageX,
          y: e.pageY,
          type,
          itemId: id
      });
  };

  const closeContextMenu = () => {
      setContextMenu({ ...contextMenu, visible: false });
  };

  // Action Handlers
  const handleDeleteItem = async () => {
      if (!contextMenu.itemId) return;
      if (confirm("Are you sure you want to delete this item?")) {
        // Mock deletion - in real app, call DB
        if (contextMenu.type === 'favorite') {
            await dbService.deleteFavorite(contextMenu.itemId);
            setFavorites(await dbService.getFavorites());
        } else {
            alert(`Delete ${contextMenu.type} logic here`);
        }
      }
      closeContextMenu();
  };

  if (!isVisible) return null;

  return (
    <div className="w-80 bg-gray-950 border-r border-gray-800 flex flex-col h-full text-sm transition-all duration-300 relative" onClick={closeContextMenu}>
      
      {/* Header */}
      <div className="p-4 border-b border-gray-800 bg-gray-900 flex justify-between items-center">
        <h2 className="font-bold text-gray-200 uppercase tracking-wider text-xs">
          {activeView === 'room' && 'Rooms & Playlists'}
          {activeView === 'extractor' && 'Extractor Results'}
          {activeView === 'favorites' && 'My Favorites'}
          {activeView === 'settings' && 'Settings'}
          {activeView === 'browser' && 'Browser Navigator'}
        </h2>
        {activeView === 'room' && (
             <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isPrivateAccess ? 'bg-red-500' : 'bg-green-500'}`}></span>
            </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar relative">
        
        {/* VIEW: EXTRACTOR */}
        {activeView === 'extractor' && (
           <ExtractorPanel 
              results={analysisResults} 
              onPlay={onPlayVideo} 
              isLoading={isLoadingAnalysis}
              onAddToPlaylist={onAddToPlaylist}
           />
        )}

        {/* VIEW: ROOMS */}
        {activeView === 'room' && (
          <div className="p-0">
             <div className="mb-6 mt-2">
              <ul>
                {rooms.map(room => (
                  <li 
                    key={room.id} 
                    onClick={() => handleRoomClick(room)}
                    onContextMenu={(e) => handleContextMenu(e, 'room', room.id)}
                    className={`px-4 py-3 cursor-pointer flex items-center justify-between border-l-2 ${currentRoom?.id === room.id ? 'bg-gray-900 text-blue-400 border-blue-500' : 'text-gray-400 border-transparent hover:text-white hover:bg-gray-900'}`}
                  >
                    <div className="flex items-center gap-3">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                        <div className="flex flex-col">
                            <span className="font-medium">{room.name}</span>
                            <span className="text-[10px] opacity-60">0 users connected</span>
                        </div>
                    </div>
                    {room.isPrivate && <svg className="w-3 h-3 text-gray-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" /></svg>}
                  </li>
                ))}
              </ul>
            </div>
            {currentRoom && (
                <div className="px-4 border-t border-gray-800 pt-4">
                    <h3 className="text-xs font-bold text-gray-500 mb-2">NOW PLAYING IN {currentRoom.name}</h3>
                    <div 
                        className="text-center py-8 text-gray-600 border border-dashed border-gray-800 rounded"
                        onContextMenu={(e) => { e.preventDefault(); alert("Playlist options"); }}
                    >
                        Playlist is empty
                    </div>
                </div>
            )}
          </div>
        )}

        {/* VIEW: FAVORITES */}
        {activeView === 'favorites' && (
          <div className="p-2">
            <ul>
              {favorites.filter(f => f.isPublic || (isPrivateAccess && !f.isPublic)).map(fav => (
                <li 
                    key={fav.id} 
                    className="mb-2"
                    onContextMenu={(e) => handleContextMenu(e, 'favorite', fav.id)}
                >
                  <div className="flex items-center gap-2 px-3 py-2 bg-gray-900 rounded hover:bg-gray-800 cursor-pointer group">
                      {fav.type === 'folder' ? (
                          <svg className="w-5 h-5 text-yellow-600" fill="currentColor" viewBox="0 0 20 20"><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" /></svg>
                      ) : (
                          <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      )}
                      <div className="flex-1 min-w-0">
                           <span className="text-gray-300 font-medium block truncate">{fav.name}</span>
                           {fav.type === 'item' && <span className="text-[10px] text-gray-500 block truncate">{fav.videoData?.url}</span>}
                      </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {/* VIEW: SETTINGS */}
        {activeView === 'settings' && (
            <div className="p-4 space-y-4">
                <div className="bg-gray-900 p-3 rounded">
                    <label className="text-xs text-gray-400 block mb-1">User Agent</label>
                    <select className="w-full bg-gray-800 text-white text-xs border border-gray-700 rounded p-1">
                        <option>Chrome (Windows)</option>
                        <option>Firefox (Linux)</option>
                        <option>Safari (Mac)</option>
                    </select>
                </div>
            </div>
        )}

      </div>

      {/* Shared Sidebar Context Menu */}
      {contextMenu.visible && (
          <div 
             className="fixed z-50 bg-gray-800 border border-gray-700 rounded shadow-2xl text-gray-200 py-1 text-sm min-w-[150px]"
             style={{ top: contextMenu.y, left: contextMenu.x }}
          >
              <div className="px-3 py-1.5 border-b border-gray-700 text-[10px] uppercase text-gray-500 font-bold">
                  {contextMenu.type} Options
              </div>
              <div className="py-1">
                  {contextMenu.type === 'room' && (
                      <div className="px-4 py-2 hover:bg-blue-600 cursor-pointer">Join Room</div>
                  )}
                  {contextMenu.type === 'favorite' && (
                       <div className="px-4 py-2 hover:bg-blue-600 cursor-pointer">Open</div>
                  )}
                  <div className="px-4 py-2 hover:bg-blue-600 cursor-pointer">Rename</div>
                  <div className="px-4 py-2 hover:bg-red-600 hover:text-white text-red-400 cursor-pointer" onClick={handleDeleteItem}>Delete</div>
              </div>
          </div>
      )}

      {/* Password Modal */}
      {showPwdModal && (
        <div className="absolute inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
            <div className="bg-gray-800 p-4 rounded shadow-lg w-64 border border-gray-700">
                <h3 className="text-md font-bold mb-3 text-white">Private Room</h3>
                <form onSubmit={handlePwdSubmit}>
                    <input 
                        type="password" 
                        className="w-full bg-gray-900 border border-gray-600 rounded px-2 py-1 text-white mb-3 text-sm focus:border-blue-500 focus:outline-none"
                        placeholder="Enter 5555"
                        value={pwdInput}
                        onChange={e => setPwdInput(e.target.value)}
                        autoFocus
                    />
                    <div className="flex justify-end gap-2 text-xs">
                        <button type="button" onClick={() => setShowPwdModal(false)} className="px-2 py-1 text-gray-400 hover:text-white">Cancel</button>
                        <button type="submit" className="px-2 py-1 bg-blue-600 hover:bg-blue-500 rounded text-white">Unlock</button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default SidePanel;
