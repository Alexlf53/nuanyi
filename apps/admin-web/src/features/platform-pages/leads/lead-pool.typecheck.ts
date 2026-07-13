async function main() {
  await import('./lead-pool-api-boundaries.typecheck.ts');
  await import('./lead-pool-status-boundaries.typecheck.ts');

  console.log('lead pool boundary guards passed');
}

void main();
