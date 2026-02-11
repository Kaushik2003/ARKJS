'use client';

import { useAction, useArkContext } from '@arkjs/core';
import { useSmartHome } from '@/lib/store';
import { z } from 'zod';
import { useEffect } from 'react';

/**
 * This component acts as the "Nerves" of the system.
 * It connects the ArkJS runtime to the SmartHomeContext.
 *
 * It doesn't render any UI itself, but registers the tools and context providers.
 */
export function SmartHomeActions() {
  const {
    lights, thermostat, security,
    toggleLight, setLightBrightness, setThermostat, setSecurity
  } = useSmartHome();

  // 1. Context Provider: Give the AI a summary of the home state
  useArkContext('HomeState', () => ({
    lights: lights.map(l => ({ name: l.name, status: l.isOn ? 'ON' : 'OFF', brightness: l.brightness })),
    thermostat: { temp: thermostat.temperature, target: thermostat.targetTemp, mode: thermostat.mode },
    security: {
      frontDoor: security.isFrontDoorLocked ? 'LOCKED' : 'UNLOCKED',
      garage: security.isGarageClosed ? 'CLOSED' : 'OPEN',
      system: security.isSystemArmed ? 'ARMED' : 'DISARMED'
    }
  }), [lights, thermostat, security]);

  // 2. Action: Control Lights
  useAction(async ({ roomId, state, brightness }) => {
    if (state !== undefined) {
      toggleLight(roomId as any, state, 'AI');
    }
    if (brightness !== undefined) {
      setLightBrightness(roomId as any, brightness, 'AI');
    }
    return { success: true, message: `Updated ${roomId} lights` };
  }, {
    name: 'controlLights',
    componentName: 'SmartHomeActions',
    description: 'Turn lights on/off or set brightness for specific rooms.',
    scopes: ['lighting', 'automation'],
    schema: {
      roomId: z.enum(['living_room', 'kitchen', 'bedroom', 'office']).describe('The ID of the room'),
      state: z.boolean().optional().describe('True to turn on, False to turn off'),
      brightness: z.number().min(0).max(100).optional().describe('Brightness level 0-100')
    }
  });

  // 3. Action: Manage Thermostat
  useAction(async ({ targetTemp, mode }) => {
    const updates: any = {};
    if (targetTemp !== undefined) updates.targetTemp = targetTemp;
    if (mode !== undefined) updates.mode = mode;

    setThermostat(updates, 'AI');
    return { success: true, currentTemp: thermostat.temperature, target: targetTemp ?? thermostat.targetTemp };
  }, {
    name: 'manageThermostat',
    componentName: 'SmartHomeActions',
    description: 'Adjust the home temperature or change HVAC mode.',
    scopes: ['climate'],
    schema: {
      targetTemp: z.number().min(60).max(90).optional().describe('Target temperature in Fahrenheit'),
      mode: z.enum(['heat', 'cool', 'off']).optional().describe('HVAC mode')
    }
  });

  // 4. Action: Secure Home
  useAction(async ({ lockDoors, closeGarage, armSystem }) => {
    const updates: any = {};
    if (lockDoors !== undefined) updates.isFrontDoorLocked = lockDoors;
    if (closeGarage !== undefined) updates.isGarageClosed = closeGarage;
    if (armSystem !== undefined) updates.isSystemArmed = armSystem;

    setSecurity(updates, 'AI');
    return { success: true, status: 'Home secured' };
  }, {
    name: 'secureHome',
    componentName: 'SmartHomeActions',
    description: 'Lock doors, close garage, or arm the security system.',
    scopes: ['security'],
    requiresConfirmation: true, // Critical action!
    schema: {
      lockDoors: z.boolean().optional().describe('Lock or unlock front door'),
      closeGarage: z.boolean().optional().describe('Close or open garage'),
      armSystem: z.boolean().optional().describe('Arm or disarm security system')
    }
  });

  return null;
}
