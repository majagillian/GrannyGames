// Speicherschicht. Im Browser LocalStorage; in der App kommt hier später Capacitor Preferences hinein.
export interface Speicher {
  lesen(): Promise<string | null>;
  schreiben(text: string): Promise<void>;
}

const SCHLUESSEL = 'grannygames';

export const browserSpeicher: Speicher = {
  async lesen() {
    try { return localStorage.getItem(SCHLUESSEL); } catch { return null; }
  },
  async schreiben(text) {
    try { localStorage.setItem(SCHLUESSEL, text); } catch { /* Speicher gesperrt: weiterspielen geht trotzdem */ }
  },
};
