export const ROLE_META = {
  admin: {
    label: 'Quản trị viên',
    badgeClass: 'bg-rose-100 text-rose-700 border-rose-200',
  },
  teacher: {
    label: 'Giảng viên',
    badgeClass: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  },
  student: {
    label: 'Sinh viên',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  },
};

export const COURSE_STATUS_META = {
  open: {
    label: 'Đang mở',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  },
  closed: {
    label: 'Đã đóng ghi danh',
    badgeClass: 'bg-amber-100 text-amber-700 border-amber-200',
  },
  archived: {
    label: 'Lưu trữ',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
  },
};

export const COVER_GRADIENTS = {
  indigo: 'from-indigo-600 via-indigo-500 to-blue-500',
  emerald: 'from-emerald-600 via-teal-500 to-cyan-500',
  amber: 'from-amber-500 via-orange-500 to-rose-500',
  rose: 'from-rose-600 via-pink-500 to-fuchsia-500',
  sky: 'from-sky-600 via-blue-500 to-indigo-500',
  violet: 'from-violet-600 via-purple-500 to-indigo-500',
};

export const SUBMISSION_STATUS_META = {
  submitted: {
    label: 'Đã nộp bài',
    badgeClass: 'bg-sky-100 text-sky-700 border-sky-200',
  },
  late: {
    label: 'Nộp muộn',
    badgeClass: 'bg-amber-100 text-amber-700 border-amber-200',
  },
  graded: {
    label: 'Đã chấm điểm',
    badgeClass: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  },
};

export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function toInputDateTimeLocal(value) {
  if (!value) return '';
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function toYoutubeEmbedUrl(url) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes('youtube.com')) {
      const videoId = parsed.searchParams.get('v');
      if (videoId) return `https://www.youtube.com/embed/${videoId}`;
      if (parsed.pathname.startsWith('/embed/')) return url;
    }
    if (parsed.hostname === 'youtu.be') {
      const videoId = parsed.pathname.slice(1);
      if (videoId) return `https://www.youtube.com/embed/${videoId}`;
    }
  } catch (_err) {
    return null;
  }
  return null;
}
