// centralized schema registry for production
export const SCHEMA_REGISTRY: Record<string, any> = {
  'trimClip': {
    type: 'object',
    properties: {
      clipId: { type: 'string', description: 'ID of clip to trim' },
      startTime: { type: 'number', description: 'Start time in seconds' },
      endTime: { type: 'number', description: 'End time in seconds' }
    },
    required: ['clipId', 'startTime', 'endTime']
  }
};
