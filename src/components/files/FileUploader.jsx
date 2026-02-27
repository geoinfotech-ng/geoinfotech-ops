import React, { useState, useRef } from 'react';
import { Upload, File, CheckCircle, AlertCircle } from 'lucide-react';
import { uploadFile } from '../../services/fileService';
import { useAuth } from '../../contexts/AuthContext';
import { fileSize } from '../../utils/formatters';
import { MAX_FILE_SIZE_MB } from '../../utils/constants';

export default function FileUploader({ departmentId, projectId, milestoneId, onUploaded }) {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const inputRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) {
      setError(`File must be under ${MAX_FILE_SIZE_MB}MB`);
      return;
    }

    setUploading(true);
    setError(null);
    setSuccess(false);
    setProgress(0);

    try {
      const result = await uploadFile({
        departmentId,
        projectId,
        milestoneId,
        file,
        userId: user.uid,
        onProgress: setProgress,
      });
      setSuccess(true);
      onUploaded?.(result);
    } catch (err) {
      setError(err.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-surface-300 rounded-lg hover:border-brand-400 hover:bg-brand-50/30 transition-colors cursor-pointer">
        <input ref={inputRef} type="file" className="hidden" onChange={handleFile} disabled={uploading} />
        <Upload size={24} className="text-ink-400 mb-2" />
        <span className="text-sm font-medium text-ink-600">Click to upload</span>
        <span className="text-2xs text-ink-400 mt-1">Max {MAX_FILE_SIZE_MB}MB</span>
      </label>

      {uploading && (
        <div className="flex items-center gap-3 p-3 bg-surface-50 rounded-md">
          <div className="w-5 h-5 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
          <div className="flex-1">
            <div className="h-1.5 bg-surface-200 rounded-full overflow-hidden">
              <div className="h-1.5 bg-brand-600 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <span className="text-2xs text-ink-500">{progress}%</span>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 p-3 bg-status-success-bg rounded-md">
          <CheckCircle size={16} className="text-status-success" />
          <span className="text-sm text-status-success">File uploaded successfully</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 bg-status-danger-bg rounded-md">
          <AlertCircle size={16} className="text-status-danger" />
          <span className="text-sm text-status-danger">{error}</span>
        </div>
      )}
    </div>
  );
}
