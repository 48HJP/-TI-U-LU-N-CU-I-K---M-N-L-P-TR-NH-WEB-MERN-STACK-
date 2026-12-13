import { Link } from 'react-router-dom';
import {
  Users,
  BookOpen,
  ClipboardList,
  Calendar,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';
import { COVER_GRADIENTS } from '../utils/formatters';
import { CourseStatusBadge } from './Badge';

export default function CourseCard({
  course,
  userRole,
  onEnroll,
  enrollingId,
}) {
  const gradient = COVER_GRADIENTS[course.coverColor] || COVER_GRADIENTS.indigo;
  const isStudent = userRole === 'student';
  const canEnroll =
    isStudent && !course.isEnrolled && course.status === 'open';

  return (
    <div className="group flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200">
      <div className={`bg-gradient-to-r ${gradient} p-5 text-white relative`}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-lg bg-white/20 backdrop-blur-xs px-2.5 py-1 text-xs font-semibold tracking-wide">
            {course.code}
          </span>
          <CourseStatusBadge status={course.status} />
        </div>
        <h3 className="mt-3 text-lg font-bold leading-snug line-clamp-2 min-h-[3.25rem]">
          {course.title}
        </h3>
        <p className="mt-1 text-xs text-white/85">
          {course.category?.name || 'Chưa phân loại'} • {course.semester}
        </p>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm text-slate-600 line-clamp-3 flex-1">
          {course.description}
        </p>

        <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
          <div className="flex items-center justify-between">
            <span>Giảng viên:</span>
            <span className="font-semibold text-slate-700">
              {course.teacher?.fullName || 'Chưa cập nhật'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500">
            <Calendar className="h-3.5 w-3.5 text-slate-400 shrink-0" />
            <span className="truncate">{course.schedule}</span>
          </div>
          <div className="flex items-center justify-between pt-1">
            <span className="inline-flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-slate-400" />
              {course.enrollmentCount || 0}/{course.maxStudents} SV
            </span>
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5 text-slate-400" />
              {course.materialCount || 0} tài liệu
            </span>
            <span className="inline-flex items-center gap-1">
              <ClipboardList className="h-3.5 w-3.5 text-slate-400" />
              {course.assignmentCount || 0} bài tập
            </span>
          </div>
        </div>

        {course.isEnrolled && course.myProgress !== null && (
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-medium text-emerald-700 flex items-center gap-1">
                <CheckCircle className="h-3.5 w-3.5" /> Đã ghi danh
              </span>
              <span className="font-semibold text-slate-700">
                {course.myProgress}% hoàn thành
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all"
                style={{ width: `${course.myProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-5 flex items-center gap-2">
          <Link
            to={`/courses/${course._id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition"
          >
            {course.isEnrolled ? 'Vào lớp học' : 'Xem chi tiết'}
            <ArrowRight className="h-4 w-4" />
          </Link>

          {canEnroll && onEnroll && (
            <button
              type="button"
              disabled={enrollingId === course._id}
              onClick={() => onEnroll(course._id)}
              className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition"
            >
              {enrollingId === course._id ? 'Đang xử lý...' : 'Ghi danh'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
