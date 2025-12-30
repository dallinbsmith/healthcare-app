/**
 * Format a time string to a human-readable format
 * Handles both full ISO timestamps (with T or Z) and simple time strings (HH:MM:SS)
 */
export function formatTime(timeString: string): string {
  // Handle if timeString is already a full ISO string or just time
  let time: Date;
  if (timeString.includes('T') || timeString.includes('Z')) {
    // Already a full timestamp from Rails
    time = new Date(timeString);
  } else {
    // Just time portion (e.g., "09:00:00")
    time = new Date(`2000-01-01T${timeString}`);
  }

  return time.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  });
}

/**
 * Format a date string to a human-readable format
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
