import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { GraduationCap, LogIn, Mail, Lock, Sparkles } from 'lucide-react';
import { clearAuthError, loginUser } from '../store/authSlice';
import { addToast } from '../store/toastSlice';

const DEMO_ACCOUNTS = [
  {
    label: 'Sinh viên Demo',
    email: 'student@classroom.edu.vn',
    password: 'Password@123',
    badge: 'Student',
    color: 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100',
  },
  {
    label: 'Giảng viên Demo',
    email: 'teacher@classroom.edu.vn',
    password: 'Password@123',
    badge: 'Teacher',
    color: 'border-indigo-200 bg-indigo-50 text-indigo-800 hover:bg-indigo-100',
  },
  {
    label: 'Quản trị Demo',
    email: 'admin@classroom.edu.vn',
    password: 'Password@123',
    badge: 'Admin',
    color: 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100',
  },
];

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
    return () => {
      dispatch(clearAuthError());
    };
  }, [user, navigate, dispatch]);

  const performLogin = async (loginEmail, loginPassword) => {
    const result = await dispatch(
      loginUser({ email: loginEmail, password: loginPassword })
    );
    if (loginUser.fulfilled.match(result)) {
      dispatch(
        addToast(`Chào mừng ${result.payload.user.fullName} đã trở lại!`, 'success')
      );
      navigate('/dashboard');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLogin(email, password);
  };

  const handleDemoLogin = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    performLogin(account.email, account.password);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2.5">
          <div className="h-11 w-11 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
            <GraduationCap className="h-6 w-6" />
          </div>
          <span className="text-2xl font-bold text-slate-900">EduMERN</span>
        </Link>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">
          Đăng nhập vào lớp học
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Sử dụng tài khoản của bạn hoặc chọn nhanh tài khoản demo bên dưới
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@classroom.edu.vn"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Mật khẩu
              </label>
              <div className="relative">
                <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition"
            >
              <LogIn className="h-4 w-4" />
              {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
              Đăng nhập nhanh tài khoản mẫu (Demo)
            </div>
            <div className="grid grid-cols-1 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={loading}
                  onClick={() => handleDemoLogin(acc)}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition ${acc.color}`}
                >
                  <span>
                    {acc.label} ({acc.email})
                  </span>
                  <span className="uppercase tracking-wide opacity-80">
                    {acc.badge}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-slate-600">
            Chưa có tài khoản?{' '}
            <Link
              to="/register"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
