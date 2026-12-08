import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { ExternalLink, FileText, Plus, Trash2 } from "lucide-react";

import DialogBox from "../../components/DialogBox";
import LoadingSpinner from "../../components/LoadingSpinner";
import { PageHeader, Pill, Toggle, formatDate, inputClass, panelClass, primaryButton, secondaryButton } from "../../components/ui";
import { appConfig } from "../../config/appConfig";
import { usePermissions } from "../../hooks/useAuth";
import { getApiErrorMessage } from "../../services/base/api";
import { legalPageService, type LegalPage } from "../../services/resources/resourceService";

const slugify = (value: string) =>
  value.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function LegalPagesAdmin() {
  const allowed = usePermissions("legalPages");

  const [pages, setPages] = useState<LegalPage[]>([]);
  const [draft, setDraft] = useState<LegalPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [adding, setAdding] = useState(false);
  const emptyPage = { title: "", slug: "", content: "" };
  const [newPage, setNewPage] = useState(emptyPage);
  const [toDelete, setToDelete] = useState<LegalPage | null>(null);

  useEffect(() => {
    legalPageService
      .list()
      .then((list) => {
        setPages(list);
        setDraft(list[0] ?? null);
      })
      .catch((error) => toast.error(getApiErrorMessage(error, "Failed to load legal pages")))
      .finally(() => setLoading(false));
  }, []);

  const saved = pages.find((page) => page._id === draft?._id);
  const dirty = !!draft && !!saved && (["title", "slug", "content", "published"] as const).some((key) => draft[key] !== saved[key]);

  const save = async () => {
    if (!draft) return;
    try {
      setSaving(true);
      const result = await legalPageService.update(draft._id, {
        title: draft.title.trim(),
        slug: slugify(draft.slug),
        content: draft.content,
        published: draft.published,
      });
      setPages((list) => list.map((page) => (page._id === result._id ? result : page)));
      setDraft(result);
      toast.success(`${result.title} saved`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to save the page"));
    } finally {
      setSaving(false);
    }
  };

  const create = async () => {
    try {
      setSaving(true);
      const created = await legalPageService.create({
        title: newPage.title.trim(),
        slug: slugify(newPage.slug || newPage.title),
        content: newPage.content,
        // Adding a page publishes it: it is on the website and in the footer straight away.
        published: true,
      });
      setPages((list) => [...list, created].sort((a, b) => a.title.localeCompare(b.title)));
      setDraft(created);
      setAdding(false);
      setNewPage(emptyPage);
      toast.success(`${created.title} added to the website footer`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to add the page"));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!toDelete) return;
    try {
      setSaving(true);
      await legalPageService.remove(toDelete._id);
      const rest = pages.filter((page) => page._id !== toDelete._id);
      setPages(rest);
      if (draft?._id === toDelete._id) setDraft(rest[0] ?? null);
      toast.success(`${toDelete.title} deleted`);
      setToDelete(null);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to delete the page"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-[#16404D]">
        <LoadingSpinner size="lg" label="Loading" />
      </div>
    );
  }

  return (
    <>
      <PageHeader
        title="Legal pages"
        description="Privacy policy, terms and similar pages. Every page you add is linked at the bottom of the website footer."
        action={
          allowed.create && (
            <button className={primaryButton} onClick={() => setAdding(true)}>
              <Plus size={16} /> Add page
            </button>
          )
        }
      />

      {pages.length === 0 ? (
        <div className={`${panelClass} flex flex-col items-center px-6 py-16 text-center`}>
          <FileText className="mb-3 h-8 w-8 text-muted" strokeWidth={1.5} />
          <p className="font-medium text-ink">No legal pages yet</p>
          <p className="mt-1 max-w-sm text-sm text-muted">Add a page such as Privacy policy or Terms of use. It appears in the website footer as soon as it is added.</p>
          {allowed.create && (
            <button className={`${primaryButton} mt-5`} onClick={() => setAdding(true)}>
              <Plus size={16} /> Add page
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
          <div className={`${panelClass} h-fit p-2`}>
            {pages.map((page) => (
              <button
                key={page._id}
                onClick={() => setDraft(page)}
                className={`flex w-full items-start justify-between gap-2 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                  page._id === draft?._id ? "bg-blush font-semibold text-[#16404D]" : "text-ink hover:bg-soft"
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate">{page.title}</span>
                  <small className="block text-[11px] font-normal text-muted">/{page.slug}</small>
                </span>
                {!page.published && <Pill tone="amber">Draft</Pill>}
              </button>
            ))}
          </div>

          {draft && (
            <div className={`${panelClass} space-y-4 p-5`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <small className="text-xs text-muted">Last updated {formatDate(draft.updatedAt)}</small>
                {saved?.published && (
                  <a
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16404D]"
                    href={`${appConfig.siteUrl}/${saved.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View on website <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-ink">Title</span>
                  <input className={inputClass} disabled={!allowed.update} value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-medium text-ink">Web address</span>
                  <span className="flex items-center gap-1.5">
                    <span className="text-sm text-muted">/</span>
                    <input className={inputClass} disabled={!allowed.update} value={draft.slug} onChange={(event) => setDraft({ ...draft, slug: slugify(event.target.value) })} />
                  </span>
                </label>
              </div>
              <label className="block">
                <span className="mb-2 block text-sm font-medium text-ink">
                  Text <span className="text-xs font-normal text-muted">a blank line starts a new paragraph</span>
                </span>
                <textarea
                  className={`${inputClass} min-h-[360px] leading-relaxed`}
                  disabled={!allowed.update}
                  value={draft.content}
                  onChange={(event) => setDraft({ ...draft, content: event.target.value })}
                />
              </label>
              <Toggle
                checked={draft.published}
                onChange={(value) => setDraft({ ...draft, published: value })}
                label="Show on website"
                hint="Turn off to hide the page and its footer link without deleting it."
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                {allowed.delete ? (
                  <button type="button" className="inline-flex items-center gap-1.5 text-sm text-red-700 hover:underline" onClick={() => setToDelete(draft)}>
                    <Trash2 className="h-4 w-4" /> Delete page
                  </button>
                ) : (
                  <span />
                )}
                {allowed.update && (
                  <div className="flex items-center gap-3">
                    {dirty && saved && (
                      <button type="button" className="text-sm text-muted hover:text-ink" onClick={() => setDraft(saved)}>
                        Discard changes
                      </button>
                    )}
                    <button className={primaryButton} disabled={saving || !dirty || !draft.title.trim() || !draft.slug} onClick={save}>
                      {saving ? "Saving…" : "Save page"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <DialogBox
        open={adding}
        onClose={() => setAdding(false)}
        title="Add a legal page"
        description="It goes live straight away, with a link in the website footer."
        size="md"
        onConfirm={create}
        confirmLabel="Add page"
        confirmDisabled={!newPage.title.trim() || !(newPage.slug || slugify(newPage.title)) || !newPage.content.trim()}
        submitting={saving}
        submittingLabel="Adding..."
      >
        <div className="mt-4 space-y-3">
          <label className="block text-xs font-semibold text-ink">
            Title
            <input
              className={`${inputClass} mt-1.5`}
              value={newPage.title}
              placeholder="Privacy policy"
              onChange={(event) => setNewPage((old) => ({ ...old, title: event.target.value, slug: old.slug && old.slug !== slugify(old.title) ? old.slug : slugify(event.target.value) }))}
            />
          </label>
          <label className="block text-xs font-semibold text-ink">
            Web address
            <span className="mt-1.5 flex items-center gap-1.5">
              <span className="text-sm font-normal text-muted">/</span>
              <input className={inputClass} value={newPage.slug} placeholder="privacy" onChange={(event) => setNewPage((old) => ({ ...old, slug: slugify(event.target.value) }))} />
            </span>
          </label>
          <label className="block text-xs font-semibold text-ink">
            Text <span className="font-normal text-muted">a blank line starts a new paragraph</span>
            <textarea
              className={`${inputClass} mt-1.5 min-h-[200px] leading-relaxed`}
              value={newPage.content}
              onChange={(event) => setNewPage((old) => ({ ...old, content: event.target.value }))}
            />
          </label>
        </div>
      </DialogBox>

      {toDelete && (
        <DialogBox
          open
          onClose={() => setToDelete(null)}
          title={`Delete ${toDelete.title}?`}
          description={`/${toDelete.slug} will disappear from the website and its footer link is removed.`}
          size="sm"
          onConfirm={remove}
          confirmLabel="Delete"
          submitting={saving}
          submittingLabel="Deleting..."
          destructive
        >
          <p className="text-sm text-muted">This action cannot be undone.</p>
        </DialogBox>
      )}
    </>
  );
}
