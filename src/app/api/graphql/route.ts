import { createSchema, createYoga } from 'graphql-yoga';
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
  INITIAL_USERS,
} from '@/lib/data/mockData';

const typeDefs = /* GraphQL */ `
  type UserPermissions {
    canAccessHerd: Boolean!
    canAccessMilk: Boolean!
    canAccessHealth: Boolean!
    canAccessBreeding: Boolean!
    canAccessFeed: Boolean!
    canAccessFinance: Boolean!
    canAccessEmployees: Boolean!
    canAccessInventory: Boolean!
    canAccessCrops: Boolean!
    canAccessAnalytics: Boolean!
    canAccessScoring: Boolean!
  }

  type User {
    id: ID!
    username: String!
    fullName: String!
    email: String
    role: String!
    phone: String
    cnic: String
    avatar: String
    isActive: Boolean!
    createdAt: String!
    permissions: UserPermissions!
  }

  type Animal {
    id: ID!
    tagNumber: String!
    name: String
    species: String!
    breed: String!
    gender: String!
    dob: String!
    stage: String!
    shedGroup: String!
    damTag: String
    sireTag: String
    rfidNumber: String
    photoUrl: String
    status: String!
    purchaseDate: String
    purchasePrice: Float
    bcsScore: Float
    dailyAvgMilk: Float
    createdAt: String!
  }

  type MilkRecord {
    id: ID!
    animalId: String!
    animalTag: String!
    date: String!
    shift: String!
    yieldLiters: Float!
    fatPercent: Float
    snfPercent: Float
    proteinPercent: Float
    scc: Int
    temperature: Float
    supervisor: String
    notes: String
    createdAt: String!
  }

  type HealthRecord {
    id: ID!
    animalId: String!
    animalTag: String!
    type: String!
    disease: String!
    diagnosisDate: String!
    treatmentDate: String!
    medication: String
    dosage: String
    withdrawalDays: Int!
    withdrawalEndDate: String
    vetName: String!
    cost: Float!
    status: String!
    notes: String
    createdAt: String!
  }

  type BreedingRecord {
    id: ID!
    animalId: String!
    animalTag: String!
    eventType: String!
    eventDate: String!
    sireTag: String
    semenBatch: String
    inseminator: String
    pdStatus: String
    expectedCalvingDate: String
    actualCalvingDate: String
    calfTag: String
    calfGender: String
    calvingEase: String
    notes: String
    createdAt: String!
  }

  type FeedRation {
    id: ID!
    name: String!
    targetGroup: String!
    dryMatterPercent: Float!
    concentrateKg: Float!
    silageKg: Float!
    greenFodderKg: Float!
    mineralMixGram: Float!
    waterLiters: Float!
    dailyCostPerHead: Float!
    notes: String
    isActive: Boolean!
    createdAt: String!
  }

  type FinancialTransaction {
    id: ID!
    type: String!
    category: String!
    amount: Float!
    date: String!
    description: String!
    invoiceNo: String
    paymentMethod: String!
    reference: String
    partyName: String
    createdAt: String!
  }

  type Employee {
    id: ID!
    name: String!
    role: String!
    cnic: String
    phone: String
    email: String
    basicSalary: Float!
    allowances: Float!
    joiningDate: String!
    status: String!
    performanceRating: Float!
    assignedShed: String
    createdAt: String!
  }

  type InventoryItem {
    id: ID!
    itemCode: String!
    name: String!
    category: String!
    quantity: Float!
    unit: String!
    minThreshold: Float!
    unitPrice: Float!
    location: String!
    supplier: String
    lastRestockedDate: String!
    status: String!
    createdAt: String!
  }

  type CropField {
    id: ID!
    fieldName: String!
    location: String
    totalAcres: Float!
    cropType: String!
    soilType: String
    sowingDate: String!
    expectedHarvestDate: String!
    actualHarvestDate: String
    estimatedYieldTons: Float!
    actualYieldTons: Float
    irrigationSchedule: String
    status: String!
    costIncurred: Float!
    notes: String
    createdAt: String!
  }

  type AnimalScore {
    id: ID!
    animalId: String!
    animalTag: String!
    scoreDate: String!
    bcsScore: Float!
    rumpScore: Float!
    udderScore: Float!
    feetLegsScore: Float!
    mobilityScore: Int!
    overallScore: Float!
    scorerName: String!
    recommendations: String
    createdAt: String!
  }

  type Notification {
    id: ID!
    title: String!
    titleUrdu: String
    titlePashto: String
    message: String!
    messageUrdu: String
    messagePashto: String
    type: String!
    severity: String!
    isRead: Boolean!
    dueDate: String
    module: String!
    createdAt: String!
  }

  type ActivityLog {
    id: ID!
    action: String!
    module: String!
    description: String!
    userName: String!
    userRole: String!
    timestamp: String!
  }

  type DashboardStats {
    totalAnimals: Int!
    lactatingCount: Int!
    totalMilkToday: Float!
    avgFat: Float!
    monthlyRevenue: Float!
    monthlyExpenses: Float!
    netProfit: Float!
    lowStockCount: Int!
    activeWithdrawals: Int!
    calvingDueCount: Int!
  }

  type Query {
    animals(breed: String, stage: String, shedGroup: String): [Animal!]!
    animal(id: ID!): Animal
    milkRecords(dateFrom: String, dateTo: String, animalTag: String): [MilkRecord!]!
    healthRecords(status: String, animalTag: String): [HealthRecord!]!
    breedingRecords(eventType: String, pdStatus: String): [BreedingRecord!]!
    feedRations: [FeedRation!]!
    transactions(type: String, category: String): [FinancialTransaction!]!
    employees: [Employee!]!
    inventory: [InventoryItem!]!
    crops: [CropField!]!
    scores: [AnimalScore!]!
    notifications(unreadOnly: Boolean): [Notification!]!
    activities(limit: Int): [ActivityLog!]!
    users: [User!]!
    dashboardStats: DashboardStats!
  }

  input AnimalInput {
    tagNumber: String!
    name: String
    species: String!
    breed: String!
    gender: String!
    dob: String!
    stage: String!
    shedGroup: String!
    damTag: String
    sireTag: String
    rfidNumber: String
    photoUrl: String
    status: String!
    purchasePrice: Float
    bcsScore: Float
  }

  input MilkRecordInput {
    animalId: String!
    animalTag: String!
    date: String!
    shift: String!
    yieldLiters: Float!
    fatPercent: Float
    snfPercent: Float
    proteinPercent: Float
    scc: Int
    supervisor: String
    notes: String
  }

  input PermissionsInput {
    canAccessHerd: Boolean!
    canAccessMilk: Boolean!
    canAccessHealth: Boolean!
    canAccessBreeding: Boolean!
    canAccessFeed: Boolean!
    canAccessFinance: Boolean!
    canAccessEmployees: Boolean!
    canAccessInventory: Boolean!
    canAccessCrops: Boolean!
    canAccessAnalytics: Boolean!
    canAccessScoring: Boolean!
  }

  type Mutation {
    addAnimal(input: AnimalInput!): Animal!
    addMilkRecord(input: MilkRecordInput!): MilkRecord!
    updateUserPermissions(userId: ID!, permissions: PermissionsInput!): User!
    markNotificationRead(id: ID!): Notification!
  }
`;

const resolvers = {
  Query: {
    animals: () => INITIAL_ANIMALS,
    animal: (_: any, { id }: { id: string }) => INITIAL_ANIMALS.find(a => a.id === id),
    milkRecords: () => INITIAL_MILK_RECORDS,
    healthRecords: () => INITIAL_HEALTH_RECORDS,
    breedingRecords: () => INITIAL_BREEDING_RECORDS,
    feedRations: () => INITIAL_FEED_RATIONS,
    transactions: () => INITIAL_TRANSACTIONS,
    employees: () => INITIAL_EMPLOYEES,
    inventory: () => INITIAL_INVENTORY,
    crops: () => INITIAL_CROPS,
    scores: () => INITIAL_ANIMAL_SCORES,
    notifications: (_: any, { unreadOnly }: { unreadOnly?: boolean }) =>
      unreadOnly ? INITIAL_NOTIFICATIONS.filter(n => !n.isRead) : INITIAL_NOTIFICATIONS,
    activities: (_: any, { limit = 20 }: { limit?: number }) =>
      INITIAL_ACTIVITY_LOGS.slice(0, limit),
    users: () => INITIAL_USERS,
    dashboardStats: () => ({
      totalAnimals: INITIAL_ANIMALS.length,
      lactatingCount: INITIAL_ANIMALS.filter(a => a.stage === 'Lactating').length,
      totalMilkToday: INITIAL_MILK_RECORDS.reduce((sum, m) => sum + m.yieldLiters, 0),
      avgFat: 4.8,
      monthlyRevenue: 800000,
      monthlyExpenses: 498500,
      netProfit: 301500,
      lowStockCount: INITIAL_INVENTORY.filter(i => i.status === 'Low_Stock').length,
      activeWithdrawals: INITIAL_HEALTH_RECORDS.filter(h => h.withdrawalDays > 0 && h.status === 'Ongoing').length,
      calvingDueCount: INITIAL_BREEDING_RECORDS.filter(b => b.pdStatus === 'Confirmed_Pregnant').length,
    }),
  },
  Mutation: {
    addAnimal: (_: any, { input }: { input: any }) => ({
      id: `sd-${Date.now()}`,
      createdAt: new Date().toISOString(),
      dailyAvgMilk: 0.0,
      ...input,
    }),
    addMilkRecord: (_: any, { input }: { input: any }) => ({
      id: `milk-${Date.now()}`,
      createdAt: new Date().toISOString(),
      temperature: 4.0,
      ...input,
    }),
    updateUserPermissions: (_: any, { userId, permissions }: { userId: string; permissions: any }) => {
      const user = INITIAL_USERS.find(u => u.id === userId) || INITIAL_USERS[0];
      return { ...user, permissions };
    },
    markNotificationRead: (_: any, { id }: { id: string }) => {
      const notif = INITIAL_NOTIFICATIONS.find(n => n.id === id) || INITIAL_NOTIFICATIONS[0];
      return { ...notif, isRead: true };
    },
  },
};

const schema = createSchema({
  typeDefs,
  resolvers,
});

const { handleRequest } = createYoga({
  schema,
  graphqlEndpoint: '/api/graphql',
  fetchAPI: { Response },
});

export { handleRequest as GET, handleRequest as POST, handleRequest as OPTIONS };
