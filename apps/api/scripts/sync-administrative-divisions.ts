import { readFileSync } from 'node:fs';
import { PrismaClient } from '@prisma/client';

import {
  administrativeDivisionSourceVersion,
  flattenAdministrativeDivisions,
} from '../src/modules/foundation/dictionaries/administrative-divisions';

const sourceUrl = new URL('../src/modules/foundation/dictionaries/data/administrative-divisions.pca-code.json', import.meta.url);
const source = JSON.parse(readFileSync(sourceUrl, 'utf8')) as unknown;
const divisions = flattenAdministrativeDivisions(source);
const prisma = new PrismaClient();
const batchSize = 200;

async function syncAdministrativeDivisions(): Promise<void> {
  for (let start = 0; start < divisions.length; start += batchSize) {
    const batch = divisions.slice(start, start + batchSize);
    await prisma.$transaction(batch.map((division) => prisma.administrativeDivision.upsert({
      where: { code: division.code },
      create: {
        ...division,
        sourceVersion: administrativeDivisionSourceVersion,
      },
      update: {
        name: division.name,
        level: division.level,
        parentCode: division.parentCode,
        sourceVersion: administrativeDivisionSourceVersion,
        isActive: true,
      },
    })));
  }

  const deactivated = await prisma.administrativeDivision.updateMany({
    where: {
      isActive: true,
      sourceVersion: { not: administrativeDivisionSourceVersion },
    },
    data: { isActive: false },
  });

  console.info(`行政区划同步完成：${divisions.length} 条，停用 ${deactivated.count} 条旧记录。`);
}

syncAdministrativeDivisions()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
