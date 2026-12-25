// Hier wird ein neues Spiel angemeldet. Mehr ist nicht nötig, damit es in der App erscheint.
import type { SpielEintrag } from './eintrag';
import { mahjongEintrag } from './mahjong/eintrag';
import { solitaerEintrag } from './solitaer/eintrag';

export const spiele: SpielEintrag[] = [solitaerEintrag, mahjongEintrag];
export const spielMit = (id: string) => spiele.find((s) => s.spiel.id === id) as SpielEintrag;
