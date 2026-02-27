import { httpsCallable } from 'firebase/functions';
import { functions } from '../config/firebase';
import { MAX_FILE_SIZE_MB, ALLOWED_FILE_TYPES } from '../utils/constants';
import { logActivity } from './activityService';

const getSignedUrl = httpsCallable(functions, 'generateSignedUrl');

export async function requestUploadUrl({ departmentId, projectId, milestoneId, fileName, fileType, fileSize, userId }) {
  if (fileSize > MAX_FILE_SIZE_MB * 1024 * 1024) {
    throw new Error(`File size exceeds ${MAX_FILE_SIZE_MB}MB limit.`);
  }

  const result = await getSignedUrl({
    departmentId,
    projectId,
    milestoneId,
    fileName,
    fileType,
    fileSize,
  });

  return result.data;
}

export async function uploadFileWithSignedUrl(signedUrl, file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', signedUrl, true);
    xhr.setRequestHeader('Content-Type', file.type);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.round((e.loaded / e.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    };

    xhr.onerror = () => reject(new Error('Upload failed'));
    xhr.send(file);
  });
}

export async function uploadFile({ departmentId, projectId, milestoneId, file, userId, onProgress }) {
  const { signedUrl, fileId, version, storagePath } = await requestUploadUrl({
    departmentId,
    projectId,
    milestoneId,
    fileName: file.name,
    fileType: file.type,
    fileSize: file.size,
    userId,
  });

  await uploadFileWithSignedUrl(signedUrl, file, onProgress);

  await logActivity({
    entityType: 'file',
    entityId: fileId,
    action: 'uploaded',
    performedBy: userId,
    newValue: { fileName: file.name, version, storagePath, size: file.size },
  });

  return { fileId, version, storagePath };
}
