import type { ComponentProps } from "react";

/** One line tall at rest. Opens up when clicked, and grows with a longer question. Enter asks; Shift+Enter adds a line. */
export function QuestionBox({ className = "", ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      rows={1}
      maxLength={500}
      autoComplete="off"
      {...props}
      onKeyDown={(e) => {
        if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
        e.preventDefault();
        e.currentTarget.form?.requestSubmit();
      }}
      className={`question-box w-full min-w-0 shrink-0 resize-none rounded-md border border-[#7c8698] bg-background outline-none focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary sm:flex-1 sm:shrink ${className}`}
    />
  );
}
