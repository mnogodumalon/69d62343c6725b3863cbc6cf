import { useState, useEffect, useMemo, useCallback } from 'react';
import type { Personal, Ausruestungskatalog, Ausruestungsbestand, AusgabeRueckgabe, WartungInspektion } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';

export function useDashboardData() {
  const [personal, setPersonal] = useState<Personal[]>([]);
  const [ausruestungskatalog, setAusruestungskatalog] = useState<Ausruestungskatalog[]>([]);
  const [ausruestungsbestand, setAusruestungsbestand] = useState<Ausruestungsbestand[]>([]);
  const [ausgabeRueckgabe, setAusgabeRueckgabe] = useState<AusgabeRueckgabe[]>([]);
  const [wartungInspektion, setWartungInspektion] = useState<WartungInspektion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAll = useCallback(async () => {
    setError(null);
    try {
      const [personalData, ausruestungskatalogData, ausruestungsbestandData, ausgabeRueckgabeData, wartungInspektionData] = await Promise.all([
        LivingAppsService.getPersonal(),
        LivingAppsService.getAusruestungskatalog(),
        LivingAppsService.getAusruestungsbestand(),
        LivingAppsService.getAusgabeRueckgabe(),
        LivingAppsService.getWartungInspektion(),
      ]);
      setPersonal(personalData);
      setAusruestungskatalog(ausruestungskatalogData);
      setAusruestungsbestand(ausruestungsbestandData);
      setAusgabeRueckgabe(ausgabeRueckgabeData);
      setWartungInspektion(wartungInspektionData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Fehler beim Laden der Daten'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Silent background refresh (no loading state change → no flicker)
  useEffect(() => {
    async function silentRefresh() {
      try {
        const [personalData, ausruestungskatalogData, ausruestungsbestandData, ausgabeRueckgabeData, wartungInspektionData] = await Promise.all([
          LivingAppsService.getPersonal(),
          LivingAppsService.getAusruestungskatalog(),
          LivingAppsService.getAusruestungsbestand(),
          LivingAppsService.getAusgabeRueckgabe(),
          LivingAppsService.getWartungInspektion(),
        ]);
        setPersonal(personalData);
        setAusruestungskatalog(ausruestungskatalogData);
        setAusruestungsbestand(ausruestungsbestandData);
        setAusgabeRueckgabe(ausgabeRueckgabeData);
        setWartungInspektion(wartungInspektionData);
      } catch {
        // silently ignore — stale data is better than no data
      }
    }
    function handleRefresh() { void silentRefresh(); }
    window.addEventListener('dashboard-refresh', handleRefresh);
    return () => window.removeEventListener('dashboard-refresh', handleRefresh);
  }, []);

  const personalMap = useMemo(() => {
    const m = new Map<string, Personal>();
    personal.forEach(r => m.set(r.record_id, r));
    return m;
  }, [personal]);

  const ausruestungskatalogMap = useMemo(() => {
    const m = new Map<string, Ausruestungskatalog>();
    ausruestungskatalog.forEach(r => m.set(r.record_id, r));
    return m;
  }, [ausruestungskatalog]);

  const ausruestungsbestandMap = useMemo(() => {
    const m = new Map<string, Ausruestungsbestand>();
    ausruestungsbestand.forEach(r => m.set(r.record_id, r));
    return m;
  }, [ausruestungsbestand]);

  return { personal, setPersonal, ausruestungskatalog, setAusruestungskatalog, ausruestungsbestand, setAusruestungsbestand, ausgabeRueckgabe, setAusgabeRueckgabe, wartungInspektion, setWartungInspektion, loading, error, fetchAll, personalMap, ausruestungskatalogMap, ausruestungsbestandMap };
}