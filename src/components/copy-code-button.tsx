"use client";

import { useState } from "react";

export function CopyCodeButton({ code }: { code: string }) { const [copied, setCopied] = useState(false); async function copy() { await navigator.clipboard.writeText(code); setCopied(true); window.setTimeout(() => setCopied(false), 1800); } return <button className="button button-primary" type="button" onClick={copy}>{copied ? "Copied" : "Copy code"} <span>{copied ? "✓" : "⧉"}</span></button>; }
