import { useState, useMemo, useCallback } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { Personal, Ausruestungskatalog, Ausruestungsbestand, AusgabeRueckgabe, WartungInspektion } from '@/types/app';
import { LivingAppsService, extractRecordId, cleanFieldsForApi } from '@/services/livingAppsService';
import { PersonalDialog } from '@/components/dialogs/PersonalDialog';
import { PersonalViewDialog } from '@/components/dialogs/PersonalViewDialog';
import { AusruestungskatalogDialog } from '@/components/dialogs/AusruestungskatalogDialog';
import { AusruestungskatalogViewDialog } from '@/components/dialogs/AusruestungskatalogViewDialog';
import { AusruestungsbestandDialog } from '@/components/dialogs/AusruestungsbestandDialog';
import { AusruestungsbestandViewDialog } from '@/components/dialogs/AusruestungsbestandViewDialog';
import { AusgabeRueckgabeDialog } from '@/components/dialogs/AusgabeRueckgabeDialog';
import { AusgabeRueckgabeViewDialog } from '@/components/dialogs/AusgabeRueckgabeViewDialog';
import { WartungInspektionDialog } from '@/components/dialogs/WartungInspektionDialog';
import { WartungInspektionViewDialog } from '@/components/dialogs/WartungInspektionViewDialog';
import { BulkEditDialog } from '@/components/dialogs/BulkEditDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { PageShell } from '@/components/PageShell';
import { AI_PHOTO_SCAN, AI_PHOTO_LOCATION } from '@/config/ai-features';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Select, SelectContent, SelectItem,
  SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { IconPencil, IconTrash, IconPlus, IconFilter, IconX, IconArrowsUpDown, IconArrowUp, IconArrowDown, IconSearch, IconCopy, IconFileText } from '@tabler/icons-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

function fmtDate(d?: string) {
  if (!d) return '—';
  try { return format(parseISO(d), 'dd.MM.yyyy', { locale: de }); } catch { return d; }
}

// Field metadata per entity for bulk edit and column filters
const PERSONAL_FIELDS = [
  { key: 'personalnummer', label: 'Personalnummer', type: 'string/text' },
  { key: 'vorname', label: 'Vorname', type: 'string/text' },
  { key: 'nachname', label: 'Nachname', type: 'string/text' },
  { key: 'dienstgrad', label: 'Dienstgrad', type: 'lookup/select', options: [{ key: 'gefreiter', label: 'Gefreiter' }, { key: 'obergefreiter', label: 'Obergefreiter' }, { key: 'hauptgefreiter', label: 'Hauptgefreiter' }, { key: 'stabsgefreiter', label: 'Stabsgefreiter' }, { key: 'unteroffizier', label: 'Unteroffizier' }, { key: 'stabsunteroffizier', label: 'Stabsunteroffizier' }, { key: 'feldwebel', label: 'Feldwebel' }, { key: 'oberfeldwebel', label: 'Oberfeldwebel' }, { key: 'hauptfeldwebel', label: 'Hauptfeldwebel' }, { key: 'stabsfeldwebel', label: 'Stabsfeldwebel' }, { key: 'oberstabsfeldwebel', label: 'Oberstabsfeldwebel' }, { key: 'leutnant', label: 'Leutnant' }, { key: 'oberleutnant', label: 'Oberleutnant' }, { key: 'hauptmann', label: 'Hauptmann' }, { key: 'major', label: 'Major' }, { key: 'oberstleutnant', label: 'Oberstleutnant' }, { key: 'oberst', label: 'Oberst' }, { key: 'general', label: 'General' }] },
  { key: 'einheit', label: 'Einheit / Truppenteil', type: 'string/text' },
  { key: 'telefon', label: 'Telefonnummer', type: 'string/tel' },
  { key: 'email', label: 'E-Mail-Adresse', type: 'string/email' },
];
const AUSRUESTUNGSKATALOG_FIELDS = [
  { key: 'bezeichnung', label: 'Bezeichnung', type: 'string/text' },
  { key: 'kategorie', label: 'Kategorie', type: 'lookup/select', options: [{ key: 'schutzausruestung', label: 'Schutzausrüstung' }, { key: 'waffen', label: 'Waffen' }, { key: 'munition', label: 'Munition' }, { key: 'kommunikation', label: 'Kommunikation' }, { key: 'fahrzeuge', label: 'Fahrzeuge' }, { key: 'bekleidung', label: 'Bekleidung' }, { key: 'medizinische_ausruestung', label: 'Medizinische Ausrüstung' }, { key: 'optik_navigation', label: 'Optik & Navigation' }, { key: 'werkzeug_geraet', label: 'Werkzeug & Gerät' }, { key: 'sonstiges', label: 'Sonstiges' }] },
  { key: 'hersteller', label: 'Hersteller', type: 'string/text' },
  { key: 'masseinheit', label: 'Maßeinheit', type: 'lookup/radio', options: [{ key: 'stueck', label: 'Stück' }, { key: 'paar', label: 'Paar' }, { key: 'set', label: 'Set' }, { key: 'kilogramm', label: 'Kilogramm' }, { key: 'liter', label: 'Liter' }] },
  { key: 'beschreibung', label: 'Beschreibung', type: 'string/textarea' },
  { key: 'bild', label: 'Bild / Dokument', type: 'file' },
];
const AUSRUESTUNGSBESTAND_FIELDS = [
  { key: 'seriennummer', label: 'Seriennummer / Kennnummer', type: 'string/text' },
  { key: 'ausruestungstyp', label: 'Ausrüstungstyp', type: 'applookup/select', targetEntity: 'ausruestungskatalog', targetAppId: 'AUSRUESTUNGSKATALOG', displayField: 'bezeichnung' },
  { key: 'zustand', label: 'Zustand', type: 'lookup/radio', options: [{ key: 'neu', label: 'Neu' }, { key: 'gut', label: 'Gut' }, { key: 'gebraucht', label: 'Gebraucht' }, { key: 'beschaedigt', label: 'Beschädigt' }, { key: 'ausser_betrieb', label: 'Außer Betrieb' }] },
  { key: 'anschaffungsdatum', label: 'Anschaffungsdatum', type: 'date/date' },
  { key: 'standort', label: 'Lagerort / Standort', type: 'string/text' },
  { key: 'bemerkungen_bestand', label: 'Bemerkungen', type: 'string/textarea' },
];
const AUSGABERUECKGABE_FIELDS = [
  { key: 'soldat', label: 'Soldat / Mitarbeiter', type: 'applookup/select', targetEntity: 'personal', targetAppId: 'PERSONAL', displayField: 'personalnummer' },
  { key: 'ausruestungsgegenstand', label: 'Ausrüstungsgegenstand', type: 'applookup/select', targetEntity: 'ausruestungsbestand', targetAppId: 'AUSRUESTUNGSBESTAND', displayField: 'seriennummer' },
  { key: 'ausgabedatum', label: 'Ausgabedatum', type: 'date/date' },
  { key: 'zustand_ausgabe', label: 'Zustand bei Ausgabe', type: 'lookup/radio', options: [{ key: 'neu', label: 'Neu' }, { key: 'gut', label: 'Gut' }, { key: 'gebraucht', label: 'Gebraucht' }, { key: 'beschaedigt', label: 'Beschädigt' }] },
  { key: 'rueckgabedatum', label: 'Rückgabedatum', type: 'date/date' },
  { key: 'zustand_rueckgabe', label: 'Zustand bei Rückgabe', type: 'lookup/radio', options: [{ key: 'neu', label: 'Neu' }, { key: 'gut', label: 'Gut' }, { key: 'gebraucht', label: 'Gebraucht' }, { key: 'beschaedigt', label: 'Beschädigt' }, { key: 'verloren', label: 'Verloren' }] },
  { key: 'bemerkungen_ausgabe', label: 'Bemerkungen', type: 'string/textarea' },
];
const WARTUNGINSPEKTION_FIELDS = [
  { key: 'gegenstand', label: 'Ausrüstungsgegenstand', type: 'applookup/select', targetEntity: 'ausruestungsbestand', targetAppId: 'AUSRUESTUNGSBESTAND', displayField: 'seriennummer' },
  { key: 'wartungsdatum', label: 'Wartungsdatum', type: 'date/date' },
  { key: 'wartungsart', label: 'Art der Wartung', type: 'lookup/select', options: [{ key: 'reparatur', label: 'Reparatur' }, { key: 'reinigung', label: 'Reinigung' }, { key: 'kalibrierung', label: 'Kalibrierung' }, { key: 'austausch_teile', label: 'Austausch von Teilen' }, { key: 'routineinspektion', label: 'Routineinspektion' }, { key: 'hauptinspektion', label: 'Hauptinspektion' }, { key: 'sonstiges', label: 'Sonstiges' }] },
  { key: 'techniker_vorname', label: 'Techniker Vorname', type: 'string/text' },
  { key: 'techniker_nachname', label: 'Techniker Nachname', type: 'string/text' },
  { key: 'ergebnis', label: 'Ergebnis der Wartung', type: 'lookup/radio', options: [{ key: 'bestanden', label: 'Bestanden' }, { key: 'bedingt_bestanden', label: 'Bedingt bestanden' }, { key: 'nicht_bestanden', label: 'Nicht bestanden' }, { key: 'ausser_betrieb', label: 'Außer Betrieb gesetzt' }] },
  { key: 'naechster_wartungstermin', label: 'Nächster Wartungstermin', type: 'date/date' },
  { key: 'bemerkungen_wartung', label: 'Bemerkungen / Durchgeführte Arbeiten', type: 'string/textarea' },
];

const ENTITY_TABS = [
  { key: 'personal', label: 'Personal', pascal: 'Personal' },
  { key: 'ausruestungskatalog', label: 'Ausrüstungskatalog', pascal: 'Ausruestungskatalog' },
  { key: 'ausruestungsbestand', label: 'Ausrüstungsbestand', pascal: 'Ausruestungsbestand' },
  { key: 'ausgabe_&_rueckgabe', label: 'Ausgabe & Rückgabe', pascal: 'AusgabeRueckgabe' },
  { key: 'wartung_&_inspektion', label: 'Wartung & Inspektion', pascal: 'WartungInspektion' },
] as const;

type EntityKey = typeof ENTITY_TABS[number]['key'];

export default function AdminPage() {
  const data = useDashboardData();
  const { loading, error, fetchAll } = data;

  const [activeTab, setActiveTab] = useState<EntityKey>('personal');
  const [selectedIds, setSelectedIds] = useState<Record<EntityKey, Set<string>>>(() => ({
    'personal': new Set(),
    'ausruestungskatalog': new Set(),
    'ausruestungsbestand': new Set(),
    'ausgabe_&_rueckgabe': new Set(),
    'wartung_&_inspektion': new Set(),
  }));
  const [filters, setFilters] = useState<Record<EntityKey, Record<string, string>>>(() => ({
    'personal': {},
    'ausruestungskatalog': {},
    'ausruestungsbestand': {},
    'ausgabe_&_rueckgabe': {},
    'wartung_&_inspektion': {},
  }));
  const [showFilters, setShowFilters] = useState(false);
  const [dialogState, setDialogState] = useState<{ entity: EntityKey; record: any } | null>(null);
  const [createEntity, setCreateEntity] = useState<EntityKey | null>(null);
  const [deleteTargets, setDeleteTargets] = useState<{ entity: EntityKey; ids: string[] } | null>(null);
  const [bulkEditOpen, setBulkEditOpen] = useState<EntityKey | null>(null);
  const [viewState, setViewState] = useState<{ entity: EntityKey; record: any } | null>(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [sortKey, setSortKey] = useState('');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [search, setSearch] = useState('');

  const getRecords = useCallback((entity: EntityKey) => {
    switch (entity) {
      case 'personal': return (data as any).personal as Personal[] ?? [];
      case 'ausruestungskatalog': return (data as any).ausruestungskatalog as Ausruestungskatalog[] ?? [];
      case 'ausruestungsbestand': return (data as any).ausruestungsbestand as Ausruestungsbestand[] ?? [];
      case 'ausgabe_&_rueckgabe': return (data as any).ausgabeRueckgabe as AusgabeRueckgabe[] ?? [];
      case 'wartung_&_inspektion': return (data as any).wartungInspektion as WartungInspektion[] ?? [];
      default: return [];
    }
  }, [data]);

  const getLookupLists = useCallback((entity: EntityKey) => {
    const lists: Record<string, any[]> = {};
    switch (entity) {
      case 'ausruestungsbestand':
        lists.ausruestungskatalogList = (data as any).ausruestungskatalog ?? [];
        break;
      case 'ausgabe_&_rueckgabe':
        lists.personalList = (data as any).personal ?? [];
        lists.ausruestungsbestandList = (data as any).ausruestungsbestand ?? [];
        break;
      case 'wartung_&_inspektion':
        lists.ausruestungsbestandList = (data as any).ausruestungsbestand ?? [];
        break;
    }
    return lists;
  }, [data]);

  const getApplookupDisplay = useCallback((entity: EntityKey, fieldKey: string, url?: unknown) => {
    if (!url) return '—';
    const id = extractRecordId(url);
    if (!id) return '—';
    const lists = getLookupLists(entity);
    void fieldKey; // ensure used for noUnusedParameters
    if (entity === 'ausruestungsbestand' && fieldKey === 'ausruestungstyp') {
      const match = (lists.ausruestungskatalogList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.bezeichnung ?? '—';
    }
    if (entity === 'ausgabe_&_rueckgabe' && fieldKey === 'soldat') {
      const match = (lists.personalList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.personalnummer ?? '—';
    }
    if (entity === 'ausgabe_&_rueckgabe' && fieldKey === 'ausruestungsgegenstand') {
      const match = (lists.ausruestungsbestandList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.seriennummer ?? '—';
    }
    if (entity === 'wartung_&_inspektion' && fieldKey === 'gegenstand') {
      const match = (lists.ausruestungsbestandList ?? []).find((r: any) => r.record_id === id);
      return match?.fields.seriennummer ?? '—';
    }
    return String(url);
  }, [getLookupLists]);

  const getFieldMeta = useCallback((entity: EntityKey) => {
    switch (entity) {
      case 'personal': return PERSONAL_FIELDS;
      case 'ausruestungskatalog': return AUSRUESTUNGSKATALOG_FIELDS;
      case 'ausruestungsbestand': return AUSRUESTUNGSBESTAND_FIELDS;
      case 'ausgabe_&_rueckgabe': return AUSGABERUECKGABE_FIELDS;
      case 'wartung_&_inspektion': return WARTUNGINSPEKTION_FIELDS;
      default: return [];
    }
  }, []);

  const getFilteredRecords = useCallback((entity: EntityKey) => {
    const records = getRecords(entity);
    const s = search.toLowerCase();
    const searched = !s ? records : records.filter((r: any) => {
      return Object.values(r.fields).some((v: any) => {
        if (v == null) return false;
        if (Array.isArray(v)) return v.some((item: any) => typeof item === 'object' && item !== null && 'label' in item ? String((item as any).label).toLowerCase().includes(s) : String(item).toLowerCase().includes(s));
        if (typeof v === 'object' && 'label' in (v as any)) return String((v as any).label).toLowerCase().includes(s);
        return String(v).toLowerCase().includes(s);
      });
    });
    const entityFilters = filters[entity] ?? {};
    const fieldMeta = getFieldMeta(entity);
    return searched.filter((r: any) => {
      return fieldMeta.every((fm: any) => {
        const fv = entityFilters[fm.key];
        if (!fv || fv === '') return true;
        const val = r.fields?.[fm.key];
        if (fm.type === 'bool') {
          if (fv === 'true') return val === true;
          if (fv === 'false') return val !== true;
          return true;
        }
        if (fm.type === 'lookup/select' || fm.type === 'lookup/radio') {
          const label = val && typeof val === 'object' && 'label' in val ? val.label : '';
          return String(label).toLowerCase().includes(fv.toLowerCase());
        }
        if (fm.type.includes('multiplelookup')) {
          if (!Array.isArray(val)) return false;
          return val.some((item: any) => String(item?.label ?? '').toLowerCase().includes(fv.toLowerCase()));
        }
        if (fm.type.includes('applookup')) {
          const display = getApplookupDisplay(entity, fm.key, val);
          return String(display).toLowerCase().includes(fv.toLowerCase());
        }
        return String(val ?? '').toLowerCase().includes(fv.toLowerCase());
      });
    });
  }, [getRecords, filters, getFieldMeta, getApplookupDisplay, search]);

  function toggleSort(key: string) {
    if (sortKey === key) {
      if (sortDir === 'asc') setSortDir('desc');
      else { setSortKey(''); setSortDir('asc'); }
    } else { setSortKey(key); setSortDir('asc'); }
  }

  function sortRecords<T extends { fields: Record<string, any> }>(recs: T[]): T[] {
    if (!sortKey) return recs;
    return [...recs].sort((a, b) => {
      let va: any = a.fields[sortKey], vb: any = b.fields[sortKey];
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === 'object' && 'label' in va) va = va.label;
      if (typeof vb === 'object' && 'label' in vb) vb = vb.label;
      if (typeof va === 'number' && typeof vb === 'number') return sortDir === 'asc' ? va - vb : vb - va;
      return sortDir === 'asc' ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
    });
  }

  const toggleSelect = useCallback((entity: EntityKey, id: string) => {
    setSelectedIds(prev => {
      const next = { ...prev, [entity]: new Set(prev[entity]) };
      if (next[entity].has(id)) next[entity].delete(id);
      else next[entity].add(id);
      return next;
    });
  }, []);

  const toggleSelectAll = useCallback((entity: EntityKey) => {
    const filtered = getFilteredRecords(entity);
    setSelectedIds(prev => {
      const allSelected = filtered.every((r: any) => prev[entity].has(r.record_id));
      const next = { ...prev, [entity]: new Set(prev[entity]) };
      if (allSelected) {
        filtered.forEach((r: any) => next[entity].delete(r.record_id));
      } else {
        filtered.forEach((r: any) => next[entity].add(r.record_id));
      }
      return next;
    });
  }, [getFilteredRecords]);

  const clearSelection = useCallback((entity: EntityKey) => {
    setSelectedIds(prev => ({ ...prev, [entity]: new Set() }));
  }, []);

  const getServiceMethods = useCallback((entity: EntityKey) => {
    switch (entity) {
      case 'personal': return {
        create: (fields: any) => LivingAppsService.createPersonalEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updatePersonalEntry(id, fields),
        remove: (id: string) => LivingAppsService.deletePersonalEntry(id),
      };
      case 'ausruestungskatalog': return {
        create: (fields: any) => LivingAppsService.createAusruestungskatalogEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateAusruestungskatalogEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteAusruestungskatalogEntry(id),
      };
      case 'ausruestungsbestand': return {
        create: (fields: any) => LivingAppsService.createAusruestungsbestandEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateAusruestungsbestandEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteAusruestungsbestandEntry(id),
      };
      case 'ausgabe_&_rueckgabe': return {
        create: (fields: any) => LivingAppsService.createAusgabeRueckgabeEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateAusgabeRueckgabeEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteAusgabeRueckgabeEntry(id),
      };
      case 'wartung_&_inspektion': return {
        create: (fields: any) => LivingAppsService.createWartungInspektionEntry(fields),
        update: (id: string, fields: any) => LivingAppsService.updateWartungInspektionEntry(id, fields),
        remove: (id: string) => LivingAppsService.deleteWartungInspektionEntry(id),
      };
      default: return null;
    }
  }, []);

  async function handleCreate(entity: EntityKey, fields: any) {
    const svc = getServiceMethods(entity);
    if (!svc) return;
    await svc.create(fields);
    fetchAll();
    setCreateEntity(null);
  }

  async function handleUpdate(fields: any) {
    if (!dialogState) return;
    const svc = getServiceMethods(dialogState.entity);
    if (!svc) return;
    await svc.update(dialogState.record.record_id, fields);
    fetchAll();
    setDialogState(null);
  }

  async function handleBulkDelete() {
    if (!deleteTargets) return;
    const svc = getServiceMethods(deleteTargets.entity);
    if (!svc) return;
    setBulkLoading(true);
    try {
      for (const id of deleteTargets.ids) {
        await svc.remove(id);
      }
      clearSelection(deleteTargets.entity);
      fetchAll();
    } finally {
      setBulkLoading(false);
      setDeleteTargets(null);
    }
  }

  async function handleBulkClone() {
    const svc = getServiceMethods(activeTab);
    if (!svc) return;
    setBulkLoading(true);
    try {
      const records = getRecords(activeTab);
      const ids = Array.from(selectedIds[activeTab]);
      for (const id of ids) {
        const rec = records.find((r: any) => r.record_id === id);
        if (!rec) continue;
        const clean = cleanFieldsForApi(rec.fields, activeTab);
        await svc.create(clean as any);
      }
      clearSelection(activeTab);
      fetchAll();
    } finally {
      setBulkLoading(false);
    }
  }

  async function handleBulkEdit(fieldKey: string, value: any) {
    if (!bulkEditOpen) return;
    const svc = getServiceMethods(bulkEditOpen);
    if (!svc) return;
    setBulkLoading(true);
    try {
      const ids = Array.from(selectedIds[bulkEditOpen]);
      for (const id of ids) {
        await svc.update(id, { [fieldKey]: value });
      }
      clearSelection(bulkEditOpen);
      fetchAll();
    } finally {
      setBulkLoading(false);
      setBulkEditOpen(null);
    }
  }

  function updateFilter(entity: EntityKey, fieldKey: string, value: string) {
    setFilters(prev => ({
      ...prev,
      [entity]: { ...prev[entity], [fieldKey]: value },
    }));
  }

  function clearEntityFilters(entity: EntityKey) {
    setFilters(prev => ({ ...prev, [entity]: {} }));
  }

  const activeFilterCount = useMemo(() => {
    const f = filters[activeTab] ?? {};
    return Object.values(f).filter(v => v && v !== '').length;
  }, [filters, activeTab]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-4">
        <p className="text-destructive">{error.message}</p>
        <Button onClick={fetchAll}>Erneut versuchen</Button>
      </div>
    );
  }

  const filtered = getFilteredRecords(activeTab);
  const sel = selectedIds[activeTab];
  const allFiltered = filtered.every((r: any) => sel.has(r.record_id)) && filtered.length > 0;
  const fieldMeta = getFieldMeta(activeTab);

  return (
    <PageShell
      title="Verwaltung"
      subtitle="Alle Daten verwalten"
      action={
        <Button onClick={() => setCreateEntity(activeTab)} className="shrink-0">
          <IconPlus className="h-4 w-4 mr-2" /> Hinzufügen
        </Button>
      }
    >
      <div className="flex gap-2 flex-wrap">
        {ENTITY_TABS.map(tab => {
          const count = getRecords(tab.key).length;
          return (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setSearch(''); setSortKey(''); setSortDir('asc'); fetchAll(); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                activeTab === tab.key
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {tab.label}
              <Badge variant="secondary" className="ml-1 text-xs">{count}</Badge>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="relative w-full max-w-sm">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Suchen..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <Button variant="outline" size="sm" onClick={() => setShowFilters(f => !f)} className="gap-2">
            <IconFilter className="h-4 w-4" />
            Filtern
            {activeFilterCount > 0 && (
              <Badge variant="secondary" className="ml-1">{activeFilterCount}</Badge>
            )}
          </Button>
          {activeFilterCount > 0 && (
            <Button variant="ghost" size="sm" onClick={() => clearEntityFilters(activeTab)}>
              Filter zurücksetzen
            </Button>
          )}
        </div>
        {sel.size > 0 && (
          <div className="flex items-center gap-2 flex-wrap bg-muted/60 rounded-lg px-3 py-1.5">
            <span className="text-sm font-medium">{sel.size} ausgewählt</span>
            <Button variant="outline" size="sm" onClick={() => setBulkEditOpen(activeTab)}>
              <IconPencil className="h-3.5 w-3.5 sm:mr-1" /> <span className="hidden sm:inline">Feld bearbeiten</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleBulkClone()}>
              <IconCopy className="h-3.5 w-3.5 sm:mr-1" /> <span className="hidden sm:inline">Kopieren</span>
            </Button>
            <Button variant="destructive" size="sm" onClick={() => setDeleteTargets({ entity: activeTab, ids: Array.from(sel) })}>
              <IconTrash className="h-3.5 w-3.5 sm:mr-1" /> <span className="hidden sm:inline">Ausgewählte löschen</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={() => clearSelection(activeTab)}>
              <IconX className="h-3.5 w-3.5 sm:mr-1" /> <span className="hidden sm:inline">Auswahl aufheben</span>
            </Button>
          </div>
        )}
      </div>

      {showFilters && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 p-4 rounded-lg border bg-muted/30">
          {fieldMeta.map((fm: any) => (
            <div key={fm.key} className="space-y-1">
              <label className="text-xs font-medium text-muted-foreground">{fm.label}</label>
              {fm.type === 'bool' ? (
                <Select value={filters[activeTab]?.[fm.key] ?? ''} onValueChange={v => updateFilter(activeTab, fm.key, v === 'all' ? '' : v)}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Alle" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle</SelectItem>
                    <SelectItem value="true">Ja</SelectItem>
                    <SelectItem value="false">Nein</SelectItem>
                  </SelectContent>
                </Select>
              ) : fm.type === 'lookup/select' || fm.type === 'lookup/radio' ? (
                <Select value={filters[activeTab]?.[fm.key] ?? ''} onValueChange={v => updateFilter(activeTab, fm.key, v === 'all' ? '' : v)}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue placeholder="Alle" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle</SelectItem>
                    {fm.options?.map((o: any) => (
                      <SelectItem key={o.key} value={o.label}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <Input
                  className="h-8 text-xs"
                  placeholder="Filtern..."
                  value={filters[activeTab]?.[fm.key] ?? ''}
                  onChange={e => updateFilter(activeTab, fm.key, e.target.value)}
                />
              )}
            </div>
          ))}
        </div>
      )}

      <div className="rounded-[27px] bg-card shadow-lg overflow-x-auto">
        <Table className="[&_tbody_td]:px-6 [&_tbody_td]:py-2 [&_tbody_td]:text-base [&_tbody_td]:font-medium [&_tbody_tr:first-child_td]:pt-6 [&_tbody_tr:last-child_td]:pb-10">
          <TableHeader className="bg-secondary">
            <TableRow className="border-b border-input">
              <TableHead className="w-10 px-6">
                <Checkbox
                  checked={allFiltered}
                  onCheckedChange={() => toggleSelectAll(activeTab)}
                />
              </TableHead>
              {fieldMeta.map((fm: any) => (
                <TableHead key={fm.key} className="uppercase text-xs font-semibold text-secondary-foreground tracking-wider px-6 cursor-pointer select-none hover:text-foreground transition-colors" onClick={() => toggleSort(fm.key)}>
                  <span className="inline-flex items-center gap-1">
                    {fm.label}
                    {sortKey === fm.key ? (sortDir === 'asc' ? <IconArrowUp size={14} /> : <IconArrowDown size={14} />) : <IconArrowsUpDown size={14} className="opacity-30" />}
                  </span>
                </TableHead>
              ))}
              <TableHead className="w-24 uppercase text-xs font-semibold text-secondary-foreground tracking-wider px-6">Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortRecords(filtered).map((record: any) => (
              <TableRow key={record.record_id} className={`transition-colors cursor-pointer ${sel.has(record.record_id) ? "bg-primary/5" : "hover:bg-muted/50"}`} onClick={(e) => { if ((e.target as HTMLElement).closest('button, [role="checkbox"]')) return; setViewState({ entity: activeTab, record }); }}>
                <TableCell>
                  <Checkbox
                    checked={sel.has(record.record_id)}
                    onCheckedChange={() => toggleSelect(activeTab, record.record_id)}
                  />
                </TableCell>
                {fieldMeta.map((fm: any) => {
                  const val = record.fields?.[fm.key];
                  if (fm.type === 'bool') {
                    return (
                      <TableCell key={fm.key}>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          val ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                        }`}>
                          {val ? 'Ja' : 'Nein'}
                        </span>
                      </TableCell>
                    );
                  }
                  if (fm.type === 'lookup/select' || fm.type === 'lookup/radio') {
                    return <TableCell key={fm.key}><span className="inline-flex items-center bg-secondary border border-[#bfdbfe] text-[#2563eb] rounded-[10px] px-2 py-1 text-sm font-medium">{val?.label ?? '—'}</span></TableCell>;
                  }
                  if (fm.type.includes('multiplelookup')) {
                    return <TableCell key={fm.key}>{Array.isArray(val) ? val.map((v: any) => v?.label ?? v).join(', ') : '—'}</TableCell>;
                  }
                  if (fm.type.includes('applookup')) {
                    return <TableCell key={fm.key}><span className="inline-flex items-center bg-secondary border border-[#bfdbfe] text-[#2563eb] rounded-[10px] px-2 py-1 text-sm font-medium">{getApplookupDisplay(activeTab, fm.key, val)}</span></TableCell>;
                  }
                  if (fm.type.includes('date')) {
                    return <TableCell key={fm.key} className="text-muted-foreground">{fmtDate(val)}</TableCell>;
                  }
                  if (fm.type.startsWith('file')) {
                    return (
                      <TableCell key={fm.key}>
                        {val ? (
                          <div className="relative h-8 w-8 rounded bg-muted overflow-hidden">
                            <img src={val} alt="" className="h-full w-full object-cover" onError={e => { (e.target as HTMLImageElement).style.display = "none"; }} />
                          </div>
                        ) : '—'}
                      </TableCell>
                    );
                  }
                  if (fm.type === 'string/textarea') {
                    return <TableCell key={fm.key} className="max-w-xs"><span className="truncate block">{val ?? '—'}</span></TableCell>;
                  }
                  if (fm.type === 'geo') {
                    return (
                      <TableCell key={fm.key} className="max-w-[200px]">
                        <span className="truncate block" title={val ? `${val.lat}, ${val.long}` : undefined}>
                          {val?.info ?? (val ? `${val.lat?.toFixed(4)}, ${val.long?.toFixed(4)}` : '—')}
                        </span>
                      </TableCell>
                    );
                  }
                  return <TableCell key={fm.key}>{val ?? '—'}</TableCell>;
                })}
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" onClick={() => setDialogState({ entity: activeTab, record })}>
                      <IconPencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => setDeleteTargets({ entity: activeTab, ids: [record.record_id] })}>
                      <IconTrash className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={fieldMeta.length + 2} className="text-center py-16 text-muted-foreground">
                  Keine Ergebnisse gefunden.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {(createEntity === 'personal' || dialogState?.entity === 'personal') && (
        <PersonalDialog
          open={createEntity === 'personal' || dialogState?.entity === 'personal'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'personal' ? handleUpdate : (fields: any) => handleCreate('personal', fields)}
          defaultValues={dialogState?.entity === 'personal' ? dialogState.record?.fields : undefined}
          enablePhotoScan={AI_PHOTO_SCAN['Personal']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Personal']}
        />
      )}
      {(createEntity === 'ausruestungskatalog' || dialogState?.entity === 'ausruestungskatalog') && (
        <AusruestungskatalogDialog
          open={createEntity === 'ausruestungskatalog' || dialogState?.entity === 'ausruestungskatalog'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'ausruestungskatalog' ? handleUpdate : (fields: any) => handleCreate('ausruestungskatalog', fields)}
          defaultValues={dialogState?.entity === 'ausruestungskatalog' ? dialogState.record?.fields : undefined}
          enablePhotoScan={AI_PHOTO_SCAN['Ausruestungskatalog']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Ausruestungskatalog']}
        />
      )}
      {(createEntity === 'ausruestungsbestand' || dialogState?.entity === 'ausruestungsbestand') && (
        <AusruestungsbestandDialog
          open={createEntity === 'ausruestungsbestand' || dialogState?.entity === 'ausruestungsbestand'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'ausruestungsbestand' ? handleUpdate : (fields: any) => handleCreate('ausruestungsbestand', fields)}
          defaultValues={dialogState?.entity === 'ausruestungsbestand' ? dialogState.record?.fields : undefined}
          ausruestungskatalogList={(data as any).ausruestungskatalog ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['Ausruestungsbestand']}
          enablePhotoLocation={AI_PHOTO_LOCATION['Ausruestungsbestand']}
        />
      )}
      {(createEntity === 'ausgabe_&_rueckgabe' || dialogState?.entity === 'ausgabe_&_rueckgabe') && (
        <AusgabeRueckgabeDialog
          open={createEntity === 'ausgabe_&_rueckgabe' || dialogState?.entity === 'ausgabe_&_rueckgabe'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'ausgabe_&_rueckgabe' ? handleUpdate : (fields: any) => handleCreate('ausgabe_&_rueckgabe', fields)}
          defaultValues={dialogState?.entity === 'ausgabe_&_rueckgabe' ? dialogState.record?.fields : undefined}
          personalList={(data as any).personal ?? []}
          ausruestungsbestandList={(data as any).ausruestungsbestand ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['AusgabeRueckgabe']}
          enablePhotoLocation={AI_PHOTO_LOCATION['AusgabeRueckgabe']}
        />
      )}
      {(createEntity === 'wartung_&_inspektion' || dialogState?.entity === 'wartung_&_inspektion') && (
        <WartungInspektionDialog
          open={createEntity === 'wartung_&_inspektion' || dialogState?.entity === 'wartung_&_inspektion'}
          onClose={() => { setCreateEntity(null); setDialogState(null); }}
          onSubmit={dialogState?.entity === 'wartung_&_inspektion' ? handleUpdate : (fields: any) => handleCreate('wartung_&_inspektion', fields)}
          defaultValues={dialogState?.entity === 'wartung_&_inspektion' ? dialogState.record?.fields : undefined}
          ausruestungsbestandList={(data as any).ausruestungsbestand ?? []}
          enablePhotoScan={AI_PHOTO_SCAN['WartungInspektion']}
          enablePhotoLocation={AI_PHOTO_LOCATION['WartungInspektion']}
        />
      )}
      {viewState?.entity === 'personal' && (
        <PersonalViewDialog
          open={viewState?.entity === 'personal'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'personal', record: r }); }}
        />
      )}
      {viewState?.entity === 'ausruestungskatalog' && (
        <AusruestungskatalogViewDialog
          open={viewState?.entity === 'ausruestungskatalog'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'ausruestungskatalog', record: r }); }}
        />
      )}
      {viewState?.entity === 'ausruestungsbestand' && (
        <AusruestungsbestandViewDialog
          open={viewState?.entity === 'ausruestungsbestand'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'ausruestungsbestand', record: r }); }}
          ausruestungskatalogList={(data as any).ausruestungskatalog ?? []}
        />
      )}
      {viewState?.entity === 'ausgabe_&_rueckgabe' && (
        <AusgabeRueckgabeViewDialog
          open={viewState?.entity === 'ausgabe_&_rueckgabe'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'ausgabe_&_rueckgabe', record: r }); }}
          personalList={(data as any).personal ?? []}
          ausruestungsbestandList={(data as any).ausruestungsbestand ?? []}
        />
      )}
      {viewState?.entity === 'wartung_&_inspektion' && (
        <WartungInspektionViewDialog
          open={viewState?.entity === 'wartung_&_inspektion'}
          onClose={() => setViewState(null)}
          record={viewState?.record}
          onEdit={(r: any) => { setViewState(null); setDialogState({ entity: 'wartung_&_inspektion', record: r }); }}
          ausruestungsbestandList={(data as any).ausruestungsbestand ?? []}
        />
      )}

      <BulkEditDialog
        open={!!bulkEditOpen}
        onClose={() => setBulkEditOpen(null)}
        onApply={handleBulkEdit}
        fields={bulkEditOpen ? getFieldMeta(bulkEditOpen) : []}
        selectedCount={bulkEditOpen ? selectedIds[bulkEditOpen].size : 0}
        loading={bulkLoading}
        lookupLists={bulkEditOpen ? getLookupLists(bulkEditOpen) : {}}
      />

      <ConfirmDialog
        open={!!deleteTargets}
        onClose={() => setDeleteTargets(null)}
        onConfirm={handleBulkDelete}
        title="Ausgewählte löschen"
        description={`Sollen ${deleteTargets?.ids.length ?? 0} Einträge wirklich gelöscht werden? Diese Aktion kann nicht rückgängig gemacht werden.`}
      />
    </PageShell>
  );
}