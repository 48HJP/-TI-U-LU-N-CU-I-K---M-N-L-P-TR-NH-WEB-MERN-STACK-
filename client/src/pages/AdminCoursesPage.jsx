import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Trash2, ExternalLink, FolderPlus } from 'lucide-react';
import { fetchAdminCourses } from '../store/adminSlice';
import { fetchCategories } from '../store/courseSlice';
import { addToast } from '../store/toastSlice';
import api, { extractErrorMessage } from '../services/api';

export default function AdminCoursesPage() {
  const dispatch = useDispatch();
  const { courses, loading } = useSelector((state) => state.admin);
  const { categories } = useSelector((state) => state.courses);

  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [creatingCat, setCreatingCat] = useState(false);

  const loadAll = () => {
    dispatch(fetchAdminCourses());
    dispatch(fetchCategories());
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStatusChange = async (courseId, status) => {
    try {
      const { data } = await api.patch(`/admin/courses/${courseId}/status`, {
        status,
      });
      dispatch(addToast(data.message, 'success'));
      dispatch(fetchAdminCourses());
    } catch (error) {
      dispatch(addToast(extractErrorMessage(error), 'error'));
    }
  };

  const handleDeleteCourse = async (course) => {
    if (!window.confirm(`Xóa khóa học "${course.title}" (${course.code})?`)) {
      return;
    }
    try {
      const { data } = await api.delete(`/courses/${course._id}`);
      dispatch(addToast(data.message, 'success'));
      dispatch(fetchAdminCourses());
    } catch (error) {
      dispatch(addToast(extractErrorMessage(error), 'error'));
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setCreatingCat(true);
    try {
      const { data } = await api.post('/admin/categories', {
        name: catName,
        description: catDesc,
      });
      dispatch(addToast(data.message, 'success'));
      setCatName('');
      setCatDesc('');
      dispatch(fetchCategories());
    } catch (error) {
      dispatch(addToast(extractErrorMessage(error), 'error'));
    } finally {
      setCreatingCat(false);
    }
  };

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Xóa danh mục "${category.name}"?`)) return;
    try {
      const { data } = await api.delete(`/admin/categories/${category._id}`);
      dispatch(addToast(data.message, 'success'));
      dispatch(fetchCategories());
    } catch (error) {
      dispatch(addToast(extractErrorMessage(error), 'error'));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Quản lý Danh mục &amp; Khóa học toàn hệ thống
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Điều phối các danh mục môn học và kiểm duyệt trạng thái lớp học trên
          nền tảng.
        </p>
      </div>

      {/* Category Management */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
        <div className="flex items-center gap-2">
          <FolderPlus className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-bold text-slate-900">
            Quản lý Danh mục môn học ({categories.length})
          </h2>
        </div>

        <form
          onSubmit={handleCreateCategory}
          className="grid grid-cols-1 sm:grid-cols-12 gap-3"
        >
          <input
            type="text"
            required
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
            placeholder="Tên danh mục mới (VD: Phát triển Di động)"
            className="sm:col-span-4 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="text"
            value={catDesc}
            onChange={(e) => setCatDesc(e.target.value)}
            placeholder="Mô tả ngắn (tùy chọn)"
            className="sm:col-span-6 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={creatingCat}
            className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" /> Thêm mới
          </button>
        </form>

        <div className="flex flex-wrap gap-2 pt-2">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
            >
              <span>{cat.name}</span>
              <button
                type="button"
                onClick={() => handleDeleteCategory(cat)}
                className="text-slate-400 hover:text-rose-600"
                title="Xóa danh mục"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* All Courses Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-900">
            Tất cả khóa học trên hệ thống ({courses.length})
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Đang tải khóa học...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3.5 px-4">Mã lớp</th>
                  <th className="py-3.5 px-4">Tên khóa học</th>
                  <th className="py-3.5 px-4">Giảng viên</th>
                  <th className="py-3.5 px-4">Danh mục</th>
                  <th className="py-3.5 px-4">Sĩ số</th>
                  <th className="py-3.5 px-4">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {courses.map((c) => (
                  <tr key={c._id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-mono font-semibold text-indigo-600">
                      {c.code}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {c.title}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {c.teacher?.fullName}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {c.category?.name}
                    </td>
                    <td className="py-3.5 px-4">
                      {c.enrollmentCount}/{c.maxStudents}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={c.status}
                        onChange={(e) =>
                          handleStatusChange(c._id, e.target.value)
                        }
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium bg-white"
                      >
                        <option value="open">Đang mở</option>
                        <option value="closed">Đóng ghi danh</option>
                        <option value="archived">Lưu trữ</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/courses/${c._id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <ExternalLink className="h-3.5 w-3.5" /> Xem lớp
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(c)}
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Xóa khóa học"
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
    </div>
  );
}
