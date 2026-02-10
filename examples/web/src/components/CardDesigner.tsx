"use client";

import { useState } from 'react';
import { useAction } from '@arkjs/core';
import { z } from 'zod';

export function CardDesigner() {
  const [card, setCard] = useState({
    title: 'Hello World',
    message: 'Ask the AI to design this card!',
    theme: {
      backgroundColor: '#ffffff',
      textColor: '#000000',
      borderColor: '#e5e7eb' // gray-200
    }
  });

  /**
   * @action updateContent
   * @description Update the text content of the card
   */
  const [updateContent, contentState] = useAction({
    name: 'updateContent',
    schema: z.object({
      title: z.string().describe('The main headline of the card'),
      message: z.string().describe('The body text or message')
    }),
    execute: async ({ title, message }) => {
      setCard(prev => ({ ...prev, title, message }));
      return { success: true };
    }
  }, 'CardDesigner');

  /**
   * @action updateStyle
   * @description Update the visual style/colors of the card
   */
  const [updateStyle, styleState] = useAction({
    name: 'updateStyle',
    schema: z.object({
      backgroundColor: z.string().describe('Hex color code for background'),
      textColor: z.string().describe('Hex color code for text'),
      borderColor: z.string().describe('Hex color code for border')
    }),
    execute: async (colors) => {
        // Fix: Explicitly type or merge to satisfy Typescript
        // The inferred type of 'colors' from Zod might be slightly looser than state
        setCard(prev => ({
            ...prev,
            theme: {
                backgroundColor: colors.backgroundColor,
                textColor: colors.textColor,
                borderColor: colors.borderColor
            }
        }));
        return { success: true };
    }
  }, 'CardDesigner');

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-md mx-auto">

      {/* The Card Display */}
      <div
        className="w-full p-8 rounded-xl border-4 shadow-2xl transition-all duration-500"
        style={{
          backgroundColor: card.theme.backgroundColor,
          borderColor: card.theme.borderColor
        }}
      >
        <h1
          className="text-4xl font-bold mb-4 text-center transition-colors duration-500"
          style={{ color: card.theme.textColor }}
        >
          {card.title}
        </h1>
        <p
          className="text-lg text-center font-medium whitespace-pre-wrap transition-colors duration-500"
          style={{ color: card.theme.textColor }}
        >
          {card.message}
        </p>
      </div>

      {/* Debug/Status Indicators */}
      <div className="text-sm text-gray-500 font-mono">
        {(contentState.isPending || styleState.isPending) && (
          <span className="text-blue-400 animate-pulse">Updating card...</span>
        )}
      </div>
    </div>
  );
}
