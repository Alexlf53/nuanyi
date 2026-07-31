import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const interviewModel = prisma._runtimeDataModel.models.Interview;
const fieldNames = new Set(interviewModel.fields.map((field) => field.name));

if (!fieldNames.has('interviewLink') || !fieldNames.has('interviewLocation') || fieldNames.has('interviewAddress')) {
  throw new Error('Generated Prisma Client has stale Interview fields');
}

console.log('generated Prisma Client interview fields verified');
await prisma.$disconnect();
