"use client";

import { useEffect } from "react";
import { toast } from "sonner";

export const useToastError = (message: string) => {
  useEffect(() => {
    if (message) {
      toast.error(message);
    }
  }, [message]);
};
