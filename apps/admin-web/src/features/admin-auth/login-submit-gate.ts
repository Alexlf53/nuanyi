export type LoginSubmitGate = {
  isSubmitting: () => boolean;
  run: (submit: () => Promise<void>) => Promise<boolean>;
  reset: () => void;
};

export function createLoginSubmitGate(): LoginSubmitGate {
  let submitting = false;

  return {
    isSubmitting: () => submitting,
    async run(submit) {
      if (submitting) {
        return false;
      }

      submitting = true;
      try {
        await submit();
        return true;
      } catch (error) {
        submitting = false;
        throw error;
      }
    },
    reset() {
      submitting = false;
    },
  };
}
