'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Farm,
  Animal,
  MilkRecord,
  HealthRecord,
  BreedingRecord,
  FeedRation,
  FinancialTransaction,
  Employee,
  InventoryItem,
  CropField,
  AnimalScore,
  NotificationItem,
  ActivityLogItem,
  PendingUpdateApproval,
} from '../types';
import {
  INITIAL_ANIMALS,
  INITIAL_MILK_RECORDS,
  INITIAL_HEALTH_RECORDS,
  INITIAL_BREEDING_RECORDS,
  INITIAL_FEED_RATIONS,
  INITIAL_TRANSACTIONS,
  INITIAL_EMPLOYEES,
  INITIAL_INVENTORY,
  INITIAL_CROPS,
  INITIAL_ANIMAL_SCORES,
  INITIAL_NOTIFICATIONS,
  INITIAL_ACTIVITY_LOGS,
} from './mockData';

export const INITIAL_FARMS: Farm[] = [
  {
    id: 'farm-1',
    name: 'Saeed Dairies - Main Herd (Kasur)',
    code: 'SD-KSR',
    location: 'Kasur-Raiwind Road, Punjab',
    totalAcres: 50.0,
    managerName: 'Saeed Iqbal',
    contactPhone: '+92 300 1234567',
    isPrimary: true,
  },
  {
    id: 'farm-2',
    name: 'Saeed Dairies - Okara Breeding Facility',
    code: 'SD-OKR',
    location: 'Okara Bypass, Punjab',
    totalAcres: 35.0,
    managerName: 'Dr. Tariq Mehmood',
    contactPhone: '+92 301 7654321',
  },
  {
    id: 'farm-3',
    name: 'Saeed Dairies - Sahiwal Fodder & Silage Unit',
    code: 'SD-SHW',
    location: 'Harappa Road, Sahiwal',
    totalAcres: 60.0,
    managerName: 'Zeeshan Ali',
    contactPhone: '+92 302 9876543',
  },
];

interface DataContextType {
  farms: Farm[];
  activeFarmId: string;
  setActiveFarmId: (id: string) => void;
  addFarm: (farm: Omit<Farm, 'id'>) => void;
  updateFarm: (id: string, farm: Partial<Farm>) => void;
  deleteFarm: (id: string) => void;

  animals: Animal[];
  milkRecords: MilkRecord[];
  healthRecords: HealthRecord[];
  breedingRecords: BreedingRecord[];
  feedRations: FeedRation[];
  transactions: FinancialTransaction[];
  employees: Employee[];
  inventory: InventoryItem[];
  crops: CropField[];
  scores: AnimalScore[];
  notifications: NotificationItem[];
  activities: ActivityLogItem[];
  pendingApprovals: PendingUpdateApproval[];

  // Mutations
  addAnimal: (animal: Omit<Animal, 'id' | 'createdAt'>) => void;
  updateAnimal: (id: string, animal: Partial<Animal>) => void;
  deleteAnimal: (id: string) => void;
  sellAnimal: (animalId: string, saleData: { saleDate: string; salePrice: number; buyerName: string; notes?: string }) => void;
  recordAnimalDeath: (animalId: string, deathData: { deathDate: string; causeOfDeath: string; mortalityLossAmount?: number; notes?: string }) => void;

  addMilkRecord: (record: Omit<MilkRecord, 'id' | 'createdAt'>) => void;
  updateMilkRecord: (id: string, record: Partial<MilkRecord>) => void;
  deleteMilkRecord: (id: string) => void;

  addHealthRecord: (record: Omit<HealthRecord, 'id' | 'createdAt'>) => void;
  updateHealthRecord: (id: string, record: Partial<HealthRecord>) => void;
  deleteHealthRecord: (id: string) => void;

  addBreedingRecord: (record: Omit<BreedingRecord, 'id' | 'createdAt'>) => void;
  updateBreedingRecord: (id: string, record: Partial<BreedingRecord>) => void;
  deleteBreedingRecord: (id: string) => void;

  addFeedRation: (ration: Omit<FeedRation, 'id' | 'createdAt'>) => void;
  updateFeedRation: (id: string, ration: Partial<FeedRation>) => void;
  deleteFeedRation: (id: string) => void;

  addTransaction: (tx: Omit<FinancialTransaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (id: string, tx: Partial<FinancialTransaction>) => void;
  deleteTransaction: (id: string) => void;

  addEmployee: (emp: Omit<Employee, 'id' | 'createdAt'>) => void;
  updateEmployee: (id: string, emp: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;

  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'createdAt'>) => void;
  updateInventoryItem: (id: string, item: Partial<InventoryItem>) => void;
  deleteInventoryItem: (id: string) => void;

  addCropField: (field: Omit<CropField, 'id' | 'createdAt'>) => void;
  updateCropField: (id: string, field: Partial<CropField>) => void;
  deleteCropField: (id: string) => void;

  addAnimalScore: (score: Omit<AnimalScore, 'id' | 'createdAt'>) => void;
  updateAnimalScore: (id: string, score: Partial<AnimalScore>) => void;
  deleteAnimalScore: (id: string) => void;

  // Update Approvals Workflow
  requestUpdateApproval: (req: Omit<PendingUpdateApproval, 'id' | 'requestedAt' | 'status'>) => void;
  approveUpdateRequest: (requestId: string, reviewedBy: string) => void;
  rejectUpdateRequest: (requestId: string, reviewedBy: string, reason?: string) => void;

  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  logActivity: (action: ActivityLogItem['action'], module: string, description: string, userContext?: { id?: string; name?: string; role?: string }) => void;
  
  // Universal 100% Farm Backup & Restore
  restoreFullFarmData: (backupPayload: any) => void;
  getAllFarmDataSnapshot: () => Record<string, any[]>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [farms, setFarms] = useState<Farm[]>(INITIAL_FARMS);
  const [activeFarmId, setActiveFarmId] = useState<string>('all');

  const [animals, setAnimals] = useState<Animal[]>(INITIAL_ANIMALS);
  const [milkRecords, setMilkRecords] = useState<MilkRecord[]>(INITIAL_MILK_RECORDS);
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>(INITIAL_HEALTH_RECORDS);
  const [breedingRecords, setBreedingRecords] = useState<BreedingRecord[]>(INITIAL_BREEDING_RECORDS);
  const [feedRations, setFeedRations] = useState<FeedRation[]>(INITIAL_FEED_RATIONS);
  const [transactions, setTransactions] = useState<FinancialTransaction[]>(INITIAL_TRANSACTIONS);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [crops, setCrops] = useState<CropField[]>(INITIAL_CROPS);
  const [scores, setScores] = useState<AnimalScore[]>(INITIAL_ANIMAL_SCORES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [activities, setActivities] = useState<ActivityLogItem[]>(INITIAL_ACTIVITY_LOGS);
  const [pendingApprovals, setPendingApprovals] = useState<PendingUpdateApproval[]>([]);

  // Load from localStorage if present
  useEffect(() => {
    try {
      const load = (key: string, setter: (val: any) => void) => {
        const item = localStorage.getItem(`saeed_data_${key}`);
        if (item) setter(JSON.parse(item));
      };
      load('farms', setFarms);
      load('animals', setAnimals);
      load('milk', setMilkRecords);
      load('health', setHealthRecords);
      load('breeding', setBreedingRecords);
      load('feed', setFeedRations);
      load('finance', setTransactions);
      load('employees', setEmployees);
      load('inventory', setInventory);
      load('crops', setCrops);
      load('scores', setScores);
      load('notifications', setNotifications);
      load('activities', setActivities);
      load('approvals', setPendingApprovals);
    } catch (e) {
      console.error('Error loading saved farm data', e);
    }
  }, []);

  const saveToStorage = (key: string, data: any) => {
    try {
      localStorage.setItem(`saeed_data_${key}`, JSON.stringify(data));
    } catch (e) {
      console.error(`Error saving ${key} to localStorage`, e);
    }
  };

  const addFarm = (farmData: Omit<Farm, 'id'>) => {
    const newFarm: Farm = {
      ...farmData,
      id: `farm-${Date.now()}`,
    };
    setFarms(prev => {
      const updated = [...prev, newFarm];
      saveToStorage('farms', updated);
      return updated;
    });
    logActivity('CREATE', 'Multi-Farm', `Added new farm facility: ${newFarm.name}`);
  };

  const updateFarm = (id: string, farmData: Partial<Farm>) => {
    setFarms(prev => {
      const updated = prev.map(f => (f.id === id ? { ...f, ...farmData } : f));
      saveToStorage('farms', updated);
      return updated;
    });
    logActivity('UPDATE', 'Multi-Farm', `Updated farm facility #${id}`);
  };

  const deleteFarm = (id: string) => {
    setFarms(prev => {
      const updated = prev.filter(f => f.id !== id);
      saveToStorage('farms', updated);
      return updated;
    });
    if (activeFarmId === id) {
      setActiveFarmId('all');
    }
    logActivity('DELETE', 'Multi-Farm', `Deleted farm facility #${id}`);
  };

  const logActivity = (
    action: ActivityLogItem['action'],
    module: string,
    description: string,
    userContext?: { id?: string; name?: string; role?: string }
  ) => {
    const newLog: ActivityLogItem = {
      id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      action,
      module,
      entityType: module,
      description,
      userId: userContext?.id,
      userName: userContext?.name || 'Saeeddev',
      userRole: userContext?.role || 'Super Admin',
      timestamp: new Date().toISOString(),
      farmId: activeFarmId !== 'all' ? activeFarmId : undefined,
    };
    setActivities(prev => {
      const updated = [newLog, ...prev];
      saveToStorage('activities', updated);
      return updated;
    });
  };

  // --- Animal Mutators ---
  const addAnimal = (animalData: Omit<Animal, 'id' | 'createdAt'>) => {
    const newAnimal: Animal = {
      ...animalData,
      id: `sd-${Date.now().toString().slice(-4)}`,
      farmId: animalData.farmId || (activeFarmId !== 'all' ? activeFarmId : 'farm-1'),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setAnimals(prev => {
      const updated = [newAnimal, ...prev];
      saveToStorage('animals', updated);
      return updated;
    });
    logActivity('CREATE', 'Herd', `Registered animal ${newAnimal.tagNumber} (${newAnimal.breed})`);
  };

  const updateAnimal = (id: string, animalData: Partial<Animal>) => {
    setAnimals(prev => {
      const updated = prev.map(a => (a.id === id ? { ...a, ...animalData } : a));
      saveToStorage('animals', updated);
      return updated;
    });
    logActivity('UPDATE', 'Herd', `Updated animal profile ID: ${id}`);
  };

  const deleteAnimal = (id: string) => {
    const target = animals.find(a => a.id === id);
    setAnimals(prev => {
      const updated = prev.filter(a => a.id !== id);
      saveToStorage('animals', updated);
      return updated;
    });
    logActivity('DELETE', 'Herd', `Removed animal ${target?.tagNumber || id} from herd`);
  };

  const sellAnimal = (
    animalId: string,
    saleData: { saleDate: string; salePrice: number; buyerName: string; notes?: string }
  ) => {
    const target = animals.find(a => a.id === animalId);
    if (!target) return;

    // 1. Update animal record with status Sold
    setAnimals(prev => {
      const updated = prev.map(a =>
        a.id === animalId
          ? {
              ...a,
              status: 'Sold' as AnimalStatus,
              saleDate: saleData.saleDate,
              salePrice: Number(saleData.salePrice),
              buyerName: saleData.buyerName,
            }
          : a
      );
      saveToStorage('animals', updated);
      return updated;
    });

    // 2. Direct Financial Impact: Automatic Income Transaction
    const newTx: FinancialTransaction = {
      id: `txn-sale-${Date.now()}`,
      farmId: target.farmId || (activeFarmId !== 'all' ? activeFarmId : 'farm-1'),
      type: 'Income',
      category: 'Livestock Sales',
      amount: Number(saleData.salePrice),
      date: saleData.saleDate,
      description: `Livestock Sale: ${target.tagNumber} (${target.name || target.breed}) sold to ${saleData.buyerName}${saleData.notes ? ` - ${saleData.notes}` : ''}`,
      paymentMethod: 'Bank Transfer',
      reference: `SALE-${target.tagNumber}`,
      createdAt: new Date().toISOString(),
    };

    setTransactions(prev => {
      const updated = [newTx, ...prev];
      saveToStorage('finance', updated);
      return updated;
    });

    // 3. Log Activity
    logActivity(
      'CREATE',
      'Herd',
      `Sold animal ${target.tagNumber} to ${saleData.buyerName} for PKR ${Number(saleData.salePrice).toLocaleString()} (Automated Income logged in Finance)`
    );
  };

  const recordAnimalDeath = (
    animalId: string,
    deathData: { deathDate: string; causeOfDeath: string; mortalityLossAmount?: number; notes?: string }
  ) => {
    const target = animals.find(a => a.id === animalId);
    if (!target) return;

    const lossAmount = deathData.mortalityLossAmount || target.purchasePrice || 250000;

    // 1. Update animal record with status Deceased
    setAnimals(prev => {
      const updated = prev.map(a =>
        a.id === animalId
          ? {
              ...a,
              status: 'Deceased' as AnimalStatus,
              deathDate: deathData.deathDate,
              causeOfDeath: deathData.causeOfDeath,
              mortalityLossAmount: Number(lossAmount),
            }
          : a
      );
      saveToStorage('animals', updated);
      return updated;
    });

    // 2. Direct Financial Impact: Automatic Expense / Loss Write-off Transaction
    const newTx: FinancialTransaction = {
      id: `txn-loss-${Date.now()}`,
      farmId: target.farmId || (activeFarmId !== 'all' ? activeFarmId : 'farm-1'),
      type: 'Expense',
      category: 'Livestock Mortality Loss',
      amount: Number(lossAmount),
      date: deathData.deathDate,
      description: `Asset Write-Off: Mortality of ${target.tagNumber} (${target.name || target.breed}) due to ${deathData.causeOfDeath}${deathData.notes ? ` - ${deathData.notes}` : ''}`,
      paymentMethod: 'Cash',
      reference: `LOSS-${target.tagNumber}`,
      createdAt: new Date().toISOString(),
    };

    setTransactions(prev => {
      const updated = [newTx, ...prev];
      saveToStorage('finance', updated);
      return updated;
    });

    // 3. Log Activity
    logActivity(
      'CREATE',
      'Herd',
      `Recorded mortality for ${target.tagNumber} (Cause: ${deathData.causeOfDeath}). Asset write-off PKR ${Number(lossAmount).toLocaleString()} logged in Finance.`
    );
  };

  // --- Milk Mutators ---
  const addMilkRecord = (rec: Omit<MilkRecord, 'id' | 'createdAt'>) => {
    const newRec: MilkRecord = {
      ...rec,
      id: `milk-${Date.now()}`,
      farmId: rec.farmId || (activeFarmId !== 'all' ? activeFarmId : 'farm-1'),
      createdAt: new Date().toISOString(),
    };
    setMilkRecords(prev => {
      const updated = [newRec, ...prev];
      saveToStorage('milk', updated);
      return updated;
    });
    updateAnimal(rec.animalId, { dailyAvgMilk: rec.yieldLiters });
    logActivity('MILK_LOG', 'Milk', `Logged ${rec.shift} milk ${rec.yieldLiters}L for ${rec.animalTag}`);
  };

  const updateMilkRecord = (id: string, recordData: Partial<MilkRecord>) => {
    setMilkRecords(prev => {
      const updated = prev.map(m => (m.id === id ? { ...m, ...recordData } : m));
      saveToStorage('milk', updated);
      return updated;
    });
    logActivity('UPDATE', 'Milk', `Updated milk record ${id}`);
  };

  const deleteMilkRecord = (id: string) => {
    setMilkRecords(prev => {
      const updated = prev.filter(m => m.id !== id);
      saveToStorage('milk', updated);
      return updated;
    });
    logActivity('DELETE', 'Milk', `Deleted milk yield record`);
  };

  // --- Health Mutators ---
  const addHealthRecord = (rec: Omit<HealthRecord, 'id' | 'createdAt'>) => {
    const newRec: HealthRecord = {
      ...rec,
      id: `hlth-${Date.now()}`,
      farmId: rec.farmId || (activeFarmId !== 'all' ? activeFarmId : 'farm-1'),
      createdAt: new Date().toISOString(),
    };
    setHealthRecords(prev => {
      const updated = [newRec, ...prev];
      saveToStorage('health', updated);
      return updated;
    });
    logActivity('CREATE', 'Health', `Logged ${rec.type} (${rec.disease}) for ${rec.animalTag}`);

    if (rec.withdrawalDays > 0) {
      const notif: NotificationItem = {
        id: `notif-${Date.now()}`,
        title: `Active Withdrawal: ${rec.animalTag}`,
        titleUrdu: `دودھ سپلائی پر پابندی: ${rec.animalTag}`,
        titlePashto: `د شیدو بندیز خبرداری: ${rec.animalTag}`,
        message: `Drug withdrawal active for ${rec.withdrawalDays} days due to ${rec.disease}.`,
        type: 'MilkQuality',
        severity: 'danger',
        isRead: false,
        dueDate: rec.withdrawalEndDate,
        module: 'Health',
        createdAt: new Date().toISOString(),
      };
      setNotifications(prev => [notif, ...prev]);
    }
  };

  const updateHealthRecord = (id: string, data: Partial<HealthRecord>) => {
    setHealthRecords(prev => {
      const updated = prev.map(h => (h.id === id ? { ...h, ...data } : h));
      saveToStorage('health', updated);
      return updated;
    });
    logActivity('UPDATE', 'Health', `Updated health treatment for record ${id}`);
  };

  const deleteHealthRecord = (id: string) => {
    setHealthRecords(prev => {
      const updated = prev.filter(h => h.id !== id);
      saveToStorage('health', updated);
      return updated;
    });
  };

  // --- Breeding Mutators ---
  const addBreedingRecord = (rec: Omit<BreedingRecord, 'id' | 'createdAt'>) => {
    const newRec: BreedingRecord = {
      ...rec,
      id: `brd-${Date.now()}`,
      farmId: rec.farmId || (activeFarmId !== 'all' ? activeFarmId : 'farm-1'),
      createdAt: new Date().toISOString(),
    };
    setBreedingRecords(prev => {
      const updated = [newRec, ...prev];
      saveToStorage('breeding', updated);
      return updated;
    });
    logActivity('CREATE', 'Breeding', `Logged ${rec.eventType} event for ${rec.animalTag}`);
  };

  const updateBreedingRecord = (id: string, data: Partial<BreedingRecord>) => {
    setBreedingRecords(prev => {
      const updated = prev.map(b => (b.id === id ? { ...b, ...data } : b));
      saveToStorage('breeding', updated);
      return updated;
    });
    logActivity('UPDATE', 'Breeding', `Updated breeding log ${id}`);
  };

  const deleteBreedingRecord = (id: string) => {
    setBreedingRecords(prev => {
      const updated = prev.filter(b => b.id !== id);
      saveToStorage('breeding', updated);
      return updated;
    });
  };

  // --- Feed Mutators ---
  const addFeedRation = (ration: Omit<FeedRation, 'id' | 'createdAt'>) => {
    const newRation: FeedRation = {
      ...ration,
      id: `rat-${Date.now()}`,
      farmId: ration.farmId || (activeFarmId !== 'all' ? activeFarmId : 'farm-1'),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setFeedRations(prev => {
      const updated = [newRation, ...prev];
      saveToStorage('feed', updated);
      return updated;
    });
    logActivity('CREATE', 'Feed', `Created ration formulation: ${newRation.name}`);
  };

  const updateFeedRation = (id: string, data: Partial<FeedRation>) => {
    setFeedRations(prev => {
      const updated = prev.map(r => (r.id === id ? { ...r, ...data } : r));
      saveToStorage('feed', updated);
      return updated;
    });
    logActivity('UPDATE', 'Feed', `Updated feed formulation ${id}`);
  };

  const deleteFeedRation = (id: string) => {
    setFeedRations(prev => {
      const updated = prev.filter(r => r.id !== id);
      saveToStorage('feed', updated);
      return updated;
    });
  };

  // --- Finance Mutators ---
  const addTransaction = (tx: Omit<FinancialTransaction, 'id' | 'createdAt'>) => {
    const newTx: FinancialTransaction = {
      ...tx,
      id: `txn-${Date.now()}`,
      farmId: tx.farmId || (activeFarmId !== 'all' ? activeFarmId : 'farm-1'),
      createdAt: new Date().toISOString(),
    };
    setTransactions(prev => {
      const updated = [newTx, ...prev];
      saveToStorage('finance', updated);
      return updated;
    });
    logActivity('CREATE', 'Finance', `Logged ${tx.type} PKR ${tx.amount.toLocaleString()} (${tx.category})`);
  };

  const updateTransaction = (id: string, data: Partial<FinancialTransaction>) => {
    setTransactions(prev => {
      const updated = prev.map(t => (t.id === id ? { ...t, ...data } : t));
      saveToStorage('finance', updated);
      return updated;
    });
    logActivity('UPDATE', 'Finance', `Updated transaction ${id}`);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => {
      const updated = prev.filter(t => t.id !== id);
      saveToStorage('finance', updated);
      return updated;
    });
  };

  // --- Employee Mutators ---
  const addEmployee = (emp: Omit<Employee, 'id' | 'createdAt'>) => {
    const newEmp: Employee = {
      ...emp,
      id: `emp-${Date.now()}`,
      farmId: emp.farmId || (activeFarmId !== 'all' ? activeFarmId : 'farm-1'),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setEmployees(prev => {
      const updated = [newEmp, ...prev];
      saveToStorage('employees', updated);
      return updated;
    });
    logActivity('CREATE', 'Employees', `Added employee ${newEmp.name} (${newEmp.role})`);
  };

  const updateEmployee = (id: string, data: Partial<Employee>) => {
    setEmployees(prev => {
      const updated = prev.map(e => (e.id === id ? { ...e, ...data } : e));
      saveToStorage('employees', updated);
      return updated;
    });
    logActivity('UPDATE', 'Employees', `Updated employee profile ${id}`);
  };

  const deleteEmployee = (id: string) => {
    setEmployees(prev => {
      const updated = prev.filter(e => e.id !== id);
      saveToStorage('employees', updated);
      return updated;
    });
  };

  // --- Inventory Mutators ---
  const addInventoryItem = (item: Omit<InventoryItem, 'id' | 'createdAt'>) => {
    const newItem: InventoryItem = {
      ...item,
      id: `inv-${Date.now()}`,
      farmId: item.farmId || (activeFarmId !== 'all' ? activeFarmId : 'farm-1'),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setInventory(prev => {
      const updated = [newItem, ...prev];
      saveToStorage('inventory', updated);
      return updated;
    });
    logActivity('CREATE', 'Inventory', `Added stock ${newItem.name}`);
  };

  const updateInventoryItem = (id: string, data: Partial<InventoryItem>) => {
    setInventory(prev => {
      const updated = prev.map(i => (i.id === id ? { ...i, ...data } : i));
      saveToStorage('inventory', updated);
      return updated;
    });
    logActivity('UPDATE', 'Inventory', `Updated stock item ${id}`);
  };

  const deleteInventoryItem = (id: string) => {
    setInventory(prev => {
      const updated = prev.filter(i => i.id !== id);
      saveToStorage('inventory', updated);
      return updated;
    });
  };

  // --- Crops Mutators ---
  const addCropField = (field: Omit<CropField, 'id' | 'createdAt'>) => {
    const newField: CropField = {
      ...field,
      id: `crp-${Date.now()}`,
      farmId: field.farmId || (activeFarmId !== 'all' ? activeFarmId : 'farm-1'),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setCrops(prev => {
      const updated = [newField, ...prev];
      saveToStorage('crops', updated);
      return updated;
    });
    logActivity('CREATE', 'Crops', `Added plot: ${newField.fieldName}`);
  };

  const updateCropField = (id: string, data: Partial<CropField>) => {
    setCrops(prev => {
      const updated = prev.map(c => (c.id === id ? { ...c, ...data } : c));
      saveToStorage('crops', updated);
      return updated;
    });
    logActivity('UPDATE', 'Crops', `Updated plot ${id}`);
  };

  const deleteCropField = (id: string) => {
    setCrops(prev => {
      const updated = prev.filter(c => c.id !== id);
      saveToStorage('crops', updated);
      return updated;
    });
  };

  // --- Animal Scores Mutators ---
  const addAnimalScore = (score: Omit<AnimalScore, 'id' | 'createdAt'>) => {
    const newScore: AnimalScore = {
      ...score,
      id: `scr-${Date.now()}`,
      farmId: score.farmId || (activeFarmId !== 'all' ? activeFarmId : 'farm-1'),
      createdAt: new Date().toISOString(),
    };
    setScores(prev => {
      const updated = [newScore, ...prev];
      saveToStorage('scores', updated);
      return updated;
    });
    updateAnimal(score.animalId, { bcsScore: score.bcsScore });
    logActivity('UPDATE', 'Scoring', `Logged BCS ${score.bcsScore} for ${score.animalTag}`);
  };

  const updateAnimalScore = (id: string, data: Partial<AnimalScore>) => {
    setScores(prev => {
      const updated = prev.map(s => (s.id === id ? { ...s, ...data } : s));
      saveToStorage('scores', updated);
      return updated;
    });
    logActivity('UPDATE', 'Scoring', `Updated scoring record ${id}`);
  };

  const deleteAnimalScore = (id: string) => {
    setScores(prev => {
      const updated = prev.filter(s => s.id !== id);
      saveToStorage('scores', updated);
      return updated;
    });
  };

  // --- Update Approvals Workflow ---
  const requestUpdateApproval = (req: Omit<PendingUpdateApproval, 'id' | 'requestedAt' | 'status'>) => {
    const newReq: PendingUpdateApproval = {
      ...req,
      id: `appr-${Date.now()}`,
      requestedAt: new Date().toISOString(),
      status: 'PENDING',
    };
    setPendingApprovals(prev => {
      const updated = [newReq, ...prev];
      saveToStorage('approvals', updated);
      return updated;
    });

    const notif: NotificationItem = {
      id: `notif-appr-${Date.now()}`,
      title: `Update Approval: ${req.entityTitle}`,
      titleUrdu: `تبدیلی کی منظوری کی درخواست: ${req.entityTitle}`,
      titlePashto: `د بدلون تصویب غوښتنه: ${req.entityTitle}`,
      message: `${req.requestedByUserName} (${req.requestedByUserRole}) submitted an edit request on ${req.entityType}.`,
      type: 'System',
      severity: 'warning',
      isRead: false,
      module: 'System',
      createdAt: new Date().toISOString(),
    };
    setNotifications(prev => [notif, ...prev]);
  };

  const approveUpdateRequest = (requestId: string, reviewedBy: string) => {
    const req = pendingApprovals.find(p => p.id === requestId);
    if (!req) return;

    // Apply proposed updates to target entity
    switch (req.entityType.toLowerCase()) {
      case 'animal':
      case 'herd':
        updateAnimal(req.entityId, req.proposedChanges);
        break;
      case 'milk':
        updateMilkRecord(req.entityId, req.proposedChanges);
        break;
      case 'health':
        updateHealthRecord(req.entityId, req.proposedChanges);
        break;
      case 'breeding':
        updateBreedingRecord(req.entityId, req.proposedChanges);
        break;
      case 'feed':
        updateFeedRation(req.entityId, req.proposedChanges);
        break;
      case 'finance':
        updateTransaction(req.entityId, req.proposedChanges);
        break;
      case 'employee':
        updateEmployee(req.entityId, req.proposedChanges);
        break;
      case 'inventory':
        updateInventoryItem(req.entityId, req.proposedChanges);
        break;
      case 'crop':
        updateCropField(req.entityId, req.proposedChanges);
        break;
      case 'score':
        updateAnimalScore(req.entityId, req.proposedChanges);
        break;
    }

    setPendingApprovals(prev => {
      const updated = prev.map(p =>
        p.id === requestId
          ? { ...p, status: 'APPROVED' as const, reviewedBy, reviewedAt: new Date().toISOString() }
          : p
      );
      saveToStorage('approvals', updated);
      return updated;
    });

    logActivity('UPDATE', 'Approvals', `Approved update on ${req.entityTitle} by ${reviewedBy}`);
  };

  const rejectUpdateRequest = (requestId: string, reviewedBy: string, reason?: string) => {
    setPendingApprovals(prev => {
      const updated = prev.map(p =>
        p.id === requestId
          ? {
              ...p,
              status: 'REJECTED' as const,
              reviewedBy,
              reviewedAt: new Date().toISOString(),
              rejectionReason: reason || 'Changes declined by farm leadership.',
            }
          : p
      );
      saveToStorage('approvals', updated);
      return updated;
    });

    logActivity('UPDATE', 'Approvals', `Rejected update request #${requestId} by ${reviewedBy}`);
  };

  // --- Notifications ---
  const markNotificationAsRead = (id: string) => {
    setNotifications(prev => {
      const updated = prev.map(n => (n.id === id ? { ...n, isRead: true } : n));
      saveToStorage('notifications', updated);
      return updated;
    });
  };

  const markAllNotificationsAsRead = () => {
    setNotifications(prev => {
      const updated = prev.map(n => ({ ...n, isRead: true }));
      saveToStorage('notifications', updated);
      return updated;
    });
  };

  // --- Universal 100% Backup & Restore ---
  const getAllFarmDataSnapshot = () => {
    return {
      farms,
      animals,
      milkRecords,
      healthRecords,
      breedingRecords,
      feedRations,
      transactions,
      employees,
      inventory,
      crops,
      scores,
      notifications,
      activities,
      pendingApprovals,
    };
  };

  const restoreFullFarmData = (payload: any) => {
    if (!payload || typeof payload !== 'object') return;

    if (Array.isArray(payload.farms)) {
      setFarms(payload.farms);
      saveToStorage('farms', payload.farms);
    }
    if (Array.isArray(payload.animals)) {
      setAnimals(payload.animals);
      saveToStorage('animals', payload.animals);
    }
    if (Array.isArray(payload.milkRecords)) {
      setMilkRecords(payload.milkRecords);
      saveToStorage('milk', payload.milkRecords);
    }
    if (Array.isArray(payload.healthRecords)) {
      setHealthRecords(payload.healthRecords);
      saveToStorage('health', payload.healthRecords);
    }
    if (Array.isArray(payload.breedingRecords)) {
      setBreedingRecords(payload.breedingRecords);
      saveToStorage('breeding', payload.breedingRecords);
    }
    if (Array.isArray(payload.feedRations)) {
      setFeedRations(payload.feedRations);
      saveToStorage('feed', payload.feedRations);
    }
    if (Array.isArray(payload.transactions)) {
      setTransactions(payload.transactions);
      saveToStorage('finance', payload.transactions);
    }
    if (Array.isArray(payload.employees)) {
      setEmployees(payload.employees);
      saveToStorage('employees', payload.employees);
    }
    if (Array.isArray(payload.inventory)) {
      setInventory(payload.inventory);
      saveToStorage('inventory', payload.inventory);
    }
    if (Array.isArray(payload.crops)) {
      setCrops(payload.crops);
      saveToStorage('crops', payload.crops);
    }
    if (Array.isArray(payload.scores)) {
      setScores(payload.scores);
      saveToStorage('scores', payload.scores);
    }
    if (Array.isArray(payload.notifications)) {
      setNotifications(payload.notifications);
      saveToStorage('notifications', payload.notifications);
    }
    if (Array.isArray(payload.activities)) {
      setActivities(payload.activities);
      saveToStorage('activities', payload.activities);
    }

    logActivity('UPDATE', 'System', 'Restored 100% farm database backup');
  };

  return (
    <DataContext.Provider
      value={{
        farms,
        activeFarmId,
        setActiveFarmId,
        addFarm,
        updateFarm,
        deleteFarm,

        animals,
        milkRecords,
        healthRecords,
        breedingRecords,
        feedRations,
        transactions,
        employees,
        inventory,
        crops,
        scores,
        notifications,
        activities,
        pendingApprovals,

        addAnimal,
        updateAnimal,
        deleteAnimal,
        sellAnimal,
        recordAnimalDeath,

        addMilkRecord,
        updateMilkRecord,
        deleteMilkRecord,

        addHealthRecord,
        updateHealthRecord,
        deleteHealthRecord,

        addBreedingRecord,
        updateBreedingRecord,
        deleteBreedingRecord,

        addFeedRation,
        updateFeedRation,
        deleteFeedRation,

        addTransaction,
        updateTransaction,
        deleteTransaction,

        addEmployee,
        updateEmployee,
        deleteEmployee,

        addInventoryItem,
        updateInventoryItem,
        deleteInventoryItem,

        addCropField,
        updateCropField,
        deleteCropField,

        addAnimalScore,
        updateAnimalScore,
        deleteAnimalScore,

        requestUpdateApproval,
        approveUpdateRequest,
        rejectUpdateRequest,

        markNotificationAsRead,
        markAllNotificationsAsRead,
        logActivity,

        restoreFullFarmData,
        getAllFarmDataSnapshot,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
