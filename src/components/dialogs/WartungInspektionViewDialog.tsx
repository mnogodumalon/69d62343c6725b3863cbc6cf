import type { WartungInspektion, Ausruestungsbestand } from '@/types/app';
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

interface WartungInspektionViewDialogProps {
  open: boolean;
  onClose: () => void;
  record: WartungInspektion | null;
  onEdit: (record: WartungInspektion) => void;
  ausruestungsbestandList: Ausruestungsbestand[];
}

export function WartungInspektionViewDialog({ open, onClose, record, onEdit, ausruestungsbestandList }: WartungInspektionViewDialogProps) {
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
          <DialogTitle>Wartung & Inspektion anzeigen</DialogTitle>
        </DialogHeader>
        <div className="flex justify-end">
          <Button size="sm" onClick={() => { onClose(); onEdit(record); }}>
            <IconPencil className="h-3.5 w-3.5 mr-1.5" />
            Bearbeiten
          </Button>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Ausrüstungsgegenstand</Label>
            <p className="text-sm">{getAusruestungsbestandDisplayName(record.fields.gegenstand)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Wartungsdatum</Label>
            <p className="text-sm">{formatDate(record.fields.wartungsdatum)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Art der Wartung</Label>
            <Badge variant="secondary">{record.fields.wartungsart?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Techniker Vorname</Label>
            <p className="text-sm">{record.fields.techniker_vorname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Techniker Nachname</Label>
            <p className="text-sm">{record.fields.techniker_nachname ?? '—'}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Ergebnis der Wartung</Label>
            <Badge variant="secondary">{record.fields.ergebnis?.label ?? '—'}</Badge>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Nächster Wartungstermin</Label>
            <p className="text-sm">{formatDate(record.fields.naechster_wartungstermin)}</p>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Bemerkungen / Durchgeführte Arbeiten</Label>
            <p className="text-sm whitespace-pre-wrap">{record.fields.bemerkungen_wartung ?? '—'}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}