// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export type LookupValue = { key: string; label: string };
export type GeoLocation = { lat: number; long: number; info?: string };

export interface Personal {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    personalnummer?: string;
    vorname?: string;
    nachname?: string;
    dienstgrad?: LookupValue;
    einheit?: string;
    telefon?: string;
    email?: string;
  };
}

export interface Ausruestungskatalog {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    bezeichnung?: string;
    kategorie?: LookupValue;
    hersteller?: string;
    masseinheit?: LookupValue;
    beschreibung?: string;
    bild?: string;
  };
}

export interface Ausruestungsbestand {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    seriennummer?: string;
    ausruestungstyp?: string; // applookup -> URL zu 'Ausruestungskatalog' Record
    zustand?: LookupValue;
    anschaffungsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    standort?: string;
    bemerkungen_bestand?: string;
  };
}

export interface AusgabeRueckgabe {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    soldat?: string; // applookup -> URL zu 'Personal' Record
    ausruestungsgegenstand?: string; // applookup -> URL zu 'Ausruestungsbestand' Record
    ausgabedatum?: string; // Format: YYYY-MM-DD oder ISO String
    zustand_ausgabe?: LookupValue;
    rueckgabedatum?: string; // Format: YYYY-MM-DD oder ISO String
    zustand_rueckgabe?: LookupValue;
    bemerkungen_ausgabe?: string;
  };
}

export interface WartungInspektion {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    gegenstand?: string; // applookup -> URL zu 'Ausruestungsbestand' Record
    wartungsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    wartungsart?: LookupValue;
    techniker_vorname?: string;
    techniker_nachname?: string;
    ergebnis?: LookupValue;
    naechster_wartungstermin?: string; // Format: YYYY-MM-DD oder ISO String
    bemerkungen_wartung?: string;
  };
}

export const APP_IDS = {
  PERSONAL: '69d623131fe81871652d3e49',
  AUSRUESTUNGSKATALOG: '69d6231a58e8b5cd4868d841',
  AUSRUESTUNGSBESTAND: '69d6231bf27e8b9ac0ed9d80',
  AUSGABE_RUECKGABE: '69d6231ce0787a1da18bf839',
  WARTUNG_INSPEKTION: '69d6231d1e91747d21c5c805',
} as const;


export const LOOKUP_OPTIONS: Record<string, Record<string, {key: string, label: string}[]>> = {
  'personal': {
    dienstgrad: [{ key: "gefreiter", label: "Gefreiter" }, { key: "obergefreiter", label: "Obergefreiter" }, { key: "hauptgefreiter", label: "Hauptgefreiter" }, { key: "stabsgefreiter", label: "Stabsgefreiter" }, { key: "unteroffizier", label: "Unteroffizier" }, { key: "stabsunteroffizier", label: "Stabsunteroffizier" }, { key: "feldwebel", label: "Feldwebel" }, { key: "oberfeldwebel", label: "Oberfeldwebel" }, { key: "hauptfeldwebel", label: "Hauptfeldwebel" }, { key: "stabsfeldwebel", label: "Stabsfeldwebel" }, { key: "oberstabsfeldwebel", label: "Oberstabsfeldwebel" }, { key: "leutnant", label: "Leutnant" }, { key: "oberleutnant", label: "Oberleutnant" }, { key: "hauptmann", label: "Hauptmann" }, { key: "major", label: "Major" }, { key: "oberstleutnant", label: "Oberstleutnant" }, { key: "oberst", label: "Oberst" }, { key: "general", label: "General" }],
  },
  'ausruestungskatalog': {
    kategorie: [{ key: "schutzausruestung", label: "Schutzausrüstung" }, { key: "waffen", label: "Waffen" }, { key: "munition", label: "Munition" }, { key: "kommunikation", label: "Kommunikation" }, { key: "fahrzeuge", label: "Fahrzeuge" }, { key: "bekleidung", label: "Bekleidung" }, { key: "medizinische_ausruestung", label: "Medizinische Ausrüstung" }, { key: "optik_navigation", label: "Optik & Navigation" }, { key: "werkzeug_geraet", label: "Werkzeug & Gerät" }, { key: "sonstiges", label: "Sonstiges" }],
    masseinheit: [{ key: "stueck", label: "Stück" }, { key: "paar", label: "Paar" }, { key: "set", label: "Set" }, { key: "kilogramm", label: "Kilogramm" }, { key: "liter", label: "Liter" }],
  },
  'ausruestungsbestand': {
    zustand: [{ key: "neu", label: "Neu" }, { key: "gut", label: "Gut" }, { key: "gebraucht", label: "Gebraucht" }, { key: "beschaedigt", label: "Beschädigt" }, { key: "ausser_betrieb", label: "Außer Betrieb" }],
  },
  'ausgabe_&_rueckgabe': {
    zustand_ausgabe: [{ key: "neu", label: "Neu" }, { key: "gut", label: "Gut" }, { key: "gebraucht", label: "Gebraucht" }, { key: "beschaedigt", label: "Beschädigt" }],
    zustand_rueckgabe: [{ key: "neu", label: "Neu" }, { key: "gut", label: "Gut" }, { key: "gebraucht", label: "Gebraucht" }, { key: "beschaedigt", label: "Beschädigt" }, { key: "verloren", label: "Verloren" }],
  },
  'wartung_&_inspektion': {
    wartungsart: [{ key: "reparatur", label: "Reparatur" }, { key: "reinigung", label: "Reinigung" }, { key: "kalibrierung", label: "Kalibrierung" }, { key: "austausch_teile", label: "Austausch von Teilen" }, { key: "routineinspektion", label: "Routineinspektion" }, { key: "hauptinspektion", label: "Hauptinspektion" }, { key: "sonstiges", label: "Sonstiges" }],
    ergebnis: [{ key: "bestanden", label: "Bestanden" }, { key: "bedingt_bestanden", label: "Bedingt bestanden" }, { key: "nicht_bestanden", label: "Nicht bestanden" }, { key: "ausser_betrieb", label: "Außer Betrieb gesetzt" }],
  },
};

export const FIELD_TYPES: Record<string, Record<string, string>> = {
  'personal': {
    'personalnummer': 'string/text',
    'vorname': 'string/text',
    'nachname': 'string/text',
    'dienstgrad': 'lookup/select',
    'einheit': 'string/text',
    'telefon': 'string/tel',
    'email': 'string/email',
  },
  'ausruestungskatalog': {
    'bezeichnung': 'string/text',
    'kategorie': 'lookup/select',
    'hersteller': 'string/text',
    'masseinheit': 'lookup/radio',
    'beschreibung': 'string/textarea',
    'bild': 'file',
  },
  'ausruestungsbestand': {
    'seriennummer': 'string/text',
    'ausruestungstyp': 'applookup/select',
    'zustand': 'lookup/radio',
    'anschaffungsdatum': 'date/date',
    'standort': 'string/text',
    'bemerkungen_bestand': 'string/textarea',
  },
  'ausgabe_&_rueckgabe': {
    'soldat': 'applookup/select',
    'ausruestungsgegenstand': 'applookup/select',
    'ausgabedatum': 'date/date',
    'zustand_ausgabe': 'lookup/radio',
    'rueckgabedatum': 'date/date',
    'zustand_rueckgabe': 'lookup/radio',
    'bemerkungen_ausgabe': 'string/textarea',
  },
  'wartung_&_inspektion': {
    'gegenstand': 'applookup/select',
    'wartungsdatum': 'date/date',
    'wartungsart': 'lookup/select',
    'techniker_vorname': 'string/text',
    'techniker_nachname': 'string/text',
    'ergebnis': 'lookup/radio',
    'naechster_wartungstermin': 'date/date',
    'bemerkungen_wartung': 'string/textarea',
  },
};

type StripLookup<T> = {
  [K in keyof T]: T[K] extends LookupValue | undefined ? string | LookupValue | undefined
    : T[K] extends LookupValue[] | undefined ? string[] | LookupValue[] | undefined
    : T[K];
};

// Helper Types for creating new records (lookup fields as plain strings for API)
export type CreatePersonal = StripLookup<Personal['fields']>;
export type CreateAusruestungskatalog = StripLookup<Ausruestungskatalog['fields']>;
export type CreateAusruestungsbestand = StripLookup<Ausruestungsbestand['fields']>;
export type CreateAusgabeRueckgabe = StripLookup<AusgabeRueckgabe['fields']>;
export type CreateWartungInspektion = StripLookup<WartungInspektion['fields']>;