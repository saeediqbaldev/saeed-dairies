export type Species = 'Cow' | 'Buffalo';
export type Gender = 'Female' | 'Male';
export type AnimalStage = 'Calf' | 'Heifer' | 'Lactating' | 'Dry' | 'Pregnant' | 'Breeding Bull';
export type AnimalStatus = 'Active' | 'Sold' | 'Deceased' | 'Quarantined';

export interface Farm {
  id: string;
  name: string;
  code: string;
  location: string;
  totalAcres: number;
  managerName: string;
  contactPhone: string;
  isPrimary?: boolean;
}

export interface Animal {
  id: string;
  farmId?: string;
  tagNumber: string;
  name?: string;
  species: Species;
  breed: string;
  gender: Gender;
  dob: string;
  stage: AnimalStage;
  shedGroup: string;
  damTag?: string;
  sireTag?: string;
  rfidNumber?: string;
  photoUrl?: string;
  status: AnimalStatus;
  purchaseDate?: string;
  purchasePrice?: number;
  bcsScore: number;
  dailyAvgMilk: number;
  saleDate?: string;
  salePrice?: number;
  buyerName?: string;
  deathDate?: string;
  causeOfDeath?: string;
  mortalityLossAmount?: number;
  createdAt: string;
}

export type MilkShift = 'Morning' | 'Evening' | 'Afternoon';

export interface MilkRecord {
  id: string;
  farmId?: string;
  animalId: string;
  animalTag: string;
  date: string;
  shift: MilkShift;
  yieldLiters: number;
  fatPercentage?: number;
  snfPercentage?: number;
  proteinPercentage?: number;
  somaticCellCount?: number; // in '000 cells/ml
  temperatureCelsius?: number; // °C
  operatorName: string;
  notes?: string;
  createdAt: string;
}

export type HealthType = 'Vaccination' | 'Treatment' | 'Deworming' | 'Checkup' | 'Surgery';
export type HealthStatus = 'Scheduled' | 'Ongoing' | 'Resolved' | 'Critical';

export interface HealthRecord {
  id: string;
  farmId?: string;
  animalId: string;
  animalTag: string;
  type: HealthType;
  disease: string;
  diagnosisDate: string;
  treatmentDate: string;
  medication?: string;
  dosage?: string;
  withdrawalDays: number;
  withdrawalEndDate?: string;
  vetName: string;
  cost: number;
  status: HealthStatus;
  notes?: string;
  createdAt: string;
}

export type BreedingEventType = 'Heat' | 'Insemination' | 'PregnancyCheck' | 'Calving' | 'Abort';
export type PDStatus = 'Pending' | 'Confirmed_Pregnant' | 'Not_Pregnant';

export interface BreedingRecord {
  id: string;
  farmId?: string;
  animalId: string;
  animalTag: string;
  eventType: BreedingEventType;
  eventDate: string;
  sireTag?: string;
  semenBatch?: string;
  inseminator?: string;
  pdStatus?: PDStatus;
  expectedCalvingDate?: string;
  actualCalvingDate?: string;
  calfTag?: string;
  calfGender?: Gender;
  calvingEase?: 'Normal' | 'Assisted' | 'Difficult' | 'Caesarean';
  notes?: string;
  createdAt: string;
}

export interface FeedRation {
  id: string;
  farmId?: string;
  name: string;
  targetGroup: string;
  dryMatterKg: number;
  silageKg: number;
  concentrateKg: number;
  greenFodderKg: number;
  mineralsKg?: number;
  dailyCostPerHead: number;
  notes?: string;
  createdAt?: string;
}

export interface FeedDistribution {
  id: string;
  farmId?: string;
  date: string;
  rationId?: string;
  rationName: string;
  shedGroup: string;
  totalAnimals: number;
  totalKgDistributed: number;
  totalCost: number;
  distributedBy: string;
  createdAt: string;
}

export type TransactionType = 'Income' | 'Expense';

export interface FinancialTransaction {
  id: string;
  farmId?: string;
  type: TransactionType;
  category: string;
  amount: number;
  date: string;
  description: string;
  referenceNumber?: string;
  paymentMethod?: string;
  createdAt?: string;
}

export interface Employee {
  id: string;
  farmId?: string;
  name: string;
  role: string;
  cnic?: string;
  phone: string;
  email?: string;
  monthlySalary: number;
  joiningDate: string;
  attendanceRate?: number;
  status: 'Active' | 'On_Leave' | 'Terminated';
  createdAt?: string;
}

export interface InventoryItem {
  id: string;
  farmId?: string;
  itemCode: string;
  name: string;
  category:
    | 'Feed_Fodder'
    | 'Veterinary_Drugs'
    | 'Milking_Supplies'
    | 'Semen_Straws'
    | 'Farm_Equipment'
    | 'Fertilizers_Seeds'
    | 'General_Supplies';
  quantity: number;
  unit: string;
  minThreshold: number;
  unitPrice: number;
  location: string;
  supplier?: string;
  lastRestockedDate: string;
  status: 'In_Stock' | 'Low_Stock' | 'Out_of_Stock';
  createdAt?: string;
}

export interface CropField {
  id: string;
  farmId?: string;
  fieldName: string;
  location?: string;
  totalAcres: number;
  cropType: string;
  soilType?: string;
  sowingDate: string;
  expectedHarvestDate: string;
  actualHarvestDate?: string;
  estimatedYieldTons: number;
  actualYieldTons?: number;
  irrigationSchedule?: string;
  status: 'Sown' | 'Growing' | 'Ready_To_Harvest' | 'Harvested' | 'Fallow';
  costIncurred: number;
  notes?: string;
  createdAt?: string;
}

export interface AnimalScore {
  id: string;
  farmId?: string;
  animalId: string;
  animalTag: string;
  scoreDate: string;
  bcsScore: number;
  rumpScore?: number;
  udderScore?: number;
  feetLegsScore?: number;
  mobilityScore?: number;
  overallScore: number;
  scorerName: string;
  recommendations?: string;
  createdAt?: string;
}

export interface NotificationItem {
  id: string;
  farmId?: string;
  title: string;
  titleUrdu?: string;
  titlePashto?: string;
  message: string;
  messageUrdu?: string;
  messagePashto?: string;
  type: 'Vaccination' | 'Calving' | 'HeatCheck' | 'LowStock' | 'MilkQuality' | 'System';
  severity: 'info' | 'warning' | 'danger' | 'success';
  isRead: boolean;
  dueDate?: string;
  module: string;
  linkUrl?: string;
  createdAt: string;
}

export interface ActivityLogItem {
  id: string;
  farmId?: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'EXPORT' | 'LOGIN' | 'HARVEST' | 'MILK_LOG';
  module: string;
  entityType?: string;
  description: string;
  userId?: string;
  userName: string;
  userRole: string;
  timestamp: string;
}

export interface PendingUpdateApproval {
  id: string;
  farmId?: string;
  entityType: string;
  entityId: string;
  entityTitle: string;
  requestedByUserId: string;
  requestedByUserName: string;
  requestedByUserRole: string;
  requestedAt: string;
  proposedChanges: Record<string, any>;
  reason?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface ModuleAccessPermissions {
  canAccessHerd: boolean;
  canAccessMilk: boolean;
  canAccessHealth: boolean;
  canAccessBreeding: boolean;
  canAccessFeed: boolean;
  canAccessFinance: boolean;
  canAccessEmployees: boolean;
  canAccessInventory: boolean;
  canAccessCrops: boolean;
  canAccessAnalytics: boolean;
  canAccessScoring: boolean;
}

export interface UserAccount {
  id: string;
  username: string;
  fullName: string;
  email?: string;
  role: string;
  phone?: string;
  cnic?: string;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  permissions: ModuleAccessPermissions;
}

export interface DateRangeFilter {
  preset: 'all' | 'today' | 'yesterday' | 'week' | 'month' | 'year' | 'custom';
  startDate?: string;
  endDate?: string;
}
