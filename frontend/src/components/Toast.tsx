type ToastType = "success" | "error" | "info";

type ToastProps = {
  message: string;
  type?: ToastType;
  onClose?: () => void;
};

const typeStyles: Record<ToastType, string> = {
  success: "border-green-600 bg-green-50 text-green-900",
  error: "border-red-600 bg-red-50 text-red-900",
  info: "border-blue-600 bg-blue-50 text-blue-900",
};

const Toast = ({ message, type = "info", onClose }: ToastProps) => {
  return (
    <div
      className={`fixed right-4 top-4 z-50 max-w-sm rounded-lg border px-4 py-3 shadow-lg ${typeStyles[type]}`}
      role="status"
      aria-live="polite"
    >
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm">{message}</p>
        {onClose ? (
          <button
            type="button"
            className="text-sm font-semibold hover:underline"
            onClick={onClose}
            aria-label="Dismiss"
          >
            Close
          </button>
        ) : null}
      </div>
    </div>
  );
};

export default Toast;
