import { useEffect, useState } from 'react';
import Modal from './Modal';
import api, { extractErrorMessage } from '../services/api';

const INITIAL_FORM = {
  title: '',
  code: '',
  description: '',
  category: '',
  semester: 'HK1 2026-2027',
  schedule: 'Thứ 2 - Thứ 4 (18:30 - 21:00)',
  status: 'open',
  coverColor: 'indigo',
  maxStudents: 60,
};

const COLOR_OPTIONS = [
  { value: 'indigo', label: 'Xanh chàm (Indigo)' },
  { value: 'emerald', label: 'Xanh ngọc (Emerald)' },
  { value: 'sky', label: 'Xanh dương (Sky)' },
  { value: 'violet', label: 'Tím (Violet)' },
  { value: 'amber', label: 'Cam vàng (Amber)' },
  { value: 'rose', label: 'Đỏ hồng (Rose)' },
];

export default function CourseFormModal({
  isOpen,
  onClose,
  categories,
  editingCourse,
  onSaved,
  onError,
}) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editingCourse) {
      setForm({
        title: editingCourse.title || '',
        code: editingCourse.code || '',
        description: editingCourse.description || '',
        category: editingCourse.category?._id || editingCourse.category || '',
        semester: editingCourse.semester || 'HK1 2026-2027',
        schedule: editingCourse.schedule || '',
        status: editingCourse.status || 'open',
        coverColor: editingCourse.coverColor || 'indigo',
        maxStudents: editingCourse.maxStudents || 60,
      });
    } else {
      setForm({
        ...INITIAL_FORM,
        category: categories[0]?._id || '',
      });
    }
  }, [editingCourse, categories, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        maxStudents: Number(form.maxStudents) || 60,
      };
      if (editingCourse) {
        const { data } = await api.put(`/courses/${editingCourse._id}`, payload);
        onSaved(data.data, 'Cập nhật khóa học thành công');
      } else {
        const { data } = await api.post('/courses', payload);
        onSaved(data.data, 'Tạo khóa học mới thành công');
      }
      onClose();
    } catch (error) {
      onError(extractErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingCourse ? 'Cập nhật thông tin khóa học' : 'Tạo khóa học mới'}
      subtitle="Nhập thông tin chi tiết lớp học để sinh viên có thể tìm kiếm và ghi danh."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tên khóa học *
            </label>
            <input
              type="text"
              name="title"
              required
              value={form.title}
              onChange={handleChange}
              placeholder="VD: Lập trình Web nâng cao với React & Node.js"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Mã lớp *
            </label>
            <input
              type="text"
              name="code"
              required
              value={form.code}
              onChange={handleChange}
              placeholder="VD: WEB-402"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm uppercase focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Mô tả khóa học *
          </label>
          <textarea
            name="description"
            required
            rows={3}
            value={form.description}
            onChange={handleChange}
            placeholder="Mục tiêu, nội dung chính và yêu cầu môn học..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Danh mục môn học *
            </label>
            <select
              name="category"
              required
              value={form.category}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="">-- Chọn danh mục --</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Học kỳ
            </label>
            <input
              type="text"
              name="semester"
              value={form.semester}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Lịch học dự kiến
            </label>
            <input
              type="text"
              name="schedule"
              value={form.schedule}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Sĩ số tối đa
            </label>
            <input
              type="number"
              name="maxStudents"
              min={1}
              max={500}
              value={form.maxStudents}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Trạng thái tuyển sinh
            </label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              <option value="open">Đang mở ghi danh</option>
              <option value="closed">Đóng ghi danh</option>
              <option value="archived">Lưu trữ</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Màu thẻ khóa học
            </label>
            <select
              name="coverColor"
              value={form.coverColor}
              onChange={handleChange}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            >
              {COLOR_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting
              ? 'Đang lưu...'
              : editingCourse
                ? 'Lưu thay đổi'
                : 'Tạo khóa học'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
