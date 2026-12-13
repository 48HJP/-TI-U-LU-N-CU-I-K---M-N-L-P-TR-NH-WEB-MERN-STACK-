import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  CheckCircle2,
  Circle,
  ClipboardList,
  Download,
  Edit3,
  FileText,
  PlayCircle,
  Plus,
  Trash2,
  Users,
  Video,
  Award,
} from 'lucide-react';
import {
  clearCurrentCourse,
  fetchCategories,
  fetchCourseAssignments,
  fetchCourseDetail,
  fetchCourseMaterials,
  fetchCourseStudents,
} from '../store/courseSlice';
import { addToast } from '../store/toastSlice';
import api, { extractErrorMessage, resolveFileUrl } from '../services/api';
import {
  COVER_GRADIENTS,
  formatDate,
  formatDateTime,
} from '../utils/formatters';
import { CourseStatusBadge, SubmissionStatusBadge } from '../components/Badge';
import CourseFormModal from '../components/CourseFormModal';
import MaterialModal from '../components/classroom/MaterialModal';
import MaterialViewerModal from '../components/classroom/MaterialViewerModal';
import AssignmentModal from '../components/classroom/AssignmentModal';
import SubmissionModal from '../components/classroom/SubmissionModal';
import GradingModal from '../components/classroom/GradingModal';

const MATERIAL_TYPE_META = {
  pdf: {
    label: 'Tài liệu PDF',
    icon: FileText,
    color: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  video: {
    label: 'Video bài giảng',
    icon: Video,
    color: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  reading: {
    label: 'Bài đọc',
    icon: BookOpen,
    color: 'bg-amber-50 text-amber-700 border-amber-200',
  },
};

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const {
    currentCourse,
    categories,
    materials,
    assignments,
    courseStudents,
    detailLoading,
  } = useSelector((state) => state.courses);

  const [activeTab, setActiveTab] = useState('materials');
  const [enrolling, setEnrolling] = useState(false);

  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [viewingMaterial, setViewingMaterial] = useState(null);

  const [assignmentModalOpen, setAssignmentModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [submittingAssignment, setSubmittingAssignment] = useState(null);
  const [gradingAssignment, setGradingAssignment] = useState(null);

  const loadClassroomData = useCallback(
    async (courseObj) => {
      if (!courseObj) return;
      if (courseObj.isManager || courseObj.isEnrolled) {
        dispatch(fetchCourseMaterials(id));
        dispatch(fetchCourseAssignments(id));
      }
      if (courseObj.isManager) {
        dispatch(fetchCourseStudents(id));
      }
    },
    [dispatch, id]
  );

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchCourseDetail(id)).then((res) => {
      if (fetchCourseDetail.fulfilled.match(res)) {
        loadClassroomData(res.payload);
      }
    });
    return () => {
      dispatch(clearCurrentCourse());
    };
  }, [dispatch, id, loadClassroomData]);

  const refreshAll = async () => {
    const res = await dispatch(fetchCourseDetail(id));
    if (fetchCourseDetail.fulfilled.match(res)) {
      loadClassroomData(res.payload);
    }
  };

  const handleEnroll = async () => {
    setEnrolling(true);
    try {
      const { data } = await api.post(`/courses/${id}/enroll`);
      dispatch(addToast(data.message, 'success'));
      await refreshAll();
    } catch (error) {
      dispatch(addToast(extractErrorMessage(error), 'error'));
    } finally {
      setEnrolling(false);
    }
  };

  const handleUnenroll = async () => {
    if (!window.confirm('Bạn có chắc muốn hủy ghi danh khỏi lớp học này?')) {
      return;
    }
    try {
      const { data } = await api.delete(`/courses/${id}/enroll`);
      dispatch(addToast(data.message, 'info'));
      await refreshAll();
    } catch (error) {
      dispatch(addToast(extractErrorMessage(error), 'error'));
    }
  };

  const handleDeleteCourse = async () => {
    if (
      !window.confirm(
        'Xóa khóa học sẽ xóa toàn bộ tài liệu, bài tập và bài nộp. Bạn chắc chắn chứ?'
      )
    ) {
      return;
    }
    try {
      const { data } = await api.delete(`/courses/${id}`);
      dispatch(addToast(data.message, 'success'));
      navigate('/courses');
    } catch (error) {
      dispatch(addToast(extractErrorMessage(error), 'error'));
    }
  };

  const handleToggleMaterialComplete = async (materialId) => {
    try {
      const { data } = await api.patch(
        `/enrollments/course/${id}/materials/${materialId}/complete`
      );
      dispatch(addToast(data.message, 'success'));
      await dispatch(fetchCourseDetail(id));
    } catch (error) {
      dispatch(addToast(extractErrorMessage(error), 'error'));
    }
  };

  const handleDeleteMaterial = async (materialId) => {
    if (!window.confirm('Bạn muốn xóa tài liệu này?')) return;
    try {
      const { data } = await api.delete(`/materials/${materialId}`);
      dispatch(addToast(data.message, 'success'));
      await refreshAll();
    } catch (error) {
      dispatch(addToast(extractErrorMessage(error), 'error'));
    }
  };

  const handleDeleteAssignment = async (assignmentId) => {
    if (!window.confirm('Xóa bài tập này cùng các bài nộp liên quan?')) return;
    try {
      const { data } = await api.delete(`/assignments/${assignmentId}`);
      dispatch(addToast(data.message, 'success'));
      await refreshAll();
    } catch (error) {
      dispatch(addToast(extractErrorMessage(error), 'error'));
    }
  };

  if (detailLoading && !currentCourse) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Đang tải thông tin lớp học...
      </div>
    );
  }

  if (!currentCourse) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-slate-700 font-medium">Không tìm thấy khóa học.</p>
        <Link
          to="/courses"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" /> Quay lại danh sách
        </Link>
      </div>
    );
  }

  const gradient =
    COVER_GRADIENTS[currentCourse.coverColor] || COVER_GRADIENTS.indigo;
  const completedIds = new Set(
    (currentCourse.myEnrollment?.completedMaterials || []).map((x) =>
      x.toString()
    )
  );
  const canViewContent = currentCourse.isManager || currentCourse.isEnrolled;

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="h-4 w-4" /> Quay lại danh mục khóa học
        </Link>
      </div>

      {/* Course Hero Banner */}
      <div
        className={`rounded-3xl bg-gradient-to-r ${gradient} p-6 sm:p-8 text-white shadow-lg`}
      >
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-white/20 px-3 py-1 text-xs font-bold tracking-wide">
                {currentCourse.code}
              </span>
              <span className="rounded-lg bg-white/15 px-3 py-1 text-xs font-medium">
                {currentCourse.category?.name}
              </span>
              <CourseStatusBadge status={currentCourse.status} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              {currentCourse.title}
            </h1>
            <p className="text-sm sm:text-base text-white/90 leading-relaxed">
              {currentCourse.description}
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-white/90">
              <span>
                Giảng viên:{' '}
                <strong className="text-white">
                  {currentCourse.teacher?.fullName}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {currentCourse.schedule} ({currentCourse.semester})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                {currentCourse.enrollmentCount}/{currentCourse.maxStudents} sinh
                viên
              </span>
            </div>
          </div>

          <div className="flex flex-wrap lg:flex-col gap-2.5 shrink-0">
            {currentCourse.isManager && (
              <>
                <button
                  type="button"
                  onClick={() => setCourseModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 shadow-sm"
                >
                  <Edit3 className="h-4 w-4" /> Chỉnh sửa lớp
                </button>
                <button
                  type="button"
                  onClick={handleDeleteCourse}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600/90 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700"
                >
                  <Trash2 className="h-4 w-4" /> Xóa khóa học
                </button>
              </>
            )}

            {user?.role === 'student' && !currentCourse.isEnrolled && (
              <button
                type="button"
                disabled={enrolling || currentCourse.status !== 'open'}
                onClick={handleEnroll}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 hover:bg-indigo-50 shadow-md disabled:opacity-60"
              >
                {enrolling
                  ? 'Đang ghi danh...'
                  : currentCourse.status === 'open'
                    ? 'Đăng ký tham gia lớp học'
                    : 'Lớp đã đóng ghi danh'}
              </button>
            )}

            {user?.role === 'student' && currentCourse.isEnrolled && (
              <div className="rounded-2xl bg-white/15 backdrop-blur-xs border border-white/25 p-4 min-w-[220px]">
                <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
                  <span>Tiến độ học tập</span>
                  <span>{currentCourse.myEnrollment?.progressPercent || 0}%</span>
                </div>
                <div className="h-2 rounded-full bg-white/25 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-300 transition-all"
                    style={{
                      width: `${currentCourse.myEnrollment?.progressPercent || 0}%`,
                    }}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleUnenroll}
                  className="mt-3 text-xs text-white/80 hover:text-white underline"
                >
                  Hủy ghi danh khóa học
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {!canViewContent ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center">
          <h2 className="text-lg font-bold text-amber-900">
            Bạn chưa ghi danh vào lớp học này
          </h2>
          <p className="mt-1 text-sm text-amber-800">
            Vui lòng nhấn &ldquo;Đăng ký tham gia lớp học&rdquo; ở phía trên để
            mở khóa toàn bộ bài giảng PDF, Video, Bài đọc và nộp bài tập.
          </p>
        </div>
      ) : (
        <>
          {/* Classroom Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={() => setActiveTab('materials')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === 'materials'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              Tài liệu &amp; Bài học ({materials.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('assignments')}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === 'assignments'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              Bài tập &amp; Chấm điểm ({assignments.length})
            </button>
            {currentCourse.isManager && (
              <button
                type="button"
                onClick={() => setActiveTab('students')}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  activeTab === 'students'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Users className="h-4 w-4" />
                Sinh viên lớp học ({courseStudents.length})
              </button>
            )}
          </div>

          {/* TAB 1: MATERIALS */}
          {activeTab === 'materials' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">
                  Nội dung bài giảng &amp; Tài liệu học tập
                </h2>
                {currentCourse.isManager && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMaterial(null);
                      setMaterialModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-4 w-4" /> Đăng tài liệu
                  </button>
                )}
              </div>

              {materials.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                  Giảng viên chưa đăng tải tài liệu nào cho lớp học này.
                </div>
              ) : (
                <div className="space-y-3">
                  {materials.map((mat) => {
                    const meta =
                      MATERIAL_TYPE_META[mat.type] || MATERIAL_TYPE_META.reading;
                    const Icon = meta.icon;
                    const isCompleted = completedIds.has(mat._id.toString());

                    return (
                      <div
                        key={mat._id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-indigo-200 transition"
                      >
                        <div className="flex items-start gap-4">
                          <div
                            className={`rounded-xl border p-3 shrink-0 ${meta.color}`}
                          >
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-xs font-semibold text-slate-400">
                                #{mat.order}
                              </span>
                              <span
                                className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.color}`}
                              >
                                {meta.label}
                              </span>
                              <span className="text-xs text-slate-400">
                                • {formatDate(mat.createdAt)}
                              </span>
                            </div>
                            <h3 className="mt-1 font-bold text-slate-900">
                              {mat.title}
                            </h3>
                            {mat.description && (
                              <p className="mt-0.5 text-sm text-slate-500">
                                {mat.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {mat.type === 'pdf' && mat.fileUrl && (
                            <a
                              href={resolveFileUrl(mat.fileUrl)}
                              target="_blank"
                              rel="noreferrer"
                              download={mat.fileName || true}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                            >
                              <Download className="h-4 w-4" /> Tải PDF
                            </a>
                          )}

                          {(mat.type === 'video' || mat.type === 'reading') && (
                            <button
                              type="button"
                              onClick={() => setViewingMaterial(mat)}
                              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                            >
                              {mat.type === 'video' ? (
                                <>
                                  <PlayCircle className="h-4 w-4" /> Xem Video
                                </>
                              ) : (
                                <>
                                  <BookOpen className="h-4 w-4" /> Đọc bài
                                </>
                              )}
                            </button>
                          )}

                          {user?.role === 'student' && currentCourse.isEnrolled && (
                            <button
                              type="button"
                              onClick={() => handleToggleMaterialComplete(mat._id)}
                              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                                isCompleted
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                              }`}
                            >
                              {isCompleted ? (
                                <>
                                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                  Đã hoàn thành
                                </>
                              ) : (
                                <>
                                  <Circle className="h-4 w-4 text-slate-400" />
                                  Đánh dấu xong
                                </>
                              )}
                            </button>
                          )}

                          {currentCourse.isManager && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMaterial(mat);
                                  setMaterialModalOpen(true);
                                }}
                                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                                title="Sửa tài liệu"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMaterial(mat._id)}
                                className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                                title="Xóa tài liệu"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ASSIGNMENTS */}
          {activeTab === 'assignments' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">
                  Danh sách Bài tập &amp; Nộp bài
                </h2>
                {currentCourse.isManager && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAssignment(null);
                      setAssignmentModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-4 w-4" /> Tạo bài tập
                  </button>
                )}
              </div>

              {assignments.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
                  Chưa có bài tập nào được giao trong lớp học này.
                </div>
              ) : (
                <div className="space-y-4">
                  {assignments.map((assign) => {
                    const sub = assign.mySubmission;
                    return (
                      <div
                        key={assign._id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-bold text-slate-900">
                                {assign.title}
                              </h3>
                              {user?.role === 'student' && (
                                <SubmissionStatusBadge status={sub?.status} />
                              )}
                            </div>
                            <p className="mt-1 text-sm text-slate-600 whitespace-pre-line">
                              {assign.description}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                              <span>
                                Hạn nộp:{' '}
                                <strong className="text-slate-700">
                                  {formatDateTime(assign.dueDate)}
                                </strong>
                              </span>
                              <span>
                                Điểm tối đa:{' '}
                                <strong className="text-slate-700">
                                  {assign.maxScore}
                                </strong>
                              </span>
                              {assign.attachmentUrl && (
                                <a
                                  href={resolveFileUrl(assign.attachmentUrl)}
                                  target="_blank"
                                  rel="noreferrer"
                                  download
                                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:underline"
                                >
                                  <Download className="h-3.5 w-3.5" />
                                  {assign.attachmentName || 'Tải tệp đề bài'}
                                </a>
                              )}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {user?.role === 'student' &&
                              currentCourse.isEnrolled && (
                                <button
                                  type="button"
                                  disabled={sub?.status === 'graded'}
                                  onClick={() => setSubmittingAssignment(assign)}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                                >
                                  {sub?.status === 'graded'
                                    ? 'Đã khóa (đã chấm)'
                                    : sub
                                      ? 'Cập nhật bài nộp'
                                      : 'Nộp bài tập'}
                                </button>
                              )}

                            {currentCourse.isManager && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setGradingAssignment(assign)}
                                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                                >
                                  <Award className="h-4 w-4" />
                                  Chấm bài ({assign.submissionCount || 0})
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingAssignment(assign);
                                    setAssignmentModalOpen(true);
                                  }}
                                  className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                                >
                                  <Edit3 className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteAssignment(assign._id)}
                                  className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {user?.role === 'student' && sub && (
                          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-sm space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs text-slate-500">
                                Đã nộp lúc {formatDateTime(sub.submittedAt)}
                              </span>
                              {sub.status === 'graded' && (
                                <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
                                  Điểm: {sub.score} / {assign.maxScore}
                                </span>
                              )}
                            </div>
                            {sub.textContent && (
                              <p className="text-slate-700 text-xs">
                                <strong>Nội dung đã nộp:</strong> {sub.textContent}
                              </p>
                            )}
                            {sub.fileUrl && (
                              <a
                                href={resolveFileUrl(sub.fileUrl)}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                              >
                                <Download className="h-3.5 w-3.5" />
                                Tệp đã nộp: {sub.fileName}
                              </a>
                            )}
                            {sub.feedback && (
                              <p className="mt-1 rounded-lg bg-emerald-50 border border-emerald-100 px-3 py-2 text-xs text-emerald-900">
                                <strong>Nhận xét giảng viên:</strong>{' '}
                                {sub.feedback}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: ENROLLED STUDENTS (TEACHER/ADMIN) */}
          {activeTab === 'students' && currentCourse.isManager && (
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="text-lg font-bold text-slate-900">
                  Danh sách Sinh viên đã ghi danh ({courseStudents.length})
                </h2>
              </div>

              {courseStudents.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  Chưa có sinh viên nào ghi danh vào lớp học này.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="py-3 px-4">MSSV</th>
                        <th className="py-3 px-4">Họ và tên</th>
                        <th className="py-3 px-4">Email</th>
                        <th className="py-3 px-4">Ngày ghi danh</th>
                        <th className="py-3 px-4">Tiến độ học tập</th>
                        <th className="py-3 px-4">Bài nộp / Điểm TB</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {courseStudents.map((item) => (
                        <tr key={item.enrollmentId} className="hover:bg-slate-50">
                          <td className="py-3.5 px-4 font-mono text-xs text-slate-600">
                            {item.student.studentCode || '—'}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-slate-900">
                            {item.student.fullName}
                          </td>
                          <td className="py-3.5 px-4 text-slate-600">
                            {item.student.email}
                          </td>
                          <td className="py-3.5 px-4 text-slate-500">
                            {formatDate(item.enrolledAt)}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-2 min-w-[140px]">
                              <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-emerald-500"
                                  style={{ width: `${item.progressPercent}%` }}
                                />
                              </div>
                              <span className="text-xs font-semibold text-slate-700">
                                {item.progressPercent}%
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-700">
                            {item.submittedCount} bài nộp
                            {item.averageScore !== null
                              ? ` • TB: ${item.averageScore}`
                              : ''}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Modals */}
      <CourseFormModal
        isOpen={courseModalOpen}
        onClose={() => setCourseModalOpen(false)}
        categories={categories}
        editingCourse={currentCourse}
        onSaved={(_course, msg) => {
          dispatch(addToast(msg, 'success'));
          refreshAll();
        }}
        onError={(msg) => dispatch(addToast(msg, 'error'))}
      />

      <MaterialModal
        isOpen={materialModalOpen}
        onClose={() => setMaterialModalOpen(false)}
        courseId={id}
        editingMaterial={editingMaterial}
        defaultOrder={materials.length + 1}
        onSaved={(msg) => {
          dispatch(addToast(msg, 'success'));
          refreshAll();
        }}
        onError={(msg) => dispatch(addToast(msg, 'error'))}
      />

      <MaterialViewerModal
        material={viewingMaterial}
        onClose={() => setViewingMaterial(null)}
      />

      <AssignmentModal
        isOpen={assignmentModalOpen}
        onClose={() => setAssignmentModalOpen(false)}
        courseId={id}
        editingAssignment={editingAssignment}
        onSaved={(msg) => {
          dispatch(addToast(msg, 'success'));
          refreshAll();
        }}
        onError={(msg) => dispatch(addToast(msg, 'error'))}
      />

      <SubmissionModal
        assignment={submittingAssignment}
        onClose={() => setSubmittingAssignment(null)}
        onSubmitted={(msg) => {
          dispatch(addToast(msg, 'success'));
          refreshAll();
        }}
        onError={(msg) => dispatch(addToast(msg, 'error'))}
      />

      <GradingModal
        assignment={gradingAssignment}
        onClose={() => setGradingAssignment(null)}
        onGraded={(msg) => {
          dispatch(addToast(msg, 'success'));
          refreshAll();
        }}
        onError={(msg) => dispatch(addToast(msg, 'error'))}
      />
    </div>
  );
}
