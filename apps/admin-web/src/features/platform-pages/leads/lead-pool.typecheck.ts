async function main() {
  await import('./lead-pool-status-boundaries.typecheck.ts');

  console.log('lead pool boundary guards passed');
}

void main();
