import type { AusgabeRueckgabe, Ausruestungsbestand, WartungInspektion } from './app';

export type EnrichedAusruestungsbestand = Ausruestungsbestand & {
  ausruestungstypName: string;
};

export type EnrichedAusgabeRueckgabe = AusgabeRueckgabe & {
  soldatName: string;
  ausruestungsgegenstandName: string;
};

export type EnrichedWartungInspektion = WartungInspektion & {
  gegenstandName: string;
};
