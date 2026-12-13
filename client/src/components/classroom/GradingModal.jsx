import { useEffect, useState } from 'react';
import { Download, CheckCircle2 } from 'lucide-react';
import Modal from '../Modal';
import api, { extractErrorMessage, resolveFileUrl } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import { SubmissionStatusBadge } from '../Badge';

export default function GradingModal({
  assignment,
  onClose,
  onGraded,
  onError,
}) {
  const [loading, setLoading] = useState(false);
  const [submissions, setSubmissions] = useState([]);
  const [missingStudents, setMissingStudents] = useState([]);
  const [drafts, setDrafts] = useState({});
  const [savingId, setSavingId] = useState(null);

  const loadData = async (assignmentId) => {
    setLoading(true);
    try {
      const { data } = await api.get(
        `/assignments/${assignmentId}/submissions`
      );
      const list = data.data.submissions || [];
      setSubmissions(list);
      setMissingStudents(data.data.missingStudents || []);

      const initialDrafts = {};
      list.forEach((s) => {
        initialDrafts[s._id] = {
          score: s.score ?? '',
          feedback: s.feedback ?? '',
        };
      });
      setDrafts(initialDrafts);
    } catch (error) {
      onError(extractErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (assignment) {
      loadData(assignment._id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignment]);

  if (!assignment) return null;

  const handleGrade = async (submissionId) => {
    const draft = drafts[submissionId] || {};
    setSavingId(submissionId);
    try {
      const { data } = await api.patch(`/submissions/${submissionId}/grade`, {
        score: draft.score,
        feedback: draft.feedback,
      });
      setSubmissions((prev) =>
        prev.map((s) => (s._id === submissionId ? data.data : s))
      );
      onGraded(data.message);
    } catch (error) {
      onError(extractErrorMessage(error));
    } finally {
      setSavingId(null);
    }
  };

  return (
    <Modal
      isOpen={Boolean(assignment)}
      onClose={onClose}
      title={`Chấm điểm: ${assignment.title}`}
      subtitle={`Thang điểm tối đa: ${assignment.maxScore} • Đã nộp: ${submissions.length} • Chưa nộp: ${missingStudents.length}`}
      maxWidth="max-w-4xl"
    >
      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">
          Đang tải danh sách bài nộp...
        </div>
      ) : (
        <div className="space-y-6">
          {submissions.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
              Chưa có sinh viên nào nộp bài cho bài tập này.
            </div>
          ) : (
            <div className="space-y-4">
              {submissions.map((sub) => {
                const draft = drafts[sub._id] || { score: '', feedback: '' };
                return (
                  <div
                    key={sub._id}
                    className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-slate-900">
                          {sub.student?.fullName}{' '}
                          {sub.student?.studentCode && (
                            <span className="text-xs font-mono text-slate-500">
                              ({sub.student.studentCode})
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">
                          {sub.student?.email} • Nộp lúc{' '}
                          {formatDateTime(sub.submittedAt)}
                        </p>
                      </div>
                      <SubmissionStatusBadge status={sub.status} />
                    </div>

                    {sub.textContent && (
                      <div className="rounded-xl bg-white border border-slate-200 p-3 text-sm text-slate-700 whitespace-pre-line">
                        {sub.textContent}
                      </div>
                    )}

                    {sub.fileUrl && (
                      <div>
                        <a
                          href={resolveFileUrl(sub.fileUrl)}
                          target="_blank"
                          rel="noreferrer"
                          download
                          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Tải tệp bài làm: {sub.fileName || 'Tệp đính kèm'}
                        </a>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-slate-200/80 items-end">
                      <div className="sm:col-span-3">
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Điểm (0 - {assignment.maxScore})
                        </label>
                        <input
                          type="number"
                          step="0.25"
                          min={0}
                          max={assignment.maxScore}
                          value={draft.score}
                          onChange={(e) =>
                            setDrafts((p) => ({
                              ...p,
                              [sub._id]: { ...draft, score: e.target.value },
                            }))
                          }
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-6">
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Nhận xét của giảng viên
                        </label>
                        <input
                          type="text"
                          value={draft.feedback}
                          onChange={(e) =>
                            setDrafts((p) => ({
                              ...p,
                              [sub._id]: { ...draft, feedback: e.target.value },
                            }))
                          }
                          placeholder="Góp ý chi tiết cho sinh viên..."
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <button
                          type="button"
                          disabled={savingId === sub._id}
                          onClick={() => handleGrade(sub._id)}
                          className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                          {savingId === sub._id ? 'Đang lưu...' : 'Lưu điểm'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {missingStudents.length > 0 && (
            <div className="pt-4 border-t border-slate-200">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                Sinh viên chưa nộp bài ({missingStudents.length})
              </h4>
              <div className="flex flex-wrap gap-2">
                {missingStudents.map((st) => (
                  <span
                    key={st._id}
                    className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
                  >
                    {st.fullName} {st.studentCode ? `(${st.studentCode})` : ''}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
