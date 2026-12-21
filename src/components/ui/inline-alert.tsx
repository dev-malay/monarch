import { AlertTriangle, CheckCircle2 } from "lucide-react";

export function InlineAlert({
  tone = "error",
  message,
}: {
  tone?: "error" | "success";
  message: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm ${
        tone === "error"
          ? "border-[#4a2424] bg-[#150b0b] text-[#e7a5a5]"
          : "border-[#43549b] bg-[#111113] text-[#a3b3ff]"
      }`}
    >
      {tone === "error" ? (
        <AlertTriangle size={15} className="mt-0.5 shrink-0" />
      ) : (
        <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-accent" />
      )}
      <span>{message}</span>
    </div>
  );
}
