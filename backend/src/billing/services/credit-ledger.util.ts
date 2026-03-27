export const calculateCreditBalance = (entries: Array<{ amount: number }>) =>
  entries.reduce((sum, entry) => sum + entry.amount, 0);
