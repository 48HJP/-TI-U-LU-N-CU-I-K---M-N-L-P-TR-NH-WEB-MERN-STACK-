import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Edit3, Trash2, ExternalLink } from 'lucide-react';
import { fetchCategories, fetchTeachingCourses } from '../store/courseSlice';
import { addToast } from '../store/toastSlice';
import api, { extractErrorMessage } from '../services/api';
import { CourseStatusBadge } from '../components/Badge';
import CourseFormModal from '../components/CourseFormModal';

export default function TeacherCoursesPage() {
  const dispatch = useDispatch();
  const { teachingCourses, categories, loading } = useSelector(
    (state) => state.courses
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchTeachingCourses());
  }, [dispatch]);

  const handleDelete = async (course) => {
    if (
      !window.confirm(
        `Bạn có chắc muốn xóa lớp "${course.title}" (${course.code})?`
      )
    ) {
      return;
    }
    try {
      const { data } = await api.delete(`/courses/${course._id}`);
      dispatch(addToast(data.message, 'success'));
      dispatch(fetchTeachingCourses());
    } catch (error) {
      dispatch(addToast(extractErrorMessage(error), 'error'));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Quản lý lớp học giảng dạy
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Tạo mới, cập nhật hoặc mở lớp học để quản lý tài liệu, bài tập và
            sinh viên.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingCourse(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm shrink-0"
        >
          <Plus className="h-4 w-4" /> Tạo khóa học mới
        </button>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Đang tải danh sách lớp học...
          </div>
        ) : teachingCourses.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-slate-600 font-medium">
              Bạn chưa tạo khóa học nào.
            </p>
            <button
              type="button"
              onClick={() => {
                setEditingCourse(null);
                setModalOpen(true);
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> Tạo lớp học đầu tiên
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Mã lớp</th>
                  <th className="py-3.5 px-4">Khóa học</th>
                  <th className="py-3.5 px-4">Danh mục</th>
                  <th className="py-3.5 px-4">Sĩ số</th>
                  <th className="py-3.5 px-4">Nội dung</th>
                  <th className="py-3.5 px-4">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teachingCourses.map((course) => (
                  <tr key={course._id} className="hover:bg-slate-50/70">
                    <td className="py-4 px-4 font-mono font-semibold text-indigo-600">
                      {course.code}
                    </td>
                    <td className="py-4 px-4">
                      <p className="font-semibold text-slate-900">
                        {course.title}
                      </p>
                      <p className="text-xs text-slate-500">{course.semester}</p>
                    </td>
                    <td className="py-4 px-4 text-slate-600">
                      {course.category?.name}
                    </td>
                    <td className="py-4 px-4 font-medium">
                      {course.enrollmentCount}/{course.maxStudents}
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-600">
                      {course.materialCount} tài liệu • {course.assignmentCount}{' '}
                      bài tập
                    </td>
                    <td className="py-4 px-4">
                      <CourseStatusBadge status={course.status} />
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/courses/${course._id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Chi tiết
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCourse(course);
                            setModalOpen(true);
                          }}
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100"
                          title="Chỉnh sửa"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(course)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Xóa"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CourseFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        categories={categories}
        editingCourse={editingCourse}
        onSaved={(_course, msg) => {
          dispatch(addToast(msg, 'success'));
          dispatch(fetchTeachingCourses());
        }}
        onError={(msg) => dispatch(addToast(msg, 'error'))}
      />
    </div>
  );
}
