import { useEffect, useState } from 'react';
import Modal from '../Modal';
import api, { extractErrorMessage } from '../../services/api';

export default function SubmissionModal({
  assignment,
  onClose,
  onSubmitted,
  onError,
}) {
  const [textContent, setTextContent] = useState('');
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setFile(null);
    setTextContent(assignment?.mySubmission?.textContent || '');
  }, [assignment]);

  if (!assignment) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('textContent', textContent);
      if (file) {
        formData.append('file', file);
      }
      const { data } = await api.post(
        `/assignments/${assignment._id}/submit`,
        formData
      );
      onSubmitted(data.message);
      onClose();
    } catch (error) {
      onError(extractErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(assignment)}
      onClose={onClose}
      title={`Nộp bài: ${assignment.title}`}
      subtitle={`Điểm tối đa: ${assignment.maxScore} • Nhập nội dung trực tiếp hoặc đính kèm tệp bài làm.`}
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Nội dung bài làm (Văn bản / Link GitHub / Ghi chú)
          </label>
          <textarea
            rows={5}
            value={textContent}
            onChange={(e) => setTextContent(e.target.value)}
            placeholder="Nhập câu trả lời hoặc mô tả bài làm của bạn..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Tệp bài làm (.pdf, .docx, .zip, .png, .jpg)
            {assignment.mySubmission?.fileName
              ? ` — Đã nộp: ${assignment.mySubmission.fileName}`
              : ''}
          </label>
          <input
            type="file"
            accept=".pdf,.doc,.docx,.txt,.zip,.rar,.png,.jpg,.jpeg"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-700"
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
            className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {submitting
              ? 'Đang gửi...'
              : assignment.mySubmission
                ? 'Cập nhật bài nộp'
                : 'Nộp bài ngay'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
