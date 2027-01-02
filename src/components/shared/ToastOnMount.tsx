"use client";

import { useEffect } from "react";
import { toast } from "sonner";

interface ToastOnMountProps {
  kind: "success" | "error" | "warning";
  message: string;
}

export default function ToastOnMount({
  kind,
  message,
}: ToastOnMountProps) {
  useEffect(() => {
    toast[kind](message, { id: `page-notice-${kind}-${message}` });
  }, [kind, message]);

  return null;
}
