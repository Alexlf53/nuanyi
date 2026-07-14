void (async () => {
  process.env.RBAC_SESSION_SEAM_SUITE = 'authorization';
  await import('./rbac-session-seam-contract.test');
})();
