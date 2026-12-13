import {
  ROLE_META,
  COURSE_STATUS_META,
  SUBMISSION_STATUS_META,
} from '../utils/formatters';

export function RoleBadge({ role }) {
  const meta = ROLE_META[role] || {
    label: role,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}

export function CourseStatusBadge({ status }) {
  const meta = COURSE_STATUS_META[status] || {
    label: status,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}

export function SubmissionStatusBadge({ status }) {
  const meta = SUBMISSION_STATUS_META[status] || {
    label: 'Chưa nộp',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  );
}
