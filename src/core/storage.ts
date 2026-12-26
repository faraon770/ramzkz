export interface Progress { balance: number; totalKm: number; records: number[]; developerMode: boolean; }
const KEY = 'rmz-progress';
export function loadProgress(): Progress { try { return { balance: 0, totalKm: 0, records: [], developerMode: false, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return { balance: 0, totalKm: 0, records: [], developerMode: false }; } }
export function saveProgress(progress: Progress) { localStorage.setItem(KEY, JSON.stringify(progress)); }
