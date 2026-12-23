import { SavedQuote, CalculationInputs } from './types';
import { DEFAULT_INPUTS } from './calculations';

const STORAGE_KEYS = {
  SAVED_QUOTES: 'propcalc_saved_quotes_v3',
  LAST_INPUTS: 'propcalc_last_inputs_v4',
  PROJECT_NAME: 'propcalc_project_name_v1',
  COST_SHEET_POINTS: 'propcalc_cost_sheet_points_v1',
};

export function getSavedQuotes(): SavedQuote[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SAVED_QUOTES);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveQuote(quote: SavedQuote): SavedQuote[] {
  if (typeof window === 'undefined') return [];
  try {
    const quotes = getSavedQuotes();
    const existingIndex = quotes.findIndex((q) => q.id === quote.id);
    let updated: SavedQuote[];
    if (existingIndex >= 0) {
      updated = [...quotes];
      updated[existingIndex] = quote;
    } else {
      updated = [quote, ...quotes];
    }
    localStorage.setItem(STORAGE_KEYS.SAVED_QUOTES, JSON.stringify(updated));
    return updated;
  } catch (e) {
    return [];
  }
}

export function deleteSavedQuote(id: string): SavedQuote[] {
  if (typeof window === 'undefined') return [];
  try {
    const quotes = getSavedQuotes();
    const filtered = quotes.filter((q) => q.id !== id);
    localStorage.setItem(STORAGE_KEYS.SAVED_QUOTES, JSON.stringify(filtered));
    return filtered;
  } catch (e) {
    return [];
  }
}

export function getLastInputs(): CalculationInputs {
  if (typeof window === 'undefined') return DEFAULT_INPUTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LAST_INPUTS);
    return raw ? { ...DEFAULT_INPUTS, ...JSON.parse(raw) } : DEFAULT_INPUTS;
  } catch (e) {
    return DEFAULT_INPUTS;
  }
}

export function saveLastInputs(inputs: CalculationInputs): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.LAST_INPUTS, JSON.stringify(inputs));
  } catch (e) {
    console.error('Error storing last inputs', e);
  }
}

export function getProjectName(): string {
  if (typeof window === 'undefined') return '';
  try {
    return localStorage.getItem(STORAGE_KEYS.PROJECT_NAME) || '';
  } catch (e) {
    return '';
  }
}

export function saveProjectName(name: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.PROJECT_NAME, name);
  } catch (e) {
    console.error('Error storing project name', e);
  }
}

export function getCostSheetPoints(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COST_SHEET_POINTS);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

export function saveCostSheetPoints(points: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEYS.COST_SHEET_POINTS, JSON.stringify(points));
  } catch (e) {
    console.error('Error storing cost sheet points', e);
  }
}
