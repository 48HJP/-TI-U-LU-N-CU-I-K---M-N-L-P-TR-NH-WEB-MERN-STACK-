import { ExternalLink } from 'lucide-react';
import Modal from '../Modal';
import { toYoutubeEmbedUrl } from '../../utils/formatters';

export default function MaterialViewerModal({ material, onClose }) {
  if (!material) return null;

  const embedUrl =
    material.type === 'video' ? toYoutubeEmbedUrl(material.videoUrl) : null;

  return (
    <Modal
      isOpen={Boolean(material)}
      onClose={onClose}
      title={material.title}
      subtitle={material.description}
      maxWidth="max-w-3xl"
    >
      {material.type === 'video' ? (
        <div className="space-y-4">
          {embedUrl ? (
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-900 border border-slate-200">
              <iframe
                src={embedUrl}
                title={material.title}
                className="w-full h-full"
                allowFullScreen
              />
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
              <p className="text-sm text-slate-600 mb-3">
                Video được liên kết tại đường dẫn bên ngoài:
              </p>
              <a
                href={material.videoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Mở video bài giảng <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          )}
          <div className="text-right">
            <a
              href={material.videoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline"
            >
              Mở liên kết gốc trong tab mới <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      ) : (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 text-sm leading-relaxed text-slate-800 whitespace-pre-line">
          {material.content}
        </div>
      )}
    </Modal>
  );
}
