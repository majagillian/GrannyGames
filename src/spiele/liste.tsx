// Hier wird ein neues Spiel angemeldet. Mehr ist nicht nötig, damit es in der App erscheint.
import type { SpielEintrag } from './eintrag';
import { fluessigkeitenEintrag } from './fluessigkeiten/eintrag';
import { mahjongEintrag } from './mahjong/eintrag';
import { memoryEintrag } from './memory/eintrag';
import { solitaerEintrag } from './solitaer/eintrag';
import { sudokuEintrag } from './sudoku/eintrag';
import { wortsucheEintrag } from './wortsuche/eintrag';

export const spiele: SpielEintrag[] = [solitaerEintrag, mahjongEintrag, sudokuEintrag, memoryEintrag, wortsucheEintrag, fluessigkeitenEintrag];
export const spielMit = (id: string) => spiele.find((s) => s.spiel.id === id) as SpielEintrag;
