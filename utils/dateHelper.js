const getISTDateRange = (dateString) => {
  const datePattern = /^\d{4}-\d{2}-\d{2}$/;

  if (!datePattern.test(dateString)) {
    throw new Error('Invalid date format. Use YYYY-MM-DD');
  }

  const [year, month, day] = dateString.split('-').map(Number);

  // Validate actual calendar date
  const calendarDate = new Date(Date.UTC(year, month - 1, day));

  if (
    calendarDate.getUTCFullYear() !== year ||
    calendarDate.getUTCMonth() !== month - 1 ||
    calendarDate.getUTCDate() !== day
  ) {
    throw new Error('Invalid calendar date');
  }

  // IST = UTC + 5 hours 30 minutes
  const offset = 5.5 * 60 * 60 * 1000;

  const startDate = new Date(
    Date.UTC(year, month - 1, day) - offset
  );

  const endDate = new Date(
    Date.UTC(year, month - 1, day + 1) - offset
  );

  return { startDate, endDate };
};

module.exports = { getISTDateRange };