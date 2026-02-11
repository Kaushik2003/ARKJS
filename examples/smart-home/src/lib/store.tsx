import React, { createContext, useContext, useState, ReactNode } from 'react';

export type RoomId = 'living_room' | 'kitchen' | 'bedroom' | 'office';

export interface SmartHomeState {
  lights: {
    id: RoomId;
    name: string;
    isOn: boolean;
    brightness: number; // 0-100
  }[];
  thermostat: {
    temperature: number; // Current temp
    targetTemp: number; // Set point
    mode: 'heat' | 'cool' | 'off';
    isOn: boolean;
  };
  security: {
    isFrontDoorLocked: boolean;
    isGarageClosed: boolean;
    isSystemArmed: boolean;
  };
  activityLog: {
    id: string;
    timestamp: Date;
    message: string;
    source: 'MANUAL' | 'AI';
  }[];
}

interface SmartHomeContextType extends SmartHomeState {
  toggleLight: (roomId: RoomId, state?: boolean, source?: 'MANUAL' | 'AI') => void;
  setLightBrightness: (roomId: RoomId, level: number, source?: 'MANUAL' | 'AI') => void;
  setThermostat: (updates: Partial<SmartHomeState['thermostat']>, source?: 'MANUAL' | 'AI') => void;
  setSecurity: (updates: Partial<SmartHomeState['security']>, source?: 'MANUAL' | 'AI') => void;
}

const SmartHomeContext = createContext<SmartHomeContextType | null>(null);

const INITIAL_STATE: SmartHomeState = {
  lights: [
    { id: 'living_room', name: 'Living Room', isOn: false, brightness: 100 },
    { id: 'kitchen', name: 'Kitchen', isOn: false, brightness: 100 },
    { id: 'bedroom', name: 'Bedroom', isOn: false, brightness: 80 },
    { id: 'office', name: 'Office', isOn: false, brightness: 100 },
  ],
  thermostat: {
    temperature: 72,
    targetTemp: 70,
    mode: 'off',
    isOn: false,
  },
  security: {
    isFrontDoorLocked: true,
    isGarageClosed: true,
    isSystemArmed: false,
  },
  activityLog: [],
};

export function SmartHomeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SmartHomeState>(INITIAL_STATE);

  const addLog = (message: string, source: 'MANUAL' | 'AI') => {
    setState(prev => ({
      ...prev,
      activityLog: [
        { id: Date.now().toString(), timestamp: new Date(), message, source },
        ...prev.activityLog.slice(0, 49) // Keep last 50
      ]
    }));
  };

  const toggleLight = (roomId: RoomId, newState?: boolean, source: 'MANUAL' | 'AI' = 'MANUAL') => {
    setState(prev => {
      const lights = prev.lights.map(l => {
        if (l.id === roomId) {
          const nextState = newState !== undefined ? newState : !l.isOn;
          return { ...l, isOn: nextState };
        }
        return l;
      });
      return { ...prev, lights };
    });
    addLog(`Toggled ${roomId} light ${newState !== undefined ? (newState ? 'ON' : 'OFF') : 'toggle'}`, source);
  };

  const setLightBrightness = (roomId: RoomId, level: number, source: 'MANUAL' | 'AI' = 'MANUAL') => {
    setState(prev => {
      const lights = prev.lights.map(l => {
        if (l.id === roomId) return { ...l, brightness: level, isOn: level > 0 };
        return l;
      });
      return { ...prev, lights };
    });
    addLog(`Set ${roomId} brightness to ${level}%`, source);
  };

  const setThermostat = (updates: Partial<SmartHomeState['thermostat']>, source: 'MANUAL' | 'AI' = 'MANUAL') => {
    setState(prev => ({
      ...prev,
      thermostat: { ...prev.thermostat, ...updates }
    }));

    const changes = Object.entries(updates).map(([k, v]) => `${k}=${v}`).join(', ');
    addLog(`Updated thermostat: ${changes}`, source);
  };

  const setSecurity = (updates: Partial<SmartHomeState['security']>, source: 'MANUAL' | 'AI' = 'MANUAL') => {
    setState(prev => ({
      ...prev,
      security: { ...prev.security, ...updates }
    }));

    const changes = Object.entries(updates).map(([k, v]) => {
      if (k === 'isFrontDoorLocked') return v ? 'Locked Front Door' : 'Unlocked Front Door';
      if (k === 'isGarageClosed') return v ? 'Closed Garage' : 'Opened Garage';
      if (k === 'isSystemArmed') return v ? 'Armed System' : 'Disarmed System';
      return `${k}=${v}`;
    }).join(', ');

    addLog(`Security update: ${changes}`, source);
  };

  return (
    <SmartHomeContext.Provider value={{
      ...state,
      toggleLight,
      setLightBrightness,
      setThermostat,
      setSecurity
    }}>
      {children}
    </SmartHomeContext.Provider>
  );
}

export function useSmartHome() {
  const ctx = useContext(SmartHomeContext);
  if (!ctx) throw new Error('useSmartHome must be used within SmartHomeProvider');
  return ctx;
}
