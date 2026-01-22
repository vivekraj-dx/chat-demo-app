export function formatChatDateTime(
  isoString,
  { onlyDate = false, onlyTime = false, forTodayTime = false } = {}
) {
  const date = new Date(isoString);
  const now = new Date();

  const pad = (num) => num.toString().padStart(2, '0');
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  const monthName = months[date.getMonth()];
  const day = pad(date.getDate());

  let hours = date.getHours();
  const minutes = pad(date.getMinutes());
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  const timeString = `${hours}:${minutes} ${ampm}`;

  const isSameDate = (d1, d2) =>
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);

  let dateString;
  if (isSameDate(date, now)) {
    dateString = 'Today';
  } else if (isSameDate(date, yesterday)) {
    dateString = 'Yesterday';
  } else {
    dateString = `${monthName} ${day}`;
  }

  // If forTodayTime is true and the date is today, return only the time
  if (forTodayTime && isSameDate(date, now)) {
    return timeString;
  }

  if (onlyDate) return dateString;
  if (onlyTime) return timeString;

  return `${dateString} ${timeString}`;
}
