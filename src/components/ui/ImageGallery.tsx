"use client";

import { useState, useCallback } from "react";
import { X, Maximize, Minimize, ChevronLeft, ChevronRight, Download } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";

interface ImageGalleryProps {
  images: Array<{
    id?: string;
    key?: string;
    filename: string;
    url: string;
    mimeType: string;
    size: number;
    isNew?: boolean;
  }>;
  title?: string;
  emptyMessage?: string;
}

export default function ImageGallery({
  images,
  title = "Images",
  emptyMessage = "No images available",
}: ImageGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [fullscreen, setFullscreen] = useState(false);

  const openImage = useCallback((index: number) => {
    setSelectedIndex(index);
    setFullscreen(true);
  }, []);

  const closeImage = useCallback(() => {
    setSelectedIndex(null);
    setFullscreen(false);
  }, []);

  const nextImage = useCallback(() => {
    if (selectedIndex !== null && selectedIndex < images.length - 1) {
      setSelectedIndex(selectedIndex + 1);
    }
  }, [images.length, selectedIndex]);

  const prevImage = useCallback(() => {
    if (selectedIndex !== null && selectedIndex > 0) {
      setSelectedIndex(selectedIndex - 1);
    }
  }, [selectedIndex]);

  if (images.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="mx-auto mb-3 w-12 h-12 rounded-full bg-bg-muted flex items-center justify-center text-text-muted">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-text-muted">{emptyMessage}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div>
      {/* Gallery Grid */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <h3 className="font-medium text-text-primary">{title} ({images.length})</h3>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {images.map((image, index) => (
              <div
                key={index}
                className="relative group cursor-pointer"
                onClick={() => openImage(index)}
              >
                <div className="aspect-square overflow-hidden rounded-lg border border-border-light bg-bg-muted">
                  <img
                    src={image.url}
                    alt={image.filename}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/70 to-transparent rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-xs text-white truncate">{image.filename}</p>
                  <p className="text-[10px] text-white/70">
                    {(image.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      // Download image
                      const a = document.createElement("a");
                      a.href = image.url;
                      a.download = image.filename;
                      a.click();
                    }}
                    className="p-1.5 bg-black/60 text-white rounded-full hover:bg-black/80"
                    aria-label="Download image"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Fullscreen Modal */}
      {fullscreen && selectedIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={closeImage}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
        >
          {/* Close Button */}
          <button
            onClick={closeImage}
            className="absolute top-4 right-4 z-10 p-2 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors"
            aria-label="Close"
          >
            <X className="h-6 w-6" />
          </button>

          {/* Navigation */}
          {images.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); prevImage(); }}
                className="absolute left-4 z-10 p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors"
                aria-label="Previous"
                disabled={selectedIndex === 0}
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); nextImage(); }}
                className="absolute right-4 z-10 p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors"
                aria-label="Next"
                disabled={selectedIndex === images.length - 1}
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          {/* Image */}
          <div className="relative max-w-[90vw] max-h-[90vh]">
            <img
              src={images[selectedIndex].url}
              alt={images[selectedIndex].filename}
              className="max-w-[90vw] max-h-[90vh] object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            
            {/* Image Info */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
              <div className="max-w-3xl mx-auto">
                <p className="text-white font-medium truncate">{images[selectedIndex].filename}</p>
                <p className="text-white/70 text-sm">
                  {(images[selectedIndex].size / 1024 / 1024).toFixed(2)} MB · {images[selectedIndex].mimeType}
                  {images.length > 1 && ` · Image ${selectedIndex + 1} of ${images.length}`}
                </p>
              </div>
            </div>
          </div>

          {/* Counter */}
          {images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-sm">
              {selectedIndex + 1} / {images.length}
            </div>
          )}

          {/* Download Button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              const a = document.createElement("a");
              a.href = images[selectedIndex].url;
              a.download = images[selectedIndex].filename;
              a.click();
            }}
            className="absolute bottom-4 right-4 z-10 p-3 bg-white/10 text-white rounded-full hover:bg-white/20 transition-colors"
            aria-label="Download"
          >
            <Download className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}

function closeImage() {
  // This is handled by the component state
}