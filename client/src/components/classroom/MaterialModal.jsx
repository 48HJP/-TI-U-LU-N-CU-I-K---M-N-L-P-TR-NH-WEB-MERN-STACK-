import { useEffect, useState } from 'react';
import Modal from '../Modal';
import api, { extractErrorMessage } from '../../services/api';

const INITIAL = {
  title: '',
  description: '',
  type: 'pdf',
  videoUrl: '',
  content: '',
  order: 1,
};

export default function MaterialModal({
  isOpen,
  onClose,
  courseId,
  editingMaterial,
  defaultOrder = 1,
  onSaved,
  onError,
}) {
  const [form, setForm] = useState(INITIAL);
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setFile(null);
    if (editingMaterial) {
      setForm({
        title: editingMaterial.title || '',
        description: editingMaterial.description || '',
        type: editingMaterial.type || 'pdf',
        videoUrl: editingMaterial.videoUrl || '',
        content: editingMaterial.content || '',
        order: editingMaterial.order || 1,
      });
    } else {
      setForm({ ...INITIAL, order: defaultOrder });
    }
  }, [editingMaterial, defaultOrder, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('type', form.type);
      formData.append('order', String(form.order || 1));

      if (form.type === 'pdf' && file) {
        formData.append('file', file);
      } else if (form.type === 'video') {
        formData.append('videoUrl', form.videoUrl);
      } else if (form.type === 'reading') {
        formData.append('content', form.content);
      }

      if (editingMaterial) {
        const { data } = await api.put(
          `/materials/${editingMaterial._id}`,
          formData
        );
        onSaved(data.message);
      } else {
        const { data } = await api.post(
          `/courses/${courseId}/materials`,
          formData
        );
        onSaved(data.message);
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
      title={editingMaterial ? 'Cập nhật tài liệu' : 'Đăng tải tài liệu mới'}
      subtitle="Hỗ trợ tệp PDF/Tài liệu, Video bài giảng (URL) hoặc Bài đọc trực tuyến."
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-3">
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tiêu đề tài liệu *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="VD: Slide Chương 2 - Kiến trúc RESTful API"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Thứ tự
            </label>
            <input
              type="number"
              min={1}
              value={form.order}
              onChange={(e) => setForm((p) => ({ ...p, order: e.target.value }))}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Loại tài liệu *
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'pdf', label: 'Tệp PDF / Slide' },
              { id: 'video', label: 'Video Link' },
              { id: 'reading', label: 'Bài đọc' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setForm((p) => ({ ...p, type: opt.id }))}
                className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                  form.type === opt.id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Mô tả ngắn
          </label>
          <input
            type="text"
            value={form.description}
            onChange={(e) =>
              setForm((p) => ({ ...p, description: e.target.value }))
            }
            placeholder="Tóm tắt nội dung tài liệu..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        {form.type === 'pdf' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Tệp đính kèm (.pdf, .docx, .pptx, .zip){' '}
              {editingMaterial?.fileName ? `(Hiện tại: ${editingMaterial.fileName})` : '*'}
            </label>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.zip"
              required={!editingMaterial}
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700"
            />
          </div>
        )}

        {form.type === 'video' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Đường dẫn Video (YouTube / URL) *
            </label>
            <input
              type="url"
              required
              value={form.videoUrl}
              onChange={(e) =>
                setForm((p) => ({ ...p, videoUrl: e.target.value }))
              }
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        )}

        {form.type === 'reading' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Nội dung bài đọc *
            </label>
            <textarea
              required
              rows={6}
              value={form.content}
              onChange={(e) =>
                setForm((p) => ({ ...p, content: e.target.value }))
              }
              placeholder="Nhập nội dung chi tiết bài đọc..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        )}

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Hủy
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? 'Đang lưu...' : 'Lưu tài liệu'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
