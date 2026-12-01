import React, { createContext, useCallback, useContext } from "react";
import { Toaster, toast } from "sonner";

export type ToastTone = "success" | "error" | "info";

interface ToastContextValue {
  pushToast: (message: string, tone?: ToastTone) => void;
}

const ToastContext = createContext<ToastContextValue>({
  pushToast: () => {},
});

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const pushToast = useCallback(
    (message: string, tone: ToastTone = "info") => {
      toast[tone](message, { duration: 3600 });
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <Toaster
        closeButton
        position="bottom-right"
        expand
        richColors
        toastOptions={{
          classNames: {
            toast: "ducky-toast",
            title: "ducky-toast-title",
            closeButton: "ducky-toast-close",
          },
        }}
      />
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
