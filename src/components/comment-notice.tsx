"use client";

import { useSearchParams } from "next/navigation";

const messages: Record<string, { text: string; error: boolean }> = {
  sent: { text: "Thanks! Your comment will appear after a moderator reviews it.", error: false },
  rate: { text: "You are commenting too quickly. Please wait a few minutes.", error: true },
  invalid: { text: "Comments must be between 3 and 1000 characters.", error: true },
};

/** Reads the post-submit status client-side so the article page itself can stay statically cached. */
export function CommentNotice() {
  const status = useSearchParams().get("comment");
  const message = status ? messages[status] : undefined;
  if (!message) return null;
  return <p className={message.error ? "form-error" : "success-note"} role={message.error ? "alert" : "status"}>{message.text}</p>;
}
