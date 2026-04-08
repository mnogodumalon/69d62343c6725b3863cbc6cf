import type { AusgabeRueckgabe, Personal, Ausruestungsbestand } from '@/types/app';
import { extractRecordId } from '@/services/livingAppsService';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { IconPencil } from '@tabler/icons-react';
import { format, parseISO } from 'date-fns';
import { de } from 'date-fns/locale';

function formatDate(d?: string) {
  if (!d) return '—';
  try { return format(parseISO(d), 'dd.MM.yyyy', { locale: de }); } catch { return d; }
}

interface AusgabeRueckgabeViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: AusgabeRueckgabe | null;
  onEdit: (record: AusgabeRueckgabe) => void;
  personalList: Personal[];
  ausruestungsbestandList: Ausruestungsbestand[];
}

export function AusgabeRueckgabeViewDialog({ open, onClose, record, onEdit, personalList, ausruestungsbestandList }: AusgabeRueckgabeViewDialogProps) {
  function getPersonalDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return personalList.find(r => r.record_id === id)?.fields.personalnummer ?? '—';
  }

  function getAusruestungsbestandDisplayName(url?: unknown) {
    if (!url) return '—';
    const id = extractRecordId(url);
    return ausruestungsbestandList.find(r => r.record_id === id)?.fields.seriennummer ?? '—';
  }

  if (!record) return null;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Ausgabe & Rückgabe anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <IconPencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Soldat / Mitarbeiter</Label>
            <p className="text-sm">{getPersonalDisplayName(record.fields.soldat)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Ausrüstungsgegenstand</Label>
            <p className="text-sm">{getAusruestungsbestandDisplayName(record.fields.ausruestungsgegenstand)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Ausgabedatum</Label>
            <p className="text-sm">{formatDate(record.fields.ausgabedatum)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Zustand bei Ausgabe</Label>
            <Badge variant="secondary">{record.fields.zustand_ausgabe?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Rückgabedatum</Label>
            <p className="text-sm">{formatDate(record.fields.rueckgabedatum)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Zustand bei Rückgabe</Label>
            <Badge variant="secondary">{record.fields.zustand_rueckgabe?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Bemerkungen</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.bemerkungen_ausgabe ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}