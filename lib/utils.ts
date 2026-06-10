export function formatDate(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(date: string | Date): string {
  const d = new Date(date);
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function getStatusColor(status: string): string {
  const statusColors: Record<string, string> = {
    NEW: "bg-blue-100 text-blue-800",
    QUEUED: "bg-yellow-100 text-yellow-800",
    AUDITING: "bg-purple-100 text-purple-800",
    AUDIT_COMPLETE: "bg-green-100 text-green-800",
    EMAIL_PENDING: "bg-orange-100 text-orange-800",
    EMAIL_SENT: "bg-blue-100 text-blue-800",
    REPLIED: "bg-green-100 text-green-800",
    INTERESTED: "bg-emerald-100 text-emerald-800",
    FOLLOW_UP_REQUIRED: "bg-red-100 text-red-800",
    QUOTE_SENT: "bg-indigo-100 text-indigo-800",
    NEGOTIATING: "bg-violet-100 text-violet-800",
    WON: "bg-green-100 text-green-800",
    LOST: "bg-gray-100 text-gray-800",
  };

  return statusColors[status] || "bg-gray-100 text-gray-800";
}

export function getStatusLabel(status: string): string {
  return status
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
}

export function cn(...classes: (string | undefined | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validateURL(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}
