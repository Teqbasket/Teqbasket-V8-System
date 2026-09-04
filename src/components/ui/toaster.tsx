
"use client"

import { useToast } from "@/hooks/use-toast"
import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props} className="shadow-2xl">
            <div className="grid gap-1 ml-4">
              {title && <ToastTitle className="font-black tracking-tight">{title}</ToastTitle>}
              {description && (
                <ToastDescription className="font-bold opacity-70 text-[11px] leading-tight uppercase tracking-wider">{description}</ToastDescription>
              )}
            </div>
            {action}
            <ToastClose className="mr-2" />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}
