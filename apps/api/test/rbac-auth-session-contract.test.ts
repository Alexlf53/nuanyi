void (async () => {
  process.env.RBAC_SESSION_SEAM_SUITE = 'auth-session';
  await import('./rbac-session-seam-contract.test');
})();
