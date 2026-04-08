import type { EnrichedAusgabeRueckgabe, EnrichedAusruestungsbestand, EnrichedWartungInspektion } from '@/types/enriched';
import type { AusgabeRueckgabe, Ausruestungsbestand, Ausruestungskatalog, Personal, WartungInspektion } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function resolveDisplay(url: unknown, map: Map<string, any>, ...fields: string[]): string {
  if (!url) return '';
  const id = extractRecordId(url);
  if (!id) return '';
  const r = map.get(id);
  if (!r) return '';
  return fields.map(f => String(r.fields[f] ?? '')).join(' ').trim();
}

interface AusruestungsbestandMaps {
  ausruestungskatalogMap: Map<string, Ausruestungskatalog>;
}

export function enrichAusruestungsbestand(
  ausruestungsbestand: Ausruestungsbestand[],
  maps: AusruestungsbestandMaps
): EnrichedAusruestungsbestand[] {
  return ausruestungsbestand.map(r => ({
    ...r,
    ausruestungstypName: resolveDisplay(r.fields.ausruestungstyp, maps.ausruestungskatalogMap, 'bezeichnung'),
  }));
}

interface AusgabeRueckgabeMaps {
  personalMap: Map<string, Personal>;
  ausruestungsbestandMap: Map<string, Ausruestungsbestand>;
}

export function enrichAusgabeRueckgabe(
  ausgabeRueckgabe: AusgabeRueckgabe[],
  maps: AusgabeRueckgabeMaps
): EnrichedAusgabeRueckgabe[] {
  return ausgabeRueckgabe.map(r => ({
    ...r,
    soldatName: resolveDisplay(r.fields.soldat, maps.personalMap, 'vorname', 'nachname'),
    ausruestungsgegenstandName: resolveDisplay(r.fields.ausruestungsgegenstand, maps.ausruestungsbestandMap, 'seriennummer'),
  }));
}

interface WartungInspektionMaps {
  ausruestungsbestandMap: Map<string, Ausruestungsbestand>;
}

export function enrichWartungInspektion(
  wartungInspektion: WartungInspektion[],
  maps: WartungInspektionMaps
): EnrichedWartungInspektion[] {
  return wartungInspektion.map(r => ({
    ...r,
    gegenstandName: resolveDisplay(r.fields.gegenstand, maps.ausruestungsbestandMap, 'seriennummer'),
  }));
}
