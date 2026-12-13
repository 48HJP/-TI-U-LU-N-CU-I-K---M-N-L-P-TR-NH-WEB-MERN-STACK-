import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { removeToast } from '../store/toastSlice';

function ToastItem({ item, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => onClose(item.id), 4000);
    return () => clearTimeout(timer);
  }, [item.id, onClose]);

  const styles = {
    success: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    error: 'bg-rose-50 border-rose-200 text-rose-900',
    info: 'bg-sky-50 border-sky-200 text-sky-900',
  };

  const icons = {
    success: <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />,
    error: <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />,
    info: <Info className="h-5 w-5 text-sky-600 shrink-0" />,
  };

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur-sm transition-all ${
        styles[item.type] || styles.info
      }`}
      role="alert"
    >
      {icons[item.type] || icons.info}
      <p className="text-sm font-medium leading-snug flex-1">{item.message}</p>
      <button
        type="button"
        onClick={() => onClose(item.id)}
        className="text-slate-400 hover:text-slate-600"
        aria-label="Đóng thông báo"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function ToastContainer() {
  const dispatch = useDispatch();
  const items = useSelector((state) => state.toast.items);

  if (items.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0">
      {items.map((item) => (
        <ToastItem
          key={item.id}
          item={item}
          onClose={(id) => dispatch(removeToast(id))}
        />
      ))}
    </div>
  );
}
