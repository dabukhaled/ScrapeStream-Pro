
export type SourceType = 'video_tag' | 'source_tag' | 'iframe' | 'direct_link' | 'network_intercept' | 'blob_intercept';
export type SiteType = 'simple_static' | 'hls_dash' | 'blob_based' | 'known_platform' | 'unknown';
export type VideoExtension = 'mp4' | 'webm' | 'm3u8' | 'mpd' | 'unknown';
export type ViewType = 'browser' | 'extractor' | 'room' | 'favorites' | 'settings';

export interface ExtractedVideoCandidate {
  id: string; // generated UUID
  url: string;
  sourceType: SourceType;
  containerTag?: string;
  mimeTypeGuess?: string;
  extensionGuess?: VideoExtension;
  fromStrategy: 'simple_static' | 'network_hls_dash' | 'blob_network';
  label?: string;
  size?: number; // in bytes, if available via HEAD
}

export interface AnalyzedResult {
  pageUrl: string;
  title?: string;
  thumbnailUrl?: string;
  siteType: SiteType;
  candidates: ExtractedVideoCandidate[];
  timestamp: number;
}

export interface Room {
  id: string;
  name: string;
  isPrivate: boolean;
  passwordHash?: string; // Stored securely
  currentPlaylistId?: string;
}

export interface PlaylistItem {
  id: string;
  video: ExtractedVideoCandidate;
  order: number;
  addedAt: number;
}

export interface Playlist {
  id: string;
  roomId: string;
  name: string;
  items: PlaylistItem[];
}

export interface Favorite {
  id: string;
  ownerId?: string; // If null, it's public/shared
  isPublic: boolean;
  parentFolderId?: string; // For tree structure
  type: 'folder' | 'item';
  name: string;
  videoData?: ExtractedVideoCandidate; // Only if type is item
}

export interface User {
  id: string;
  name: string;
  role: 'admin' | 'user';
}
