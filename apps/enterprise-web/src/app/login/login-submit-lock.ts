export async function runEnterpriseLoginOnce(
  inFlight: { current: boolean },
  request: () => Promise<void>,
): Promise<boolean> {
  if (inFlight.current) {
    return false;
  }

  inFlight.current = true;
  try {
    await request();
    return true;
  } catch (error) {
    inFlight.current = false;
    throw error;
  }
}
