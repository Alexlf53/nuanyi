void (async () => {
  process.env.RBAC_SESSION_SEAM_SUITE = 'route-guard';
  await import('./rbac-session-seam-contract.test');
})();
