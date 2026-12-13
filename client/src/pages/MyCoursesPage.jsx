import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ArrowRight, BookOpen, Compass } from 'lucide-react';
import { fetchMyEnrollments } from '../store/courseSlice';
import { formatDate } from '../utils/formatters';

export default function MyCoursesPage() {
  const dispatch = useDispatch();
  const { myEnrollments, loading } = useSelector((state) => state.courses);

  useEffect(() => {
    dispatch(fetchMyEnrollments());
  }, [dispatch]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Lớp học của tôi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi tiến độ hoàn thành tài liệu, bài tập và điểm trung bình
            từng khóa học.
          </p>
        </div>
        <Link
          to="/courses"
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shrink-0"
        >
          <Compass className="h-4 w-4" /> Đăng ký thêm khóa học
        </Link>
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Đang tải danh sách lớp học...
        </div>
      ) : myEnrollments.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <BookOpen className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="mt-3 font-medium text-slate-700">
            Bạn chưa ghi danh khóa học nào.
          </p>
          <Link
            to="/courses"
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Xem các lớp đang mở
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {myEnrollments.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-slate-200 bg-white p-6 flex flex-col justify-between shadow-xs hover:shadow-md transition"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700">
                    {item.course?.code}
                  </span>
                  <span className="text-xs text-slate-500">
                    Ghi danh: {formatDate(item.enrolledAt)}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-slate-900">
                  {item.course?.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Giảng viên: {item.course?.teacher?.fullName} •{' '}
                  {item.course?.category?.name}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs">
                  <div>
                    <p className="text-slate-500">Tài liệu</p>
                    <p className="font-bold text-slate-800 mt-0.5">
                      {item.completedMaterials?.length || 0}/{item.materialCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Bài tập</p>
                    <p className="font-bold text-slate-800 mt-0.5">
                      {item.submittedCount}/{item.assignmentCount}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Điểm TB</p>
                    <p className="font-bold text-emerald-700 mt-0.5">
                      {item.averageScore !== null ? item.averageScore : '—'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Tiến trình học tập</span>
                    <span className="font-bold text-slate-800">
                      {item.progressPercent}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-500 transition-all"
                      style={{ width: `${item.progressPercent}%` }}
                    />
                  </div>
                </div>

                <Link
                  to={`/courses/${item.course?._id}`}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Tiếp tục học <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
