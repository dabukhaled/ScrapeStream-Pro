
import { AnalyzedResult, ExtractedVideoCandidate } from '../types';

/**
 * This service simulates the calls to the Backend (Node.js/Electron Main Process).
 * It creates realistic mock responses based on the input URL to demonstrate functionality.
 */
export const apiService = {
  analyzeUrls: async (urls: string[]): Promise<AnalyzedResult[]> => {
    // Simulate network delay for realism
    await new Promise(resolve => setTimeout(resolve, 800));

    return urls.map(url => {
      const candidates: ExtractedVideoCandidate[] = [];
      let siteType: AnalyzedResult['siteType'] = 'simple_static';
      let pageTitle = `Analyzed: ${url.substring(0, 30)}...`;

      // 1. YouTube Logic (Simulated)
      if (url.includes('youtube') || url.includes('youtu.be')) {
        siteType = 'known_platform';
        pageTitle = 'YouTube Video (Mock Result)';
        candidates.push({
          id: crypto.randomUUID(),
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          sourceType: 'direct_link',
          extensionGuess: 'mp4',
          fromStrategy: 'simple_static',
          label: 'YouTube Stream 1080p (Simulated)',
          size: 150000000
        });
         candidates.push({
          id: crypto.randomUUID(),
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          sourceType: 'direct_link',
          extensionGuess: 'mp4',
          fromStrategy: 'simple_static',
          label: 'YouTube Stream 720p (Simulated)',
          size: 80000000
        });
      } 
      // 2. M3U8/HLS Direct Link
      else if (url.includes('.m3u8')) {
        siteType = 'hls_dash';
        pageTitle = 'HLS Stream Source';
        candidates.push({
          id: crypto.randomUUID(),
          url: url,
          sourceType: 'network_intercept',
          extensionGuess: 'm3u8',
          fromStrategy: 'network_hls_dash',
          label: 'Master Playlist',
        });
      }
      // 3. Generic MP4/Video File
      else if (url.match(/\.(mp4|webm|mov)$/i)) {
          siteType = 'simple_static';
          pageTitle = 'Direct Video File';
          candidates.push({
            id: crypto.randomUUID(),
            url: url,
            sourceType: 'direct_link',
            extensionGuess: 'mp4',
            fromStrategy: 'simple_static',
            label: 'Direct File Link',
          });
      }
      // 4. General Web Page (Wikipedia, News, etc)
      else {
        siteType = 'simple_static';
        pageTitle = `Page: ${new URL(url).hostname}`;
        // Add random findings to simulate scraping success
        candidates.push({
          id: crypto.randomUUID(),
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
          sourceType: 'video_tag',
          extensionGuess: 'mp4',
          fromStrategy: 'simple_static',
          label: 'Detected Video Element #1',
          size: 45000000
        });
        
        // Randomly add an HLS stream to show off capability
        if (Math.random() > 0.5) {
             candidates.push({
              id: crypto.randomUUID(),
              url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
              sourceType: 'network_intercept',
              extensionGuess: 'm3u8',
              fromStrategy: 'network_hls_dash',
              label: 'Background Stream (HLS)',
            });
        }
      }

      return {
        pageUrl: url,
        title: pageTitle,
        siteType,
        candidates,
        timestamp: Date.now()
      };
    });
  }
};
