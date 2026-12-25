// Verbindung zum Android-Gerät: Schriftgröße aus den Android-Einstellungen.
import { Capacitor } from '@capacitor/core';
import { TextZoom } from '@capacitor/text-zoom';

/** Liest die Android-Schriftgröße und stellt die automatische Vergrößerung ab. Die App rechnet selbst damit, dann passt der Platz mit. */
export async function systemSchrift(): Promise<number> {
  if (!Capacitor.isNativePlatform()) {
    // Nur für Tests im Browser: index.html?schrift=1.3
    const m = /[?&]schrift=([\d.]+)/.exec(location.search);
    return m ? Number(m[1]) : 1;
  }
  try {
    const { value } = await TextZoom.getPreferred();
    await TextZoom.set({ value: 1 });
    return value > 0 ? value : 1;
  } catch {
    return 1;
  }
}
