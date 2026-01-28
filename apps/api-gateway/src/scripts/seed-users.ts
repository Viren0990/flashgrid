import { PrismaClient } from '@repo/database';
import * as fs from 'node:fs';
import * as path from 'node:path';
// Use Node's built-in crypto.randomUUID to avoid requiring the 'uuid' package
import { randomUUID as uuidv4 } from 'node:crypto';

const prisma = new PrismaClient();

async function main() {
  const TOTAL_USERS = 10000;
  const BATCH_SIZE = 1000; // Insert in chunks to be safe with Neon

  console.log(`🚀 Starting generation of ${TOTAL_USERS} users...`);

  const allUsers: any[] = [];
  const userIds: string[] = [];

  // 1. Generate Data in Memory
  for (let i = 0; i < TOTAL_USERS; i++) {
    const id = uuidv4();
    userIds.push(id);
    
    allUsers.push({
      id: id,
      email: `stress_test_${i}_${Date.now()}@example.com`, // Unique email
      name: `Stress User ${i}`,
      password: "hashed_dummy_password", // Depending on your schema
      // Add other required fields from your schema here
    });
  }

  console.log('✅ Data generation complete. Inserting into DB...');

  // 2. Batch Insert into Postgres
  // We use createMany for speed.
  for (let i = 0; i < allUsers.length; i += BATCH_SIZE) {
    const batch = allUsers.slice(i, i + BATCH_SIZE);
    
    await prisma.user.createMany({
      data: batch,
      skipDuplicates: true, // Safety net
    });

    console.log(`   - Inserted batch ${i / BATCH_SIZE + 1}/${TOTAL_USERS / BATCH_SIZE}`);
  }

  console.log('💾 Database seeding complete.');

  // 3. Write IDs to JSON file
  // This file will be read by the Load Generator later
  const outputPath = path.join(__dirname, '../data');
  
  // Ensure directory exists
  if (!fs.existsSync(outputPath)) {
    fs.mkdirSync(outputPath, { recursive: true });
  }

  const filePath = path.join(outputPath, 'users.json');
  fs.writeFileSync(filePath, JSON.stringify(userIds, null, 2));

  console.log(`📄 User IDs saved to: ${filePath}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });