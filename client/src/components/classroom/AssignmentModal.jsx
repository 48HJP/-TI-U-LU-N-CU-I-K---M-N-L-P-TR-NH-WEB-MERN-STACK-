import { useEffect, useState } from 'react';
import Modal from '../Modal';
import api, { extractErrorMessage } from '../../services/api';
import { toInputDateTimeLocal } from '../../utils/formatters';

export default function AssignmentModal({
  isOpen,
  onClose,
  courseId,
  editingAssignment,
  onSaved,
  onError,
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [maxScore, setMaxScore] = useState(10);
  const [attachment, setAttachment] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setAttachment(null);
    if (editingAssignment) {
      setTitle(editingAssignment.title || '');
      setDescription(editingAssignment.description || '');
      setDueDate(toInputDateTimeLocal(editingAssignment.dueDate));
      setMaxScore(editingAssignment.maxScore || 10);
    } else {
      const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      setTitle('');
      setDescription('');
      setDueDate(toInputDateTimeLocal(nextWeek));
      setMaxScore(10);
    }
  }, [editingAssignment, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('dueDate', new Date(dueDate).toISOString());
      formData.append('maxScore', String(maxScore));
      if (attachment) {
        formData.append('attachment', attachment);
      }

      if (editingAssignment) {
        const { data } = await api.put(
          `/assignments/${editingAssignment._id}`,
          formData
        );
        onSaved(data.message);
      } else {
        const { data } = await api.post(
          `/courses/${courseId}/assignments`,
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
      title={editingAssignment ? 'Chỉnh sửa bài tập' : 'Giao bài tập mới'}
      subtitle="Thiết lập yêu cầu, hạn nộp và thang điểm cho sinh viên."
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Tiêu đề bài tập *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="VD: Bài tập tuần 3 - Xây dựng CRUD API"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Mô tả yêu cầu *
          </label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Hướng dẫn chi tiết nội dung sinh viên cần thực hiện..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Hạn nộp bài *
            </label>
            <input
              type="datetime-local"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Điểm tối đa *
            </label>
            <input
              type="number"
              required
              min={1}
              max={100}
              value={maxScore}
              onChange={(e) => setMaxScore(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Tệp đề bài đính kèm (tùy chọn)
          </label>
          <input
            type="file"
            accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.zip"
            onChange={(e) => setAttachment(e.target.files?.[0] || null)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-indigo-700"
          />
        </div>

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
            {submitting ? 'Đang lưu...' : 'Lưu bài tập'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
