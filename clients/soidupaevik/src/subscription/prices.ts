const getAmountText = (amount: number, decimalSeparator: string): string =>
  amount % 1 === 0 ? String(amount) : amount.toFixed(2).replace('.', decimalSeparator);

export const getCommaPrice = (amount: number): string => `${getAmountText(amount, ',')} €`;

export const getDotPrice = (amount: number): string => `€${getAmountText(amount, '.')}`;
