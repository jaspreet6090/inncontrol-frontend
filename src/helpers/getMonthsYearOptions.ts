function getMonthYearOptions(createdAt: string): string[] {
  const startDate = new Date(createdAt);
  const now = new Date();

  const options: string[] = [];

  let year = startDate.getFullYear();
  let month = startDate.getMonth(); // 0 = Jan, 11 = Dec

  while (
    year < now.getFullYear() ||
    (year === now.getFullYear() && month <= now.getMonth())
  ) {
    const date = new Date(year, month);
    const label = date.toLocaleString("default", {
      month: "long",
      year: "numeric",
    });
    options.push(label);

    month++;
    if (month > 11) {
      month = 0;
      year++;
    }
  }

  return options;
}

export default getMonthYearOptions;

function getMonthNumberFromName(monthName: string): number {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const index = months.findIndex(
    (m) => m.toLowerCase() === monthName.toLowerCase()
  );

  return index >= 0 ? index + 1 : -1; // returns 1–12, or -1 if invalid
}

export function extractMonthYear(monthYear: string): {
  month: number;
  year: number;
} {
  const [monthName, yearStr] = monthYear.split(" ");
  const month = getMonthNumberFromName(monthName);
  const year = parseInt(yearStr, 10);
  return { month, year };
}

export function getMonthNameFromNumber(monthNumber: number): string {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  return months[monthNumber - 1] || "";
}
