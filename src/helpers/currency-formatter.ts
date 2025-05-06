export default function formatCurrency(value: number): string {
    if (value >= 1_00_00_000) {
      // 1 crore and above
      return `${Math.floor(value / 1_00_00_000)} Cr+`;
    }
  
    return value.toLocaleString("en-IN");
  }
  