"use client";

import { useState } from 'react';
import { useAction } from '@arkjs/core';
import { z } from 'zod';

export function VideoEditor() {
  const [clips, setClips] = useState([
    { id: 'clip_1', start: 0, end: 30, name: 'Intro' },
    { id: 'clip_2', start: 30, end: 60, name: 'Main' }
  ]);

  /**
   * @action trimClip
   * @description Trim a video clip to a specific time range
   * @prompt "trim the intro to 5 seconds"
   * @prompt "cut the video from 10 to 20 seconds"
   * @confirm true
   * @auth authenticated
   * @sideEffect modifies-timeline
   */
  const [trimClip, trimState] = useAction({
    name: 'trimClip',
    schema: z.object({
      clipId: z.string().describe('ID of the clip to trim'),
      startTime: z.number().min(0).describe('Start time in seconds'),
      endTime: z.number().min(0).describe('End time in seconds')
    }),

    execute: async ({ clipId, startTime, endTime }, ctx) => {
      console.log('trimClip called', { clipId, startTime, endTime });

      // Simulate network latency for demo
      await new Promise(resolve => setTimeout(resolve, 1000));

      const clip = clips.find(c => c.id === clipId);
      if (!clip) {
        throw new Error(`Clip ${clipId} not found`);
      }

      if (endTime <= startTime) {
        throw new Error('End time must be after start time');
      }

      const updatedClip = {
        ...clip,
        start: startTime,
        end: endTime
      };

      setClips(prev =>
        prev.map(c => c.id === clipId ? updatedClip : c)
      );

      ctx.showToast(`Clip ${clip.name} trimmed successfully`, 'success');

      return {
        success: true,
        clipId,
        duration: endTime - startTime
      };
    },

    description: 'Trim video clip to specified time range',
    examplePrompts: [
      'trim the first clip to 5 seconds',
      'cut the intro from 0 to 10 seconds'
    ],
    requiresConfirmation: true,
    authPolicy: 'authenticated',
    sideEffects: ['modifies-timeline']
  }, 'VideoEditor');

  return (
    <div className="video-editor border border-gray-700 p-6 rounded-lg bg-gray-900 text-white w-full max-w-2xl mx-auto shadow-2xl">
      <h2 className="text-2xl font-bold mb-6 text-blue-400">Video Editor</h2>

      <div className="timeline space-y-4 mb-8">
        {clips.map(clip => (
          <div key={clip.id} className="clip bg-gray-800 p-4 rounded-lg flex justify-between items-center border border-gray-700 hover:border-blue-500 transition-colors">
            <div className="font-medium text-lg">{clip.name}</div>
            <div className="text-gray-400 font-mono text-sm">
              <span className="text-green-400">{clip.start}s</span> - <span className="text-red-400">{clip.end}s</span>
              <span className="ml-2 text-gray-500">({clip.end - clip.start}s)</span>
            </div>
          </div>
        ))}
      </div>

      <div className="controls border-t border-gray-700 pt-6">
        <h3 className="mb-3 text-gray-500 text-sm uppercase tracking-wider font-semibold">Manual Controls</h3>
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          onClick={() => trimClip({ clipId: 'clip_1', startTime: 0, endTime: 5 })}
          disabled={trimState.isPending}
        >
          {trimState.isPending ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
              Trimming...
            </>
          ) : (
            'Run "Trim Intro to 5s"'
          )}
        </button>

        {trimState.isError && (
            <div className="mt-2 text-red-400 text-sm">
                Error: {trimState.error?.message}
            </div>
        )}
      </div>
    </div>
  );
}
