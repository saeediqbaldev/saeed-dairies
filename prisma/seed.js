const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Saeed Dairies Database...');

  // Create Super Admin User
  const adminUser = await prisma.user.upsert({
    where: { username: 'Saeeddev' },
    update: {},
    create: {
      username: 'Saeeddev',
      password: 'Saeed@@2026',
      fullName: 'Saeed Iqbal',
      email: 'saeed@saeeddairies.com',
      role: 'Farm Owner & Super Admin',
      phone: '+92 300 1234567',
      cnic: '37405-1234567-1',
      isActive: true,
      moduleAccess: {
        create: {
          canAccessHerd: true,
          canAccessMilk: true,
          canAccessHealth: true,
          canAccessBreeding: true,
          canAccessFeed: true,
          canAccessFinance: true,
          canAccessEmployees: true,
          canAccessInventory: true,
          canAccessCrops: true,
          canAccessAnalytics: true,
          canAccessScoring: true,
        },
      },
    },
  });

  console.log('Created Super Admin:', adminUser.username);
  console.log('Seeding complete for Saeed Dairies.');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
