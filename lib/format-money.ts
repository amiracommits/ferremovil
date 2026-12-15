export function formatMoney(
  amount: number,
  currencySymbol: string,
  decimalSeparator: string,
) {
  const [integerPart, fractionPart] = amount.toFixed(2).split(".");
  const groupingSeparator = decimalSeparator === "." ? "," : ".";
  const groupedInteger = integerPart.replace(
    /\B(?=(\d{3})+(?!\d))/g,
    groupingSeparator,
  );

  return `${currencySymbol} ${groupedInteger}${decimalSeparator}${fractionPart}`;
}
