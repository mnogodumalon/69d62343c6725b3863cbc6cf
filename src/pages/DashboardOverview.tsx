import { useDashboardData } from '@/hooks/useDashboardData';
import { enrichAusruestungsbestand, enrichAusgabeRueckgabe, enrichWartungInspektion } from '@/lib/enrich';
import type { EnrichedAusruestungsbestand, EnrichedAusgabeRueckgabe, EnrichedWartungInspektion } from '@/types/enriched';
import { APP_IDS } from '@/types/app';
import { LivingAppsService, createRecordUrl } from '@/services/livingAppsService';
import { formatDate } from '@/lib/formatters';
import { useState, useMemo } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { IconAlertCircle, IconTool, IconRefresh, IconCheck, IconPlus, IconPackage, IconUsers, IconArrowRight, IconArrowLeft, IconTools, IconAlertTriangle, IconShieldCheck, IconSearch, IconPencil, IconTrash } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { StatCard } from '@/components/StatCard';
import { AusgabeRueckgabeDialog } from '@/components/dialogs/AusgabeRueckgabeDialog';
import { WartungInspektionDialog } from '@/components/dialogs/WartungInspektionDialog';
import { AusruestungsbestandDialog } from '@/components/dialogs/AusruestungsbestandDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { AI_PHOTO_SCAN } from '@/config/ai-features';

const APPGROUP_ID = '69d62343c6725b3863cbc6cf';
const REPAIR_ENDPOINT = '/claude/build/repair';

type ActiveTab = 'ausgaben' | 'bestand' | 'wartung';

export default function DashboardOverview() {
  const {
    personal, ausruestungskatalog, ausruestungsbestand, ausgabeRueckgabe, wartungInspektion,
    personalMap, ausruestungskatalogMap, ausruestungsbestandMap,
    loading, error, fetchAll,
  } = useDashboardData();

  const [activeTab, setActiveTab] = useState<ActiveTab>('ausgaben');
  const [searchQuery, setSearchQuery] = useState('');
  const [ausgabeDialogOpen, setAusgabeDialogOpen] = useState(false);
  const [wartungDialogOpen, setWartungDialogOpen] = useState(false);
  const [bestandDialogOpen, setBestandDialogOpen] = useState(false);
  const [editAusgabe, setEditAusgabe] = useState<EnrichedAusgabeRueckgabe | null>(null);
  const [editWartung, setEditWartung] = useState<EnrichedWartungInspektion | null>(null);
  const [editBestand, setEditBestand] = useState<EnrichedAusruestungsbestand | null>(null);
  const [deleteAusgabe, setDeleteAusgabe] = useState<EnrichedAusgabeRueckgabe | null>(null);
  const [deleteWartung, setDeleteWartung] = useState<EnrichedWartungInspektion | null>(null);
  const [deleteBestand, setDeleteBestand] = useState<EnrichedAusruestungsbestand | null>(null);

  const enrichedBestand = useMemo(
    () => enrichAusruestungsbestand(ausruestungsbestand, { ausruestungskatalogMap }),
    [ausruestungsbestand, ausruestungskatalogMap]
  );
  const enrichedAusgabe = useMemo(
    () => enrichAusgabeRueckgabe(ausgabeRueckgabe, { personalMap, ausruestungsbestandMap }),
    [ausgabeRueckgabe, personalMap, ausruestungsbestandMap]
  );
  const enrichedWartung = useMemo(
    () => enrichWartungInspektion(wartungInspektion, { ausruestungsbestandMap }),
    [wartungInspektion, ausruestungsbestandMap]
  );

  const aktiveAusgaben = useMemo(() => enrichedAusgabe.filter(a => !a.fields.rueckgabedatum), [enrichedAusgabe]);
  const beschaedigtCount = useMemo(() => ausruestungsbestand.filter(b => b.fields.zustand?.key === 'beschaedigt' || b.fields.zustand?.key === 'ausser_betrieb').length, [ausruestungsbestand]);
  const today = new Date().toISOString().slice(0, 10);
  const faelligeWartungen = useMemo(() => wartungInspektion.filter(w => w.fields.naechster_wartungstermin && w.fields.naechster_wartungstermin <= today).length, [wartungInspektion, today]);

  const filteredAusgaben = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return enrichedAusgabe.filter(a =>
      !q || a.soldatName.toLowerCase().includes(q) || a.ausruestungsgegenstandName.toLowerCase().includes(q)
    );
  }, [enrichedAusgabe, searchQuery]);

  const filteredBestand = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return enrichedBestand.filter(b =>
      !q || (b.fields.seriennummer ?? '').toLowerCase().includes(q) || b.ausruestungstypName.toLowerCase().includes(q) || (b.fields.standort ?? '').toLowerCase().includes(q)
    );
  }, [enrichedBestand, searchQuery]);

  const filteredWartung = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return enrichedWartung.filter(w =>
      !q || w.gegenstandName.toLowerCase().includes(q) || (w.fields.wartungsart?.label ?? '').toLowerCase().includes(q) || (`${w.fields.techniker_vorname ?? ''} ${w.fields.techniker_nachname ?? ''}`).toLowerCase().includes(q)
    );
  }, [enrichedWartung, searchQuery]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const zustandBadge = (key?: string) => {
    if (!key) return null;
    const colors: Record<string, string> = {
      neu: 'bg-green-100 text-green-700',
      gut: 'bg-blue-100 text-blue-700',
      gebraucht: 'bg-yellow-100 text-yellow-700',
      beschaedigt: 'bg-red-100 text-red-700',
      ausser_betrieb: 'bg-gray-100 text-gray-600',
    };
    const labels: Record<string, string> = {
      neu: 'Neu', gut: 'Gut', gebraucht: 'Gebraucht', beschaedigt: 'Beschädigt', ausser_betrieb: 'Außer Betrieb',
    };
    return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors[key] ?? 'bg-gray-100 text-gray-600'}`}>{labels[key] ?? key}</span>;
  };

  const ergebnisBadge = (key?: string) => {
    if (!key) return null;
    const colors: Record<string, string> = {
      bestanden: 'bg-green-100 text-green-700',
      bedingt_bestanden: 'bg-yellow-100 text-yellow-700',
      nicht_bestanden: 'bg-red-100 text-red-700',
      ausser_betrieb: 'bg-gray-100 text-gray-600',
    };
    const labels: Record<string, string> = {
      bestanden: 'Bestanden', bedingt_bestanden: 'Bedingt', nicht_bestanden: 'Nicht bestanden', ausser_betrieb: 'Außer Betrieb',
    };
    return <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${colors[key] ?? 'bg-gray-100 text-gray-600'}`}>{labels[key] ?? key}</span>;
  };

  return (
    <div className="space-y-6">
      {/* KPI-Karten */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard
          title="Personalstärke"
          value={String(personal.length)}
          description="Aktive Soldaten"
          icon={<IconUsers size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Ausrüstungsbestand"
          value={String(ausruestungsbestand.length)}
          description={`${ausruestungskatalog.length} Typen`}
          icon={<IconPackage size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Aktive Ausgaben"
          value={String(aktiveAusgaben.length)}
          description="Nicht zurückgegeben"
          icon={<IconArrowRight size={18} className="text-muted-foreground" />}
        />
        <StatCard
          title="Wartungsbedarf"
          value={String(faelligeWartungen)}
          description={beschaedigtCount > 0 ? `${beschaedigtCount} beschädigt` : 'Fällig heute'}
          icon={faelligeWartungen > 0 || beschaedigtCount > 0
            ? <IconAlertTriangle size={18} className="text-destructive" />
            : <IconShieldCheck size={18} className="text-muted-foreground" />}
        />
      </div>

      {/* Tabs + Aktionsleiste */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 bg-muted rounded-xl p-1">
          {([
            { key: 'ausgaben', label: 'Ausgaben', count: ausgabeRueckgabe.length },
            { key: 'bestand', label: 'Bestand', count: ausruestungsbestand.length },
            { key: 'wartung', label: 'Wartung', count: wartungInspektion.length },
          ] as { key: ActiveTab; label: string; count: number }[]).map(tab => (
            <button
              key={tab.key}
              onClick={() => { setActiveTab(tab.key); setSearchQuery(''); }}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${activeTab === tab.key ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              {tab.label}
              <span className="text-xs bg-muted-foreground/20 rounded-full px-1.5 py-0.5">{tab.count}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2 flex-wrap">
          {activeTab === 'ausgaben' && (
            <Button size="sm" onClick={() => { setEditAusgabe(null); setAusgabeDialogOpen(true); }}>
              <IconArrowRight size={15} className="mr-1 shrink-0" />Ausgabe erfassen
            </Button>
          )}
          {activeTab === 'bestand' && (
            <Button size="sm" onClick={() => { setEditBestand(null); setBestandDialogOpen(true); }}>
              <IconPlus size={15} className="mr-1 shrink-0" />Bestand hinzufügen
            </Button>
          )}
          {activeTab === 'wartung' && (
            <Button size="sm" onClick={() => { setEditWartung(null); setWartungDialogOpen(true); }}>
              <IconTools size={15} className="mr-1 shrink-0" />Wartung erfassen
            </Button>
          )}
        </div>
      </div>

      {/* Suche */}
      <div className="relative">
        <IconSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground shrink-0" />
        <Input
          placeholder={activeTab === 'ausgaben' ? 'Soldat oder Ausrüstung suchen...' : activeTab === 'bestand' ? 'Seriennummer, Typ oder Standort suchen...' : 'Ausrüstung oder Wartungsart suchen...'}
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Ausgaben-Tab */}
      {activeTab === 'ausgaben' && (
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Soldat</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ausrüstung</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Ausgabedatum</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Rückgabe</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Zustand</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {filteredAusgaben.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                      <IconArrowLeft size={32} className="mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Keine Ausgaben vorhanden</p>
                    </td>
                  </tr>
                ) : filteredAusgaben.map(a => (
                  <tr key={a.record_id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-medium truncate block max-w-[140px]">{a.soldatName || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="truncate block max-w-[140px]">{a.ausruestungsgegenstandName || '—'}</span>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">{formatDate(a.fields.ausgabedatum)}</td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      {a.fields.rueckgabedatum
                        ? <span className="text-green-600 font-medium">{formatDate(a.fields.rueckgabedatum)}</span>
                        : <Badge variant="outline" className="text-orange-600 border-orange-200 bg-orange-50">Ausstehend</Badge>
                      }
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">{zustandBadge(a.fields.zustand_ausgabe?.key)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => { setEditAusgabe(a); setAusgabeDialogOpen(true); }}
                          className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                          title="Bearbeiten"
                        >
                          <IconPencil size={15} className="shrink-0" />
                        </button>
                        <button
                          onClick={() => setDeleteAusgabe(a)}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                          title="Löschen"
                        >
                          <IconTrash size={15} className="shrink-0" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Bestand-Tab */}
      {activeTab === 'bestand' && (
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Seriennummer</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ausrüstungstyp</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Zustand</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Standort</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">Anschaffung</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {filteredBestand.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">
                      <IconPackage size={32} className="mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Kein Bestand vorhanden</p>
                    </td>
                  </tr>
                ) : filteredBestand.map(b => (
                  <tr key={b.record_id} className="border-b last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-medium truncate block max-w-[120px]">{b.fields.seriennummer || '—'}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="truncate block max-w-[160px]">{b.ausruestungstypName || '—'}</span>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">{zustandBadge(b.fields.zustand?.key)}</td>
                    <td className="px-4 py-3 hidden md:table-cell text-muted-foreground truncate max-w-[120px]">{b.fields.standort || '—'}</td>
                    <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{formatDate(b.fields.anschaffungsdatum)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => { setEditBestand(b); setBestandDialogOpen(true); }}
                          className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                          title="Bearbeiten"
                        >
                          <IconPencil size={15} className="shrink-0" />
                        </button>
                        <button
                          onClick={() => setDeleteBestand(b)}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                          title="Löschen"
                        >
                          <IconTrash size={15} className="shrink-0" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Wartung-Tab */}
      {activeTab === 'wartung' && (
        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/50">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ausrüstung</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Wartungsart</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Datum</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden md:table-cell">Techniker</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden sm:table-cell">Ergebnis</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground hidden lg:table-cell">Nächste Wartung</th>
                  <th className="px-4 py-3 text-right font-medium text-muted-foreground">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {filteredWartung.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                      <IconTools size={32} className="mx-auto mb-2 opacity-30" />
                      <p className="text-sm">Keine Wartungseinträge vorhanden</p>
                    </td>
                  </tr>
                ) : filteredWartung.map(w => {
                  const faellig = w.fields.naechster_wartungstermin && w.fields.naechster_wartungstermin <= today;
                  return (
                    <tr key={w.record_id} className={`border-b last:border-0 hover:bg-muted/30 transition-colors ${faellig ? 'bg-red-50/30' : ''}`}>
                      <td className="px-4 py-3">
                        <span className="font-medium truncate block max-w-[140px]">{w.gegenstandName || '—'}</span>
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">{w.fields.wartungsart?.label || '—'}</td>
                      <td className="px-4 py-3">{formatDate(w.fields.wartungsdatum)}</td>
                      <td className="px-4 py-3 hidden md:table-cell text-muted-foreground truncate max-w-[120px]">
                        {[w.fields.techniker_vorname, w.fields.techniker_nachname].filter(Boolean).join(' ') || '—'}
                      </td>
                      <td className="px-4 py-3 hidden sm:table-cell">{ergebnisBadge(w.fields.ergebnis?.key)}</td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        {w.fields.naechster_wartungstermin ? (
                          <span className={faellig ? 'text-destructive font-medium' : 'text-muted-foreground'}>
                            {formatDate(w.fields.naechster_wartungstermin)}
                            {faellig && ' ⚠'}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => { setEditWartung(w); setWartungDialogOpen(true); }}
                            className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                            title="Bearbeiten"
                          >
                            <IconPencil size={15} className="shrink-0" />
                          </button>
                          <button
                            onClick={() => setDeleteWartung(w)}
                            className="p-1.5 rounded-lg hover:bg-destructive/10 transition-colors text-muted-foreground hover:text-destructive"
                            title="Löschen"
                          >
                            <IconTrash size={15} className="shrink-0" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dialoge */}
      <AusgabeRueckgabeDialog
        open={ausgabeDialogOpen}
        onClose={() => { setAusgabeDialogOpen(false); setEditAusgabe(null); }}
        onSubmit={async (fields) => {
          if (editAusgabe) {
            await LivingAppsService.updateAusgabeRueckgabeEntry(editAusgabe.record_id, fields);
          } else {
            await LivingAppsService.createAusgabeRueckgabeEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editAusgabe?.fields}
        personalList={personal}
        ausruestungsbestandList={ausruestungsbestand}
        enablePhotoScan={AI_PHOTO_SCAN['AusgabeRueckgabe']}
      />

      <WartungInspektionDialog
        open={wartungDialogOpen}
        onClose={() => { setWartungDialogOpen(false); setEditWartung(null); }}
        onSubmit={async (fields) => {
          if (editWartung) {
            await LivingAppsService.updateWartungInspektionEntry(editWartung.record_id, fields);
          } else {
            await LivingAppsService.createWartungInspektionEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editWartung?.fields}
        ausruestungsbestandList={ausruestungsbestand}
        enablePhotoScan={AI_PHOTO_SCAN['WartungInspektion']}
      />

      <AusruestungsbestandDialog
        open={bestandDialogOpen}
        onClose={() => { setBestandDialogOpen(false); setEditBestand(null); }}
        onSubmit={async (fields) => {
          if (editBestand) {
            await LivingAppsService.updateAusruestungsbestandEntry(editBestand.record_id, fields);
          } else {
            await LivingAppsService.createAusruestungsbestandEntry(fields);
          }
          fetchAll();
        }}
        defaultValues={editBestand?.fields}
        ausruestungskatalogList={ausruestungskatalog}
        enablePhotoScan={AI_PHOTO_SCAN['Ausruestungsbestand']}
      />

      <ConfirmDialog
        open={!!deleteAusgabe}
        title="Ausgabe löschen"
        description={`Soll die Ausgabe für "${deleteAusgabe?.soldatName || '—'}" wirklich gelöscht werden?`}
        onConfirm={async () => {
          if (deleteAusgabe) await LivingAppsService.deleteAusgabeRueckgabeEntry(deleteAusgabe.record_id);
          setDeleteAusgabe(null);
          fetchAll();
        }}
        onClose={() => setDeleteAusgabe(null)}
      />

      <ConfirmDialog
        open={!!deleteBestand}
        title="Bestandseintrag löschen"
        description={`Soll "${deleteBestand?.fields.seriennummer || deleteBestand?.ausruestungstypName || '—'}" wirklich gelöscht werden?`}
        onConfirm={async () => {
          if (deleteBestand) await LivingAppsService.deleteAusruestungsbestandEntry(deleteBestand.record_id);
          setDeleteBestand(null);
          fetchAll();
        }}
        onClose={() => setDeleteBestand(null)}
      />

      <ConfirmDialog
        open={!!deleteWartung}
        title="Wartungseintrag löschen"
        description={`Soll der Wartungseintrag für "${deleteWartung?.gegenstandName || '—'}" wirklich gelöscht werden?`}
        onConfirm={async () => {
          if (deleteWartung) await LivingAppsService.deleteWartungInspektionEntry(deleteWartung.record_id);
          setDeleteWartung(null);
          fetchAll();
        }}
        onClose={() => setDeleteWartung(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-2xl" />)}
      </div>
      <div className="flex items-center justify-between">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-9 w-36" />
      </div>
      <Skeleton className="h-9 w-full" />
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const [repairing, setRepairing] = useState(false);
  const [repairStatus, setRepairStatus] = useState('');
  const [repairDone, setRepairDone] = useState(false);
  const [repairFailed, setRepairFailed] = useState(false);

  const handleRepair = async () => {
    setRepairing(true);
    setRepairStatus('Reparatur wird gestartet...');
    setRepairFailed(false);

    const errorContext = JSON.stringify({
      type: 'data_loading',
      message: error.message,
      stack: (error.stack ?? '').split('\n').slice(0, 10).join('\n'),
      url: window.location.href,
    });

    try {
      const resp = await fetch(REPAIR_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ appgroup_id: APPGROUP_ID, error_context: errorContext }),
      });

      if (!resp.ok || !resp.body) {
        setRepairing(false);
        setRepairFailed(true);
        return;
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith('data: ')) continue;
          const content = line.slice(6);
          if (content.startsWith('[STATUS]')) {
            setRepairStatus(content.replace(/^\[STATUS]\s*/, ''));
          }
          if (content.startsWith('[DONE]')) {
            setRepairDone(true);
            setRepairing(false);
          }
          if (content.startsWith('[ERROR]') && !content.includes('Dashboard-Links')) {
            setRepairFailed(true);
          }
        }
      }
    } catch {
      setRepairing(false);
      setRepairFailed(true);
    }
  };

  if (repairDone) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center">
          <IconCheck size={22} className="text-green-500" />
        </div>
        <div className="text-center">
          <h3 className="font-semibold text-foreground mb-1">Dashboard repariert</h3>
          <p className="text-sm text-muted-foreground max-w-xs">Das Problem wurde behoben. Bitte laden Sie die Seite neu.</p>
        </div>
        <Button size="sm" onClick={() => window.location.reload()}>
          <IconRefresh size={14} className="mr-1" />Neu laden
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          {repairing ? repairStatus : error.message}
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={onRetry} disabled={repairing}>Erneut versuchen</Button>
        <Button size="sm" onClick={handleRepair} disabled={repairing}>
          {repairing
            ? <span className="inline-block w-3.5 h-3.5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin mr-1" />
            : <IconTool size={14} className="mr-1" />}
          {repairing ? 'Reparatur läuft...' : 'Dashboard reparieren'}
        </Button>
      </div>
      {repairFailed && <p className="text-sm text-destructive">Automatische Reparatur fehlgeschlagen. Bitte kontaktieren Sie den Support.</p>}
    </div>
  );
}
