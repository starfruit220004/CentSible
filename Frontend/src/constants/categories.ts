// src/constants/categories.ts

export const CATEGORIES = [
  { label: 'Food',            value: 'food',           icon: 'UtensilsCrossed' },
  { label: 'Transportation',  value: 'transportation', icon: 'Bus' },
  { label: 'School Supplies', value: 'school',         icon: 'BookOpen' },
  { label: 'Entertainment',   value: 'entertainment',  icon: 'Gamepad2' },
  { label: 'Health',          value: 'health',         icon: 'Activity' },
  { label: 'Clothing',        value: 'clothing',       icon: 'Shirt' },
  { label: 'Others',          value: 'others',         icon: 'Package' },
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