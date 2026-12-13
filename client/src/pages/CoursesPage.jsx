import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Search, Plus, Filter } from 'lucide-react';
import { fetchCategories, fetchCourses } from '../store/courseSlice';
import { addToast } from '../store/toastSlice';
import api, { extractErrorMessage } from '../services/api';
import CourseCard from '../components/CourseCard';
import CourseFormModal from '../components/CourseFormModal';

export default function CoursesPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { courses, categories, loading } = useSelector((state) => state.courses);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [enrollingId, setEnrollingId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const canCreateCourse = user?.role === 'teacher' || user?.role === 'admin';

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (selectedCategory) params.category = selectedCategory;
    if (statusFilter) params.status = statusFilter;
    dispatch(fetchCourses(params));
  }, [dispatch, search, selectedCategory, statusFilter]);

  const handleEnroll = async (courseId) => {
    setEnrollingId(courseId);
    try {
      const { data } = await api.post(`/courses/${courseId}/enroll`);
      dispatch(addToast(data.message, 'success'));
      dispatch(
        fetchCourses({
          ...(search.trim() ? { search: search.trim() } : {}),
          ...(selectedCategory ? { category: selectedCategory } : {}),
          ...(statusFilter ? { status: statusFilter } : {}),
        })
      );
    } catch (error) {
      dispatch(addToast(extractErrorMessage(error), 'error'));
    } finally {
      setEnrollingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Danh mục Khóa học trực tuyến
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Tìm kiếm, lọc theo chuyên ngành và tham gia các lớp học đang mở.
          </p>
        </div>

        {canCreateCourse && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 shadow-sm transition shrink-0"
          >
            <Plus className="h-4 w-4" />
            Tạo khóa học mới
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên khóa học, mã lớp (VD: WEB-401)..."
            className="w-full rounded-xl border border-slate-200 pl-10 pr-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-nowrap gap-3">
          <div className="relative sm:w-52">
            <Filter className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2.5 text-sm bg-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="">Tất cả danh mục</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm bg-white focus:border-indigo-500 focus:outline-none"
          >
            <option value="">Mọi trạng thái</option>
            <option value="open">Đang mở ghi danh</option>
            <option value="closed">Đã đóng ghi danh</option>
          </select>
        </div>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-80 rounded-2xl bg-white border border-slate-200 animate-pulse"
            />
          ))}
        </div>
      ) : courses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-slate-600 font-medium">
            Không tìm thấy khóa học phù hợp với bộ lọc hiện tại.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <CourseCard
              key={course._id}
              course={course}
              userRole={user?.role}
              onEnroll={handleEnroll}
              enrollingId={enrollingId}
            />
          ))}
        </div>
      )}

      <CourseFormModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        categories={categories}
        editingCourse={null}
        onSaved={(_course, msg) => {
          dispatch(addToast(msg, 'success'));
          dispatch(fetchCourses());
        }}
        onError={(msg) => dispatch(addToast(msg, 'error'))}
      />
    </div>
  );
}
