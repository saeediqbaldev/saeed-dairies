export type Species = 'Cow' | 'Buffalo';
export type Gender = 'Female' | 'Male';
export type AnimalStage = 'Calf' | 'Heifer' | 'Lactating' | 'Dry' | 'Pregnant' | 'Breeding Bull';
export type AnimalStatus = 'Active' | 'Sold' | 'Deceased' | 'Quarantined';

export interface Animal {
  id: string;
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
  createdAt: string;
}

export type MilkShift = 'Morning' | 'Evening' | 'Afternoon';

export interface MilkRecord {
  id: string;
  animalId: string;
  animalTag: string;
  date: string;
  shift: MilkShift;
  yieldLiters: number;
  fatPercent: number;
  snfPercent: number;
  proteinPercent: number;
  scc: number; // in '000 cells/ml
  temperature: number; // °C
  supervisor: string;
  notes?: string;
  createdAt: string;
}

export type HealthType = 'Vaccination' | 'Treatment' | 'Deworming' | 'Checkup' | 'Surgery';
export type HealthStatus = 'Scheduled' | 'Ongoing' | 'Resolved' | 'Critical';

export interface HealthRecord {
  id: string;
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
  name: string;
  targetGroup: string;
  dryMatterPercent: number;
  concentrateKg: number;
  silageKg: number;
  greenFodderKg: number;
  mineralMixGram: number;
  waterLiters: number;
  dailyCostPerHead: number;
  notes?: string;
  isActive: boolean;
  createdAt: string;
}

export interface FeedDistribution {
  id: string;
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
export type FinancialCategory =
  | 'Milk_Sales'
  | 'Livestock_Sales'
  | 'Feed_Purchase'
  | 'Vet_Medicine'
  | 'Salaries'
  | 'Utilities_Fuel'
  | 'Equipment_Maint'
  | 'Crop_Input'
  | 'Miscellaneous';

export interface FinancialTransaction {
  id: string;
  type: TransactionType;
  category: FinancialCategory;
  amount: number;
  date: string;
  description: string;
  invoiceNo?: string;
  paymentMethod: 'Cash' | 'Bank_Transfer' | 'Cheque' | 'Mobile_Wallet';
  reference?: string;
  partyName?: string;
  createdAt: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  cnic?: string;
  phone?: string;
  email?: string;
  basicSalary: number;
  allowances: number;
  joiningDate: string;
  status: 'Active' | 'On_Leave' | 'Terminated';
  performanceRating: number;
  assignedShed?: string;
  createdAt: string;
}

export interface SalarySlip {
  id: string;
  employeeId: string;
  employeeName: string;
  monthYear: string;
  basicSalary: number;
  bonus: number;
  deductions: number;
  netSalary: number;
  paymentDate: string;
  status: 'Paid' | 'Pending';
  paymentMethod: string;
  notes?: string;
  createdAt: string;
}

export interface EmployeeTask {
  id: string;
  title: string;
  description?: string;
  assignedToName: string;
  dueDate: string;
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  status: 'Pending' | 'In_Progress' | 'Completed';
  category: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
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
  createdAt: string;
}

export interface CropField {
  id: string;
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
  createdAt: string;
}

export interface AnimalScore {
  id: string;
  animalId: string;
  animalTag: string;
  scoreDate: string;
  bcsScore: number;
  rumpScore: number;
  udderScore: number;
  feetLegsScore: number;
  mobilityScore: number;
  overallScore: number;
  scorerName: string;
  recommendations?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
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
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'EXPORT' | 'LOGIN' | 'HARVEST' | 'MILK_LOG';
  module: string;
  description: string;
  userName: string;
  userRole: string;
  timestamp: string;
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
