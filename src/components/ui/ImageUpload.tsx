"use client";

import { useState, useCallback, useRef } from "react";
import { X, Image, Upload, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

interface ImageUploadProps {
  entityType: "challenge" | "submission";
  entityId: string;
  existingImages?: Array<{
    id?: string;
    key?: string;
    filename: string;
    url: string;
    mimeType: string;
    size: number;
    isNew?: boolean;
  }>;
  onImagesChange: (images: Array<{
    id?: string;
    key?: string;
    filename: string;
    url: string;
    mimeType: string;
    size: number;
    isNew?: boolean;
  }>) => void;
  maxFiles?: number;
  label?: string;
  description?: string;
}

export default function ImageUpload({
  entityType,
  entityId,
  existingImages = [],
  onImagesChange,
  maxFiles = 10,
  label = "Upload Images",
  description = "Drag and drop images here, or click to select",
}: ImageUploadProps) {
  const [images, setImages] = useState<Array<{
    id?: string;
    key?: string;
    filename: string;
    url: string;
    mimeType: string;
    size: number;
    isNew?: boolean;
    preview?: string;
    uploading?: boolean;
    progress?: number;
    error?: string;
  }>>(
    existingImages.map((img) => ({
      id: img.id,
      key: img.key,
      filename: img.filename,
      url: img.url,
      mimeType: img.mimeType,
      size: img.size,
      isNew: false,
    }))
  );
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImagesChange = useCallback((newImages: typeof images) => {
    setImages(newImages);
    onImagesChange(newImages);
  }, [onImagesChange]);

  const validateFile = (file: File): string | null => {
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      return `File "${file.name}" is not a valid image type. Allowed: JPEG, PNG, WebP`;
    }
    if (file.size > 5 * 1024 * 1024) {
      return `File "${file.name}" exceeds 5MB size limit`;
    }
    return null;
  };

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    
    for (const file of fileArray) {
      const error = validateFile(file);
      if (error) {
        // Add as error state
        const newImage = {
          filename: file.name,
          url: "",
          mimeType: file.type,
          size: file.size,
          isNew: true,
          error,
        };
        setImages((prev) => [...prev, newImage]);
        continue;
      }

      if (images.length >= 10) {
        const newImage = {
          filename: file.name,
          url: "",
          mimeType: file.type,
          size: file.size,
          isNew: true,
          error: "Maximum 10 images allowed",
        };
        setImages((prev) => [...prev, newImage]);
        continue;
      }

      // Create preview
      const preview = URL.createObjectURL(file);
      
      const newImage = {
        filename: file.name,
        url: "",
        mimeType: file.type,
        size: file.size,
        isNew: true,
        preview,
        uploading: true,
        progress: 0,
      };
      
      setImages((prev) => [...prev, newImage]);

      // Upload to server
      try {
        const formData = new FormData();
        formData.append("files", file);
        formData.append("entityType", entityType);
        formData.append("entityId", entityId);

        // Simulate progress
        const progressInterval = setInterval(() => {
          setImages((prev) =>
            prev.map((img) =>
              img === newImage ? { ...img, progress: Math.min((img.progress || 0) + 10, 90) } : img
            )
          );
        }, 100);

        const response = await fetch("/api/upload", {
          method: "POST",
          body: (() => {
            const fd = new FormData();
            fd.append("files", file);
            fd.append("entityType", entityType);
            fd.append("entityId", entityId);
            return fd;
          })(),
        });

        clearInterval(progressInterval);

        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || "Upload failed");
        }

        const uploaded = data.attachments[0];
        
        // Update with uploaded data
        setImages((prev) =>
          prev.map((img) =>
            img === newImage
              ? {
                  ...img,
                  id: uploaded.id,
                  key: uploaded.key,
                  url: uploaded.url,
                  uploading: false,
                  progress: 100,
                  error: undefined,
                }
              : img
          )
        );
      } catch (err) {
        setImages((prev) =>
          prev.map((img) =>
            img === newImage
              ? { ...img, uploading: false, error: err instanceof Error ? err.message : "Upload failed" }
              : img
          )
        );
      }
    }
  }, [images, entityType, entityId]);

  const removeImage = (index: number) => {
    const image = images[index];
    
    // If it was uploaded, delete from server
    if (image.key && !image.error) {
      fetch(`/api/upload`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: image.key }),
      }).catch(console.error);
    }
    
    // Revoke preview URL
    if (image.preview) {
      URL.revokeObjectURL(image.preview);
    }

    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(e.target.files);
      e.target.value = "";
    }
  };

  const totalSize = images.reduce((sum, img) => sum + img.size, 0);
  const uploadedCount = images.filter((img) => !img.uploading && !img.error).length;
  const uploadingCount = images.filter((img) => img.uploading).length;
  const errorCount = images.filter((img) => img.error).length;

  return (
    <Card className={dragActive ? "border-primary/50 bg-primary/5" : ""}>
      <CardContent className="p-6">
        <div className="mb-4">
          <label className="block text-sm font-medium text-text-secondary mb-2">
            {label}
          </label>
          <p className="text-xs text-text-muted">{description}</p>
          
          <div
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors ${
              dragActive
                ? "border-primary bg-primary/5"
                : "border-border-light hover:border-border-medium"
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp"
              multiple
              onChange={handleFileSelect}
              className="hidden"
              disabled={images.length >= 10}
            />
            
            <Upload className="h-10 w-10 mx-auto text-text-muted mb-3" />
            <p className="text-text-secondary mb-1">
              {images.length >= 10 ? "Maximum images reached" : "Drag & drop images here, or click to select"}
            </p>
            <p className="text-xs text-text-muted">
              JPEG, PNG, WebP · Max 5MB each · Max {maxFiles} images
            </p>
          </div>
        </div>

        {/* Progress Summary */}
        {(uploadingCount > 0 || errorCount > 0) && (
          <div className="mb-4 p-3 rounded-lg bg-bg-muted border border-border-light">
            <div className="flex items-center justify-between text-sm">
              <span className="text-text-secondary">
                {uploadedCount} uploaded
                {uploadingCount > 0 && ` · ${uploadingCount} uploading`}
                {errorCount > 0 && ` · ${errorCount} failed`}
              </span>
              <span className="text-text-muted">
                {totalSize > 0 ? `${(totalSize / 1024 / 1024).toFixed(2)} MB total` : ""}
              </span>
            </div>
          </div>
        )}

        {/* Image Grid */}
        {images.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {images.map((image, index) => (
              <div key={index} className="relative group">
                {image.uploading && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10 rounded-lg">
                    <div className="text-center text-white">
                      <Loader2 className="h-6 w-6 animate-spin mx-auto mb-1" />
                      <div className="text-xs">{image.progress}%</div>
                    </div>
                  </div>
                )}
                
                {image.error && (
                  <div className="absolute inset-0 bg-red-500/80 flex items-center justify-center z-10 rounded-lg">
                    <AlertCircle className="h-6 w-6 text-white" />
                  </div>
                )}

                {image.preview ? (
                  <img
                    src={image.preview}
                    alt={image.filename}
                    className="w-full aspect-square object-cover rounded-lg border border-border-light"
                  />
                ) : image.url ? (
                  <img
                    src={image.url}
                    alt={image.filename}
                    className="w-full aspect-square object-cover rounded-lg border border-border-light"
                  />
                ) : (
                  <div className="w-full aspect-square rounded-lg border border-border-light flex items-center justify-center bg-bg-muted">
                    <Image className="h-8 w-8 text-text-muted" />
                  </div>
                )}

                <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-xs text-white truncate">{image.filename}</p>
                  <p className="text-[10px] text-white/70">
                    {(image.size / 1024).toFixed(1)} KB
                  </p>
                </div>

                <button
                  onClick={() => removeImage(index)}
                  className="absolute top-1 right-1 p-1.5 bg-black/60 text-white rounded-full hover:bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity"
                  aria-label="Remove image"
                  disabled={image.uploading}
                >
                  <X className="h-4 w-4" />
                </button>

                {image.id && !image.uploading && !image.error && (
                  <CheckCircle className="absolute top-1 left-1 h-4 w-4 text-green-500 bg-white rounded-full p-0.5" />
                )}
              </div>
            ))}
          </div>
        )}

        {images.length === 0 && (
          <div className="text-center py-8 text-text-muted">
            <Image className="h-12 w-12 mx-auto mb-3 text-border-light" />
            <p>No images added yet</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}