import type { Article, Category, Game } from "@prisma/client";

type Props = {
  action: (formData: FormData) => void | Promise<void>;
  categories: Pick<Category, "id" | "name">[];
  games: Pick<Game, "id" | "name">[];
  article?: Article & { tags: { tag: { name: string } }[] };
  submitLabel: string;
};

const utcInput = (date: Date | null | undefined) => (date ? date.toISOString().slice(0, 16) : "");

/** Shared create/edit form for the article CMS. Server-rendered; all validation happens again on the server. */
export function ArticleForm({ action, categories, games, article, submitLabel }: Props) {
  return (
    <form action={action} className="admin-form">
      {article ? <input type="hidden" name="id" value={article.id} /> : null}
      <div className="admin-form-row">
        <label>Title<input name="title" required minLength={3} maxLength={160} defaultValue={article?.title} /></label>
        <label>Slug<input name="slug" required maxLength={120} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" defaultValue={article?.slug} placeholder="my-article-slug" /></label>
      </div>
      <div className="admin-form-row">
        <label>Category<select name="categoryId" defaultValue={article?.categoryId ?? ""}><option value="">Uncategorized</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label>Game<select name="gameId" defaultValue={article?.gameId ?? ""}><option value="">All games</option>{games.map((game) => <option key={game.id} value={game.id}>{game.name}</option>)}</select></label>
      </div>
      <label>Excerpt<textarea name="excerpt" rows={2} maxLength={400} defaultValue={article?.excerpt ?? ""} /></label>
      <label>Content<textarea name="content" rows={16} required minLength={20} defaultValue={article?.content} /><small className="field-hint">Plain text. Start a line with ## for a heading, ### for a sub-heading and - for list items. Separate paragraphs with a blank line. HTML is not rendered.</small></label>
      <label>Tags<input name="tags" maxLength={300} defaultValue={article?.tags.map((entry) => entry.tag.name).join(", ")} placeholder="comma, separated, tags" /></label>
      <fieldset className="admin-fieldset">
        <legend>SEO &amp; sharing</legend>
        <label>SEO title<input name="seoTitle" maxLength={70} defaultValue={article?.seoTitle ?? ""} /></label>
        <label>Meta description<textarea name="metaDescription" rows={2} maxLength={170} defaultValue={article?.metaDescription ?? ""} /></label>
        <label>Canonical URL<input name="canonicalUrl" type="url" maxLength={500} defaultValue={article?.canonicalUrl ?? ""} placeholder="https://… (leave empty to use this page)" /></label>
        <div className="admin-form-row">
          <label>Featured image URL<input name="featuredImage" type="url" maxLength={500} defaultValue={article?.featuredImage ?? ""} placeholder="https://…" /></label>
          <label>Open Graph image URL<input name="ogImageUrl" type="url" maxLength={500} defaultValue={article?.ogImageUrl ?? ""} placeholder="https://…" /></label>
        </div>
      </fieldset>
      <fieldset className="admin-fieldset">
        <legend>Publishing</legend>
        <div className="admin-form-row">
          <label>Status<select name="status" defaultValue={article?.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT"}><option value="DRAFT">Draft (not public)</option><option value="PUBLISHED">Published</option></select></label>
          <label>Publish at (UTC)<input name="publishAt" type="datetime-local" defaultValue={utcInput(article?.publishedAt)} /><small className="field-hint">Leave empty to publish immediately. A future time schedules the article.</small></label>
        </div>
        <label className="check-label"><input name="featured" type="checkbox" defaultChecked={article?.featured} /> Feature this article</label>
      </fieldset>
      <div className="admin-form-actions"><button className="button button-primary" type="submit">{submitLabel} <span>↗</span></button></div>
    </form>
  );
}
