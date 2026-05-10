// src/constants/categories.ts

export const CATEGORIES = [
  { label: '🍔 Food',            value: 'food' },
  { label: '🚌 Transportation',  value: 'transportation' },
  { label: '📚 School Supplies', value: 'school' },
  { label: '🎮 Entertainment',   value: 'entertainment' },
  { label: '💊 Health',          value: 'health' },
  { label: '👗 Clothing',        value: 'clothing' },
  { label: '📦 Others',          value: 'others' },
];

export const CATEGORY_COLORS: Record<string, string> = {
  food:           '#FF6B6B',
  transportation: '#4ECDC4',
  school:         '#45B7D1',
  entertainment:  '#96CEB4',
  health:         '#FFEAA7',
  clothing:       '#DDA0DD',
  others:         '#B0B0B0',
};