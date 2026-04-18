export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDate = (date: string): string => {
  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (date: string): string => {
  return new Date(date).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatTime = (time: string): string => {
  if (!time) return '';
  const [hours, minutes] = time.split(':');
  const h = parseInt(hours);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;
  return `${hour12}:${minutes} ${ampm}`;
};

export const formatDuration = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h}h ${m}m`;
};

export const getStatusColor = (status: string): string => {
  const colors: Record<string, string> = {
    active: 'bg-emerald-100 text-emerald-700',
    inactive: 'bg-gray-100 text-gray-600',
    maintenance: 'bg-amber-100 text-amber-700',
    scheduled: 'bg-blue-100 text-blue-700',
    ongoing: 'bg-emerald-100 text-emerald-700',
    completed: 'bg-gray-100 text-gray-600',
    cancelled: 'bg-red-100 text-red-700',
    confirmed: 'bg-emerald-100 text-emerald-700',
    pending: 'bg-amber-100 text-amber-700',
    paid: 'bg-emerald-100 text-emerald-700',
    failed: 'bg-red-100 text-red-700',
    refunded: 'bg-blue-100 text-blue-700',
    approved: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-red-100 text-red-700',
    upcoming: 'bg-blue-100 text-blue-700',
    now_showing: 'bg-emerald-100 text-emerald-700',
    ended: 'bg-gray-100 text-gray-600',
    present: 'bg-emerald-100 text-emerald-700',
    absent: 'bg-red-100 text-red-700',
    half_day: 'bg-amber-100 text-amber-700',
    leave: 'bg-blue-100 text-blue-700',
    on_leave: 'bg-blue-100 text-blue-700',
    hold: 'bg-amber-100 text-amber-700',
  };
  return colors[status] || 'bg-gray-100 text-gray-600';
};

export const generateBookingNumber = (): string => {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 5).toUpperCase();
  return `BK${timestamp}${random}`;
};

export const generateQRData = (bookingNumber: string): string => {
  return `CINEMAX:${bookingNumber}:${Date.now()}`;
};

export const calculateTax = (amount: number, rate: number = 0.18): number => {
  return Math.round(amount * rate);
};

export const getMonthName = (month: number): string => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months[month - 1] || '';
};

export const getLast12Months = (): { month: number; year: number; label: string }[] => {
  const result = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    result.push({
      month: date.getMonth() + 1,
      year: date.getFullYear(),
      label: date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' }),
    });
  }
  return result;
};

export const getScreenTypeBadge = (type: string): string => {
  const badges: Record<string, string> = {
    imax: 'bg-blue-100 text-blue-700',
    '4dx': 'bg-purple-100 text-purple-700',
    dolby: 'bg-rose-100 text-rose-700',
    vip: 'bg-amber-100 text-amber-700',
    standard: 'bg-gray-100 text-gray-600',
  };
  return badges[type] || 'bg-gray-100 text-gray-600';
};

export const getSeatTypeColor = (type: string): string => {
  const colors: Record<string, string> = {
    standard: 'bg-sky-500',
    premium: 'bg-amber-500',
    vip: 'bg-rose-500',
    wheelchair: 'bg-emerald-500',
  };
  return colors[type] || 'bg-gray-400';
};

export const debounce = <T extends (...args: unknown[]) => void>(fn: T, delay: number) => {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};
