/**
 * Storage Provider Abstraction
 * 
 * Supports local filesystem storage for development.
 * Can be extended for Supabase Storage, S3, or other providers in production.
 * 
 * IMPORTANT: Local filesystem storage is for DEVELOPMENT ONLY.
 * Production deployments MUST configure a proper storage provider (Supabase Storage, S3, etc.)
 */

import { promises as fs } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';

/**
 * Supported MIME types for image uploads
 */
export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg', 
  'image/png',
  'image/webp',
] as const;

export type AllowedMimeType = typeof ALLOWED_MIME_TYPES[number];

/**
 * Maximum file size (5MB)
 */
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

/**
 * Maximum number of images per entity
 */
export const MAX_IMAGES_PER_ENTITY = 10;

/**
 * Storage provider interface
 */
export interface StorageProvider {
  /**
   * Upload a file and return the storage key
   */
  upload(file: UploadFile): Promise<UploadResult>;
  
  /**
   * Delete a file by storage key
   */
  delete(key: string): Promise<void>;
  
  /**
   * Get a signed/accessible URL for a file
   */
  getUrl(key: string): Promise<string>;
  
  /**
   * Check if a file exists
   */
  exists(key: string): Promise<boolean>;
}

export interface UploadFile {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  entityType: 'challenge' | 'submission';
  entityId: string;
}

export interface UploadResult {
  key: string;
  filename: string;
  mimeType: string;
  size: number;
  url: string;
}

/**
 * Generate a unique storage key
 */
function generateStorageKey(entityType: 'challenge' | 'submission', entityId: string, filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  const hash = crypto.randomBytes(16).toString('hex');
  const timestamp = Date.now();
  return `${entityType}/${entityId}/${timestamp}-${hash}${ext}`;
}

/**
 * Validate file before upload
 */
export function validateUploadFile(file: {
  mimeType: string;
  size: number;
  filename: string;
}): { valid: boolean; error?: string } {
  // Check MIME type
  if (!ALLOWED_MIME_TYPES.includes(file.mimeType as AllowedMimeType)) {
    return { 
      valid: false, 
      error: `Invalid file type. Allowed: ${ALLOWED_MIME_TYPES.join(', ')}` 
    };
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return { 
      valid: false, 
      error: `File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit` 
    };
  }

  // Check extension matches MIME type
  const ext = path.extname(file.filename).toLowerCase();
  const expectedExtensions: Record<string, string[]> = {
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/jpg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
  };
  
  const allowedExts = expectedExtensions[file.mimeType];
  if (allowedExts && !allowedExts.includes(ext)) {
    return { 
      valid: false, 
      error: `File extension ${ext} doesn't match MIME type ${file.mimeType}` 
    };
  }

  return { valid: true };
}

/**
 * Local Filesystem Storage Provider (DEVELOPMENT ONLY)
 * 
 * Stores files in a private directory outside the public folder.
 * NOT SUITABLE FOR PRODUCTION.
 */
export class LocalStorageProvider implements StorageProvider {
  private basePath: string;

  constructor(basePath?: string) {
    // Store uploads in a private directory outside the public folder
    this.basePath = basePath || path.join(process.cwd(), '.storage', 'uploads');
    this.ensureDirectoryExists();
  }

  private async ensureDirectoryExists(): Promise<void> {
    await fs.mkdir(this.basePath, { recursive: true });
  }

  private getFullPath(key: string): string {
    // Prevent path traversal
    const normalizedKey = path.normalize(key);
    if (normalizedKey.startsWith('..') || path.isAbsolute(normalizedKey)) {
      throw new Error('Invalid storage key: path traversal attempt');
    }
    return path.join(this.basePath, normalizedKey);
  }

  async upload(file: UploadFile): Promise<UploadResult> {
    // Validate file
    const validation = validateUploadFile({
      mimeType: file.mimeType,
      size: file.buffer.length,
      filename: file.filename,
    });
    
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // Generate unique storage key
    const key = generateStorageKey(file.entityType, file.entityId, file.filename);
    const fullPath = this.getFullPath(key);

    // Ensure entity directory exists
    const dir = path.dirname(fullPath);
    await fs.mkdir(dir, { recursive: true });

    // Write file
    await fs.writeFile(fullPath, file.buffer);

    return {
      key,
      filename: file.filename,
      mimeType: file.mimeType,
      size: file.buffer.length,
      url: `/api/storage/${key}`, // Served via API route
    };
  }

  async delete(key: string): Promise<void> {
    const fullPath = this.getFullPath(key);
    
    try {
      await fs.access(fullPath);
      await fs.unlink(fullPath);
      
      // Clean up empty directories
      let dir = path.dirname(fullPath);
      while (dir !== this.basePath) {
        try {
          const entries = await fs.readdir(dir);
          if (entries.length > 0) break;
          await fs.rmdir(dir);
          dir = path.dirname(dir);
        } catch {
          break;
        }
      }
    } catch {
      // File doesn't exist, ignore
    }
  }

  async getUrl(key: string): Promise<string> {
    // For local storage, serve via API route
    return `/api/storage/${key}`;
  }

  async exists(key: string): Promise<boolean> {
    const fullPath = this.getFullPath(key);
    try {
      await fs.access(fullPath);
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Get the appropriate storage provider based on environment
 */
export function getStorageProvider(): StorageProvider {
  const provider = process.env.STORAGE_PROVIDER || 'local';
  
  switch (provider) {
    case 'local':
      return new LocalStorageProvider();
    
    case 'supabase':
      // TODO: Implement Supabase Storage provider
      // Requires: @supabase/supabase-js, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY
      throw new Error('Supabase Storage provider not yet implemented. Set STORAGE_PROVIDER=local for development.');
    
    case 's3':
      // TODO: Implement S3 provider
      // Requires: @aws-sdk/client-s3, AWS credentials
      throw new Error('S3 Storage provider not yet implemented. Set STORAGE_PROVIDER=local for development.');
    
    default:
      throw new Error(`Unknown storage provider: ${provider}`);
  }
}

/**
 * Upload multiple files with validation
 */
export async function uploadFiles(
  files: UploadFile[],
  options?: { maxFiles?: number }
): Promise<UploadResult[]> {
  const maxFiles = options?.maxFiles || MAX_IMAGES_PER_ENTITY;
  
  if (files.length > maxFiles) {
    throw new Error(`Maximum ${maxFiles} files allowed`);
  }

  const provider = getStorageProvider();
  const results: UploadResult[] = [];

  for (const file of files) {
    const result = await provider.upload(file);
    results.push(result);
  }

  return results;
}

/**
 * Delete multiple files
 */
export async function deleteFiles(keys: string[]): Promise<void> {
  const provider = getStorageProvider();
  
  for (const key of keys) {
    await provider.delete(key);
  }
}