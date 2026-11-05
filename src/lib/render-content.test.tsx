import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { renderContent } from "./render-content";

const html = (content: string) => renderToStaticMarkup(<>{renderContent(content)}</>);

describe("renderContent", () => {
  it("renders headings, lists and paragraphs", () => {
    const out = html("## Title\n\nHello world\n\n- one\n- two\n\n### Sub");
    expect(out).toContain("<h2>Title</h2>");
    expect(out).toContain("<p>Hello world</p>");
    expect(out).toContain("<ul><li>one</li><li>two</li></ul>");
    expect(out).toContain("<h3>Sub</h3>");
  });
  it("escapes HTML so stored content cannot inject markup", () => {
    const out = html('<script>alert(1)</script> <img src=x onerror=alert(1)>');
    expect(out).not.toContain("<script>");
    expect(out).not.toContain("<img");
    expect(out).toContain("&lt;script&gt;");
  });
});
