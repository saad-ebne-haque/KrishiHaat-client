"use client";

import { useState } from "react";
import Image from "next/image";
import axios from "axios";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import axiosInstance from "@/lib/axios";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

interface ImageUploadFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
  onUploadStateChange?: (uploading: boolean) => void;
  required?: boolean;
  disabled?: boolean;
}

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const responseData: unknown = error.response?.data;
    if (
      typeof responseData === "object" &&
      responseData !== null &&
      "message" in responseData &&
      typeof responseData.message === "string"
    ) {
      return responseData.message;
    }
  }

  return error instanceof Error
    ? error.message
    : "Could not upload this image. Please try again.";
};

export default function ImageUploadField({
  id,
  label,
  value,
  onChange,
  onUploadStateChange,
  required = false,
  disabled = false,
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error("Choose a JPG, PNG, WEBP, or GIF image.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      toast.error("Image must be 5 MB or smaller.");
      return;
    }

    try {
      setUploading(true);
      onUploadStateChange?.(true);
      const response = await axiosInstance.post<{
        data?: { url?: string };
      }>("/uploads/image", await file.arrayBuffer(), {
        headers: {
          "Content-Type": "application/octet-stream",
          "X-Image-Type": file.type,
        },
      });

      const uploadedUrl = response.data?.data?.url;
      if (typeof uploadedUrl !== "string" || !uploadedUrl) {
        throw new Error("The image host did not return an image URL.");
      }

      onChange(uploadedUrl);
      toast.success("Photo uploaded. Save the form to keep the change.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploading(false);
      onUploadStateChange?.(false);
    }
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor={`${id}-file`}
        className="block text-sm font-medium text-[#354638]"
      >
        {label}
        {required ? " *" : ""}
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <input
          id={`${id}-file`}
          type="file"
          accept={ACCEPTED_IMAGE_TYPES.join(",")}
          disabled={disabled || uploading}
          onChange={handleFileChange}
          aria-label={`Upload ${label.toLowerCase()}`}
          className="sr-only"
        />
        <label
          htmlFor={`${id}-file`}
          className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#dce5d9] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#36583a] transition hover:border-[#287a3d] ${
            disabled || uploading ? "pointer-events-none opacity-60" : ""
          }`}
        >
          {uploading ? (
            <LoaderCircle size={15} className="animate-spin" />
          ) : (
            <ImagePlus size={15} />
          )}
          {uploading ? "Uploading..." : "Choose photo"}
        </label>
        <span className="text-[11px] text-[#7b8779]">
          JPG, PNG, WEBP, or GIF · max 5 MB
        </span>
      </div>
      <label
        htmlFor={id}
        className="block pt-1 text-xs text-[#6e7b6e]"
      >
        Image URL
      </label>
      <input
        id={id}
        type="url"
        required={required}
        disabled={disabled || uploading}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Upload a photo or paste an image URL"
        className="w-full border border-[#dce5d9] bg-white px-3 py-2.5 text-sm outline-none focus:border-[#287a3d] disabled:bg-gray-50"
      />
      {value && (
        <div className="flex items-center gap-3 rounded-lg border border-[#e5ebe2] bg-[#fbfcfa] p-2">
          <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-md bg-[#edf3e9]">
            <Image
              src={value}
              alt={`${label} preview`}
              fill
              sizes="64px"
              unoptimized
              className="object-cover"
            />
          </div>
          <p className="min-w-0 flex-1 truncate text-xs text-[#637064]">
            Photo selected
          </p>
          <button
            type="button"
            disabled={disabled || uploading}
            onClick={() => onChange("")}
            aria-label={`Remove ${label.toLowerCase()}`}
            className="rounded-md p-1.5 text-[#8a655f] hover:bg-red-50 disabled:opacity-50"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
