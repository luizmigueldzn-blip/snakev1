import React, { useRef } from 'react';
import { Upload, X, Image as Img, Film, FileAudio } from 'lucide-react';

interface MediaUploaderProps {
  mediaUrl: string;
  setMediaUrl: (url: string) => void;
  mediaFile: File | null;
  setMediaFile: (f: File | null) => void;
}

function fileIcon(file: File) {
  if (file.type.startsWith('video')) return <Film className="w-4 h-4" />;
  if (file.type.startsWith('audio')) return <FileAudio className="w-4 h-4" />;
  return <Img className="w-4 h-4" />;
}

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const MediaUploader: React.FC<MediaUploaderProps> = ({
  mediaUrl,
  setMediaUrl,
  mediaFile,
  setMediaFile,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (files: FileList | null) => {
    if (files && files[0]) {
      setMediaFile(files[0]);
      setMediaUrl('');
    }
  };

  const clear = () => {
    setMediaFile(null);
    setMediaUrl('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const hasMedia = Boolean(mediaFile || mediaUrl.trim());

  return (
    <div className="sc-card p-5 flex flex-col justify-between h-full space-y-3.5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="sc-icon">
            <Upload className="w-3.5 h-3.5" />
          </div>
          <h3 className="text-[13px] font-bold text-[var(--text-primary)]">
            Mídia <span className="text-[var(--text-muted)] font-normal">(Opcional)</span>
          </h3>
        </div>
        {hasMedia && (
          <button
            onClick={clear}
            className="flex items-center gap-1 text-[11px] text-red-400 hover:text-red-300 font-semibold cursor-pointer transition-colors"
          >
            <X className="w-3 h-3" />
            Remover
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2.5 flex-1">
        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*,audio/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files)}
        />

        {mediaFile ? (
          /* File preview */
          <div className="sc-card-inner p-3.5 flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[var(--green-dim)] border border-[var(--green-border)] text-[var(--green)] flex items-center justify-center shrink-0">
              {fileIcon(mediaFile)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[12px] font-bold text-[var(--text-primary)] truncate">{mediaFile.name}</p>
              <p className="text-[10px] text-[var(--text-secondary)]">{formatSize(mediaFile.size)} · Pronto para envio</p>
            </div>
            <button onClick={clear} className="p-1 text-[var(--text-secondary)] hover:text-red-400 cursor-pointer transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          /* Dropzone */
          <div
            onClick={() => inputRef.current?.click()}
            onDrop={(e) => { e.preventDefault(); handleFile(e.dataTransfer.files); }}
            onDragOver={(e) => e.preventDefault()}
            className="sc-card-inner border-2 border-dashed border-[var(--border-strong)] hover:border-[var(--green)] p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all space-y-2 flex-1 group min-h-[110px]"
          >
            <div className="w-10 h-10 rounded-2xl bg-[var(--input-bg)] group-hover:bg-[var(--green-dim)] flex items-center justify-center text-[var(--text-secondary)] group-hover:text-[var(--green)] transition-colors">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[12px] font-bold text-[var(--text-primary)]">Clique para adicionar mídia</p>
              <p className="text-[10px] text-[var(--text-secondary)] mt-0.5">Imagem [10MB] · Vídeo/Áudio [50MB]</p>
            </div>
          </div>
        )}

        {/* URL input */}
        <div className="space-y-1">
          <label className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-[0.08em] block">
            Ou cole a URL direta da mídia
          </label>
          <input
            type="text"
            value={mediaUrl}
            onChange={(e) => { setMediaUrl(e.target.value); if (mediaFile) setMediaFile(null); }}
            placeholder="https://exemplo.com/imagem.png"
            className="sc-input font-mono text-[11px]"
          />
        </div>
      </div>
    </div>
  );
};
