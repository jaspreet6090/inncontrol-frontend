export const handleDateAdjustment = (localDate: Date): Date => {
  // Ensure the date is set to midnight (local time) for date consistency
  const adjustedDate = new Date(
    Date.UTC(localDate.getFullYear(), localDate.getMonth(), localDate.getDate())
  );

  return adjustedDate;
};