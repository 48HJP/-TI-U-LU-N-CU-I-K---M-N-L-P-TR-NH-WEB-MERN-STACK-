import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Award } from 'lucide-react';
import { fetchMyGrades } from '../store/courseSlice';
import { SubmissionStatusBadge } from '../components/Badge';
import { formatDateTime } from '../utils/formatters';

export default function MyGradesPage() {
  const dispatch = useDispatch();
  const { myGrades } = useSelector((state) => state.courses);

  useEffect(() => {
    dispatch(fetchMyGrades());
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Bảng điểm &amp; Lịch sử nộp bài
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Xem toàn bộ kết quả chấm điểm và nhận xét từ giảng viên cho các bài
          tập đã nộp.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {myGrades.length === 0 ? (
          <div className="p-12 text-center">
            <Award className="h-10 w-10 text-slate-300 mx-auto" />
            <p className="mt-3 text-sm text-slate-600">
              Bạn chưa nộp bài tập nào.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Khóa học</th>
                  <th className="py-3.5 px-4">Bài tập</th>
                  <th className="py-3.5 px-4">Thời gian nộp</th>
                  <th className="py-3.5 px-4">Trạng thái</th>
                  <th className="py-3.5 px-4">Điểm số</th>
                  <th className="py-3.5 px-4">Nhận xét giảng viên</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myGrades.map((sub) => (
                  <tr key={sub._id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-4">
                      <Link
                        to={`/courses/${sub.course?._id}`}
                        className="font-semibold text-indigo-600 hover:underline"
                      >
                        {sub.course?.code}
                      </Link>
                      <p className="text-xs text-slate-500 line-clamp-1">
                        {sub.course?.title}
                      </p>
                    </td>
                    <td className="py-4 px-4 font-medium text-slate-900">
                      {sub.assignment?.title}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-500">
                      {formatDateTime(sub.submittedAt)}
                    </td>
                    <td className="py-4 px-4">
                      <SubmissionStatusBadge status={sub.status} />
                    </td>
                    <td className="py-4 px-4">
                      {sub.status === 'graded' ? (
                        <span className="font-bold text-emerald-700">
                          {sub.score} / {sub.assignment?.maxScore || 10}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400">Chờ chấm</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600 max-w-xs">
                      {sub.feedback || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
