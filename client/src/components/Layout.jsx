import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  FolderKanban,
  Award,
  Users,
  ShieldCheck,
  UserCircle,
  LogOut,
  Menu,
  X,
  Compass,
} from 'lucide-react';
import { logout } from '../store/authSlice';
import { clearToasts } from '../store/toastSlice';
import { RoleBadge } from './Badge';

function getNavItems(role) {
  const common = [
    { to: '/dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { to: '/courses', label: 'Danh mục khóa học', icon: Compass },
  ];

  if (role === 'student') {
    return [
      ...common,
      { to: '/my-courses', label: 'Lớp học của tôi', icon: BookOpen },
      { to: '/my-grades', label: 'Bảng điểm & Bài nộp', icon: Award },
    ];
  }

  if (role === 'teacher') {
    return [
      ...common,
      { to: '/teacher/courses', label: 'Quản lý lớp giảng dạy', icon: FolderKanban },
    ];
  }

  if (role === 'admin') {
    return [
      ...common,
      { to: '/admin/users', label: 'Quản lý người dùng', icon: Users },
      { to: '/admin/courses', label: 'Quản lý hệ thống khóa học', icon: ShieldCheck },
    ];
  }

  return common;
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const navItems = getNavItems(user?.role);

  const handleLogout = () => {
    dispatch(clearToasts());
    dispatch(logout());
    navigate('/login');
  };

  const navContent = (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-5 border-b border-slate-200">
        <Link to="/dashboard" className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="font-bold text-slate-900 text-lg tracking-tight">
              EduMERN
            </span>
            <p className="text-[11px] text-slate-500 -mt-1">Online Classroom</p>
          </div>
        </Link>
        <button
          type="button"
          className="lg:hidden rounded-lg p-1 text-slate-500 hover:bg-slate-100"
          onClick={() => setSidebarOpen(false)}
          aria-label="Đóng menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}

        <div className="pt-4 mt-4 border-t border-slate-200">
          <NavLink
            to="/profile"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <UserCircle className="h-4 w-4 shrink-0" />
            <span>Hồ sơ cá nhân</span>
          </NavLink>
        </div>
      </nav>

      <div className="p-4 border-t border-slate-200 bg-slate-50/70">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-10 w-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0">
            {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {user?.fullName}
            </p>
            <div className="mt-0.5">
              <RoleBadge role={user?.role} />
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition"
        >
          <LogOut className="h-4 w-4" />
          Đăng xuất
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full shadow-xl">
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Mở menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-slate-500 hidden sm:inline">
              Hệ thống Lớp học Trực tuyến — MERN Stack
            </span>
          </div>

          <div className="flex items-center gap-3">
            {user?.studentCode && (
              <span className="hidden sm:inline-flex text-xs font-mono bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                Mã: {user.studentCode}
              </span>
            )}
            <RoleBadge role={user?.role} />
            <Link
              to="/profile"
              className="text-sm font-semibold text-slate-800 hover:text-indigo-600 truncate max-w-[160px]"
            >
              {user?.fullName}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
