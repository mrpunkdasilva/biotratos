const brlFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

/**
 * Formats a numeric amount as Brazilian Real (BRL) using a shared Intl.NumberFormat instance.
 */
export function formatBrl(value: number): string {
  return brlFormatter.format(value);
}
