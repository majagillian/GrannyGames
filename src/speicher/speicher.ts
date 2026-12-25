// Speicherschicht: in der App dauerhafter Gerätespeicher, im Browser LocalStorage.
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';

export interface Speicher {
  lesen(): Promise<string | null>;
  schreiben(text: string): Promise<void>;
}

const SCHLUESSEL = 'grannygames'; // nie ändern, sonst sind alle Spielstände weg

const browserSpeicher: Speicher = {
  async lesen() {
    try { return localStorage.getItem(SCHLUESSEL); } catch { return null; }
  },
  async schreiben(text) {
    try { localStorage.setItem(SCHLUESSEL, text); } catch { /* Speicher gesperrt: weiterspielen geht trotzdem */ }
  },
};

const geraeteSpeicher: Speicher = {
  async lesen() { return (await Preferences.get({ key: SCHLUESSEL })).value; },
  async schreiben(text) { await Preferences.set({ key: SCHLUESSEL, value: text }); },
};

export const speicher = Capacitor.isNativePlatform() ? geraeteSpeicher : browserSpeicher;
