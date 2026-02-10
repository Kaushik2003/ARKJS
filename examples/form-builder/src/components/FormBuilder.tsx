"use client";

import { useState, useRef } from 'react';
import { useAction } from '@arkjs/core';
import { z } from 'zod';
import { Field, FieldType } from '../lib/types';

export function FormBuilder() {
  const [fields, setFields] = useState<Field[]>([]);
  const fieldsRef = useRef<Field[]>([]);

  /**
   * @action addFields
   * @description Add one or multiple fields to the form
   */
  const [addFields, addFieldsState] = useAction({
    name: 'addFields',
    schema: z.object({
      fields: z.array(z.object({
        type: z.enum(['text', 'email', 'number', 'select', 'checkbox', 'textarea']).describe('The type of input field'),
        label: z.string().describe('The question or label for the field'),
        placeholder: z.string().optional().describe('Helper text inside the input'),
        required: z.boolean().describe('Whether the field is mandatory'),
        options: z.array(z.string()).optional().describe('Options for select dropdowns')
      }))
    }),
    execute: async ({ fields: newFields }) => {
      const currentFields = fieldsRef.current;
      const fieldsToAdd: Field[] = newFields.map(f => ({
        ...f,
        id: Math.random().toString(36).substring(7),
        options: f.options || []
      }));
      const updatedFields = [...currentFields, ...fieldsToAdd];
      fieldsRef.current = updatedFields;
      setFields(updatedFields);
      return { success: true, count: fieldsToAdd.length };
    }
  }, 'FormBuilder');

  /**
   * @action updateFieldProperty
   * @description Update a specific property of an existing field by finding it via label
   */
  const [updateFieldProperty, updateFieldState] = useAction({
    name: 'updateFieldProperty',
    schema: z.object({
      targetLabel: z.string().describe('The label of the field to update (fuzzy match)'),
      property: z.enum(['label', 'required', 'placeholder', 'type']).describe('The property to change'),
      value: z.union([z.string(), z.boolean()]).describe('The new value for the property')
    }),
    execute: async ({ targetLabel, property, value }) => {
      const currentFields = fieldsRef.current;
      let updatedCount = 0;

      const updatedFields = currentFields.map(field => {
        if (field.label.toLowerCase().includes(targetLabel.toLowerCase())) {
          updatedCount++;
          // Type safety for value assignment
          if (property === 'required' && typeof value === 'boolean') {
             return { ...field, required: value };
          }
          if (property === 'type' && typeof value === 'string') {
             // Validate that value is a valid FieldType
             const validTypes = ['text', 'email', 'number', 'select', 'checkbox', 'textarea'];
             if (validTypes.includes(value)) {
                 return { ...field, type: value as FieldType };
             }
          }
          if ((property === 'label' || property === 'placeholder') && typeof value === 'string') {
             return { ...field, [property]: value };
          }
          return field;
        }
        return field;
      });

      if (updatedCount === 0) {
          throw new Error(`No field found matching label "${targetLabel}"`);
      }

      fieldsRef.current = updatedFields;
      setFields(updatedFields);
      return { success: true, updated: updatedCount };
    }
  }, 'FormBuilder');

  /**
   * @action removeField
   * @description Remove a field from the form by its label
   */
  const [removeField, removeFieldState] = useAction({
    name: 'removeField',
    schema: z.object({
      targetLabel: z.string().describe('The label of the field to remove')
    }),
    execute: async ({ targetLabel }) => {
      const currentFields = fieldsRef.current;
      const filtered = currentFields.filter(f => !f.label.toLowerCase().includes(targetLabel.toLowerCase()));

      if (filtered.length === currentFields.length) {
          throw new Error(`No field found matching label "${targetLabel}"`);
      }

      fieldsRef.current = filtered;
      setFields(filtered);
      return { success: true };
    }
  }, 'FormBuilder');

  return (
    <div className="flex flex-col md:flex-row gap-8 w-full max-w-6xl mx-auto p-4">
      {/* Left Side: Instructions / Info (or just empty as Chat is fixed) */}
      <div className="w-full md:w-1/3 bg-gray-900/50 p-6 rounded-xl border border-gray-800 text-gray-300">
        <h2 className="text-xl font-bold mb-4 text-white">Form Architect</h2>
        <p className="mb-4">
          Ask the AI to build a form for you. Try commands like:
        </p>
        <ul className="list-disc pl-5 space-y-2 text-sm">
          <li>&quot;Create a registration form for a cooking class.&quot;</li>
          <li>&quot;Add a phone number field.&quot;</li>
          <li>&quot;Make the dietary restrictions required.&quot;</li>
          <li>&quot;Remove the experience level field.&quot;</li>
        </ul>
        <div className="mt-8 pt-4 border-t border-gray-800 text-xs text-gray-500">
          <p>State Debug:</p>
          <pre className="mt-2 overflow-auto max-h-48 bg-black/50 p-2 rounded">
            {JSON.stringify(fields, null, 2)}
          </pre>
        </div>
      </div>

      {/* Right Side: The Canvas */}
      <div className="w-full md:w-2/3 bg-white text-gray-900 p-8 rounded-xl shadow-2xl min-h-[500px]">
        {fields.length === 0 ? (
          <div className="h-full flex items-center justify-center text-gray-400 italic">
            Your form is empty. Ask the AI to add fields!
          </div>
        ) : (
          <form onSubmit={e => e.preventDefault()} className="space-y-6">
            {fields.map(field => (
              <div key={field.id} className="flex flex-col gap-2 p-2 hover:bg-gray-50 rounded transition-colors group relative">
                <label className="font-semibold text-gray-700 flex items-center gap-1">
                  {field.label}
                  {field.required && <span className="text-red-500">*</span>}
                </label>

                {field.type === 'textarea' ? (
                  <textarea
                    className="border border-gray-300 rounded px-3 py-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder={field.placeholder}
                  />
                ) : field.type === 'select' ? (
                  <select className="border border-gray-300 rounded px-3 py-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white">
                    <option value="">Select...</option>
                    {field.options?.map((opt, i) => (
                      <option key={i} value={opt}>{opt}</option>
                    ))}
                  </select>
                ) : field.type === 'checkbox' ? (
                  <div className="flex items-center gap-2">
                    <input type="checkbox" className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500" />
                    <span className="text-gray-500 text-sm">{field.placeholder || 'Check this box'}</span>
                  </div>
                ) : (
                  <input
                    type={field.type}
                    className="border border-gray-300 rounded px-3 py-2 w-full focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder={field.placeholder}
                  />
                )}
              </div>
            ))}

            <div className="pt-4">
                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition-colors">
                    Submit Form
                </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
