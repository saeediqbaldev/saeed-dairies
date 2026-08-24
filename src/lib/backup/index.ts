export interface BackupSnapshot {
  meta: {
    system: string;
    version: string;
    exportDate: string;
    exportedBy: string;
    totalRecords: number;
  };
  users: any[];
  data: {
    animals: any[];
    milkRecords: any[];
    healthRecords: any[];
    breedingRecords: any[];
    feedRations: any[];
    transactions: any[];
    employees: any[];
    inventory: any[];
    crops: any[];
    scores: any[];
    notifications: any[];
    activities: any[];
    [key: string]: any[]; // Extensible for future modules automatically
  };
  settings: {
    themeMode?: string;
    themePalette?: string;
    customHex?: string;
    language?: string;
  };
}

export function createFullFarmBackup(
  allData: Record<string, any[]>,
  users: any[],
  currentUser: any
): BackupSnapshot {
  let recordCount = users.length;
  Object.values(allData).forEach(arr => {
    if (Array.isArray(arr)) recordCount += arr.length;
  });

  const snapshot: BackupSnapshot = {
    meta: {
      system: 'Saeed Dairies Farm OS',
      version: '2.6.0',
      exportDate: new Date().toISOString(),
      exportedBy: currentUser?.fullName || 'Super Admin',
      totalRecords: recordCount,
    },
    users: users || [],
    data: {
      ...allData,
    },
    settings: {
      themeMode: typeof window !== 'undefined' ? localStorage.getItem('saeed_theme_mode') || 'light' : 'light',
      themePalette: typeof window !== 'undefined' ? localStorage.getItem('saeed_theme_palette') || 'saeed-emerald' : 'saeed-emerald',
      customHex: typeof window !== 'undefined' ? localStorage.getItem('saeed_custom_hex') || '#0B8D74' : '#0B8D74',
      language: typeof window !== 'undefined' ? localStorage.getItem('saeed_dairies_lang') || 'en' : 'en',
    },
  };

  return snapshot;
}

export function downloadBackupFile(snapshot: BackupSnapshot) {
  const jsonString = JSON.stringify(snapshot, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const dateStr = new Date().toISOString().slice(0, 10);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `saeed_dairies_backup_${dateStr}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function parseAndValidateBackup(fileContent: string): {
  valid: boolean;
  snapshot?: BackupSnapshot;
  error?: string;
} {
  try {
    const parsed = JSON.parse(fileContent);
    if (!parsed.meta || !parsed.data) {
      return { valid: false, error: 'Invalid backup file structure: missing meta or data payload.' };
    }
    return { valid: true, snapshot: parsed };
  } catch (e: any) {
    return { valid: false, error: `JSON Parse error: ${e.message}` };
  }
}
