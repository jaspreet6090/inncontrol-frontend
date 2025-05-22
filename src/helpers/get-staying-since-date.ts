
import {
  differenceInDays,
  differenceInMonths,
  differenceInYears,
} from "date-fns";


export default function getStayingSince(dateOfJoining: Date | string) {
  const doj = new Date(dateOfJoining); // or parse if needed
  const now = new Date();

  const years = differenceInYears(now, doj);
  if (years >= 1) return `${years} year${years > 1 ? "s" : ""}`;

  const months = differenceInMonths(now, doj);
  if (months >= 1) return `${months} month${months > 1 ? "s" : ""}`;

  const days = differenceInDays(now, doj);
  return `${days} day${days > 1 ? "s" : ""}`;
}