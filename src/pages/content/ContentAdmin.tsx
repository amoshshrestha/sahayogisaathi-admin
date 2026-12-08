import { Fragment, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowDown, ArrowUp, ExternalLink, Plus, RotateCcw, Trash2 } from "lucide-react";

import DialogBox from "../../components/DialogBox";
import LoadingSpinner from "../../components/LoadingSpinner";
import { PageHeader, Toggle, UploadField, inputClass, panelClass, primaryButton, secondaryButton } from "../../components/ui";
import { appConfig } from "../../config/appConfig";
import { usePermissions } from "../../hooks/useAuth";
import { getApiErrorMessage } from "../../services/base/api";
import {
  getSiteContent,
  resetSection,
  saveSection,
  type ContentSection,
  type ContentValue,
  type SiteContent,
} from "../../services/content/contentService";
import { uploadDocument, uploadImage } from "../../services/upload/uploadService";
import { HEX_COLOUR, contrast, onAccent } from "../../utils/colour";

const TABS: { key: string; label: string; page: string; description: string }[] = [
  { key: "general", label: "Site settings", page: "/", description: "Logo, name, slogan, contact details, social links and footer — shown on every page." },
  { key: "navigation", label: "Menu", page: "/", description: "The labels in the top menu and footer links." },
  { key: "theme", label: "Change colour", page: "/", description: "The website's three brand colours. Every other shade — borders, hovers, shadows — is worked out from these." },
  { key: "images", label: "Photos", page: "/", description: "Upload the hero and about photos used by the website." },
  { key: "home", label: "Home page", page: "/", description: "Hero copy, highlights and home page section text." },
  { key: "about", label: "About us", page: "/about", description: "Organisation story, vision and mission." },
  { key: "mission", label: "Our mission", page: "/mission", description: "Mission statement and focus areas." },
  { key: "work", label: "Our work", page: "/programs", description: "Page headings for Programmes, Events and Impact. The items themselves are managed under Programs, Events and Impact stories." },
  { key: "gallery", label: "Gallery", page: "/gallery", description: "Gallery page heading. Photos are managed under Photo gallery." },
  { key: "volunteer", label: "Volunteer", page: "/volunteer", description: "Volunteer page copy, highlights and application form options." },
  { key: "donate", label: "Donate", page: "/donate", description: "Donation pledge page copy, suggested amounts and purposes." },
  { key: "contact", label: "Contact", page: "/contact", description: "Contact page copy and form guidance." },
];

const LABELS: Record<string, string> = {
  background: "Background colour",
  primary: "Main colour",
  accent: "Accent colour",
  logo: "Logo",
  brandName: "Organisation name (next to the logo)",
  brandTagline: "Slogan (under the name)",
  footerText: "Footer description",
  address: "Footer address",
  officeAddress: "Office address (Contact page)",
  notificationEmail: "Email new enquiries to",
  facebookUrl: "Facebook page URL",
  instagramUrl: "Instagram profile URL",
  tiktokUrl: "TikTok profile URL",
  linkedinUrl: "LinkedIn page URL",
  footerWorkTitle: "Footer column 1 heading",
  footerInvolvedTitle: "Footer column 2 heading",
  footerContactTitle: "Footer column 3 heading",
  footerContactLinkText: "Footer contact link text",
  copyright: "Copyright line",
  ourWork: "Our work (dropdown)",
  hero: "Hero photo",
  heroAlt: "Hero photo description (for screen readers)",
  about: "About photo",
  aboutAlt: "About photo description (for screen readers)",
  primaryCta: "Main button",
  secondaryCta: "Secondary link",
  ctaPrimary: "Closing banner main button",
  ctaSecondary: "Closing banner secondary link",
  ctaTitle: "Closing banner title",
  ctaText: "Closing banner text",
  spotlightLabel: "Label on the featured-project badge",
  statOneValue: "First home statistic",
  statTwoValue: "Second home statistic",
  statThreeValue: "Third home statistic",
  missionTitle: "Programmes section title",
  missionText: "Programmes section text",
  lead: "Intro text",
  emptyText: "Message when there is nothing to show",
  formNote: "Note under the form",
  successMessage: "Message after sending",
  availabilityPlaceholder: "Availability hint",
  interests: "Areas of interest (dropdown options)",
  amounts: "Suggested amounts (NPR)",
  purposes: "Contribution purposes (dropdown options)",
};

const HINTS: Record<string, string> = {
  background: "page background and light cards (70% of the site)",
  primary: "text, headings, dark bands and the footer (20%)",
  accent: "buttons, highlights and thin lines (10%)",
  notificationEmail: "staff only — never shown on the website",
  logo: "PNG, SVG or WebP with a transparent background works best",
  successMessage: "{name} and {reference} are filled in automatically",
  amounts: "numbers only, e.g. 1000",
};

/** String fields that hold an image path get an upload button and a preview. */
const isImageField = (section: string, name: string) =>
  name === "logo" || /image$/i.test(name) || (section === "images" && !/alt$/i.test(name));

function ColourField({
  label,
  hint,
  value,
  fallback,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  value: string;
  fallback: string;
  onChange: (value: string) => void;
  disabled: boolean;
}) {
  // The text box may hold a half-typed colour; only a complete #RRGGBB is passed up.
  const [typed, setTyped] = useState(value);
  useEffect(() => setTyped(value), [value]);
  const valid = HEX_COLOUR.test(value) ? value : fallback;

  return (
    <div>
      <span className="mb-2 block text-sm font-medium text-ink">
        {label} {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
      </span>
      <div className="flex items-center gap-3">
        <label className="relative h-11 w-16 shrink-0 cursor-pointer overflow-hidden rounded-lg border border-line shadow-sm" style={{ background: valid }}>
          <span className="sr-only">Pick {label.toLowerCase()}</span>
          <input
            type="color"
            value={valid.toLowerCase()}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value.toUpperCase())}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
        <input
          className={`${inputClass} max-w-[140px] font-mono uppercase`}
          value={typed}
          maxLength={7}
          disabled={disabled}
          aria-label={`${label} hex code`}
          onChange={(event) => {
            const next = event.target.value.startsWith("#") ? event.target.value : `#${event.target.value}`;
            setTyped(next);
            if (HEX_COLOUR.test(next)) onChange(next.toUpperCase());
          }}
          onBlur={() => setTyped(value)}
        />
        {value.toLowerCase() !== fallback.toLowerCase() && !disabled && (
          <button type="button" className="text-xs text-muted underline-offset-2 hover:text-ink hover:underline" onClick={() => onChange(fallback)}>
            Use default ({fallback})
          </button>
        )}
      </div>
    </div>
  );
}

type ThemeColours = { background: string; primary: string; accent: string };

/** The draft colours, falling back to the defaults for anything not yet a valid colour. */
function themeColours(section: ContentSection, defaults: ContentSection): ThemeColours {
  const pick = (key: keyof ThemeColours) => {
    const value = section[key];
    return typeof value === "string" && HEX_COLOUR.test(value) ? value : String(defaults[key]);
  };
  return { background: pick("background"), primary: pick("primary"), accent: pick("accent") };
}

/** A miniature of the website in the chosen colours, plus readability checks. */
function ThemePreview({ theme }: { theme: ThemeColours }) {
  const buttonText = onAccent(theme);
  const checks = [
    { label: "Text on the background", ratio: contrast(theme.primary, theme.background), needed: 4.5 },
    { label: "Text on dark bands and the footer", ratio: contrast(theme.background, theme.primary), needed: 4.5 },
    { label: "Text on buttons", ratio: contrast(buttonText, theme.accent), needed: 3 },
  ];

  return (
    <div className="mb-6 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
      <div className="overflow-hidden rounded-xl border border-line text-[13px] shadow-sm" style={{ background: theme.background, color: theme.primary }} aria-label="Preview">
        <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${theme.accent}55` }}>
          <b className="font-display">Sahayogi Sathi</b>
          <span className="flex items-center gap-3 text-[11px] opacity-80">
            Home <span>About us</span>
            <span className="rounded-full px-3 py-1 font-semibold" style={{ background: theme.accent, color: buttonText }}>Donate</span>
          </span>
        </div>
        <div className="px-4 py-5">
          <span className="flex items-center gap-2 text-[10px] font-semibold tracking-widest uppercase">
            <span className="h-px w-5" style={{ background: theme.accent }} /> Youth-led · Nepal
          </span>
          <p className="mt-2 font-display text-lg leading-snug font-semibold">Keeping children in school.</p>
          <p className="mt-1 opacity-75">We work alongside children, families and communities.</p>
          <span className="mt-3 inline-block rounded-full px-4 py-2 text-xs font-semibold" style={{ background: theme.accent, color: buttonText }}>
            Support our work
          </span>
        </div>
        <div className="px-4 py-4" style={{ background: theme.primary, color: theme.background }}>
          <b className="font-display">Be part of the change.</b>
          <p className="opacity-75">Footer and dark sections use these colours.</p>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-soft p-4">
        <p className="mb-3 text-sm font-medium text-ink">Readability</p>
        <ul className="space-y-2.5">
          {checks.map((check) => {
            const ok = check.ratio >= check.needed;
            return (
              <li key={check.label} className="flex items-start justify-between gap-3 text-xs">
                <span className="text-ink">{check.label}</span>
                <span className={`shrink-0 rounded-md px-2 py-0.5 font-semibold ${ok ? "bg-[#eaf3f0] text-[#16404D]" : "bg-amber-50 text-amber-800"}`}>
                  {ok ? "Easy to read" : "Hard to read"} · {check.ratio.toFixed(1)}:1
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          Text needs a ratio of at least 4.5:1 (buttons 3:1) to be readable for most visitors. Button text switches between dark and light on its own.
        </p>
      </div>
    </div>
  );
}

const humanize = (key: string) => {
  const words = key.replace(/([A-Z])/g, " $1").toLowerCase().trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const labelFor = (key: string) => LABELS[key] ?? humanize(key);

const isMultiline = (key: string, example: string) =>
  example.includes("\n") || example.length > 90 || /title|lead|paragraph|summary/i.test(key);

function blankLike(value: ContentValue): ContentValue {
  if (typeof value === "string") return "";
  if (typeof value === "boolean") return false;
  if (Array.isArray(value)) return [];
  return Object.fromEntries(Object.entries(value).map(([key, field]) => [key, blankLike(field)]));
}

type FieldProps = {
  name: string;
  value: ContentValue;
  example: ContentValue;
  onChange: (value: ContentValue) => void;
  disabled: boolean;
  section: string;
};

function Field({ name, value, example, onChange, disabled, section }: FieldProps) {
  const label = labelFor(name);
  const hint = HINTS[name];

  if (typeof example === "boolean") {
    return <Toggle checked={Boolean(value)} onChange={onChange} label={label} hint={hint} />;
  }

  if (typeof example === "string") {
    const text = typeof value === "string" ? value : "";

    if (HEX_COLOUR.test(example)) {
      return <ColourField label={label} hint={hint} value={text} fallback={example} onChange={onChange} disabled={disabled} />;
    }

    if (isImageField(section, name) || name === "fileUrl") {
      const isImage = isImageField(section, name);
      return (
        <div>
          <span className="mb-2 block text-sm font-medium text-ink">
            {label} {hint && <span className="text-xs font-normal text-muted">{hint}</span>}
          </span>
          <UploadField
            value={text}
            onChange={onChange}
            upload={isImage ? uploadImage : uploadDocument}
            accept={isImage ? "image/*" : "application/pdf"}
            placeholder={isImage ? "https://… or upload a photo" : "https://… or upload a PDF"}
            preview={isImage ? { fallback: example } : false}
          />
        </div>
      );
    }

    const multiline = isMultiline(name, example);
    return (
      <label className="block">
        <span className="mb-2 block text-sm font-medium text-ink">
          {label}{" "}
          {(hint || (multiline && example.includes("\n"))) && (
            <span className="text-xs font-normal text-muted">{hint ?? "press Enter where the line should break"}</span>
          )}
        </span>
        {multiline ? (
          <textarea
            className={`${inputClass} min-h-[72px] leading-relaxed`}
            rows={Math.min(6, Math.max(2, Math.ceil(text.length / 90) + text.split("\n").length - 1))}
            value={text}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
          />
        ) : (
          <input className={inputClass} value={text} disabled={disabled} onChange={(event) => onChange(event.target.value)} />
        )}
      </label>
    );
  }

  if (Array.isArray(example)) {
    const list = Array.isArray(value) ? value : [];
    const template = example[0] ?? "";
    const isCards = typeof template === "object" && !Array.isArray(template);

    const update = (index: number, item: ContentValue) => onChange(list.map((current, i) => (i === index ? item : current)));
    const remove = (index: number) => onChange(list.filter((_, i) => i !== index));
    const move = (index: number, by: number) => {
      const next = [...list];
      const [item] = next.splice(index, 1);
      next.splice(index + by, 0, item);
      onChange(next);
    };

    const controls = (index: number) =>
      !disabled && (
        <span className="flex shrink-0 gap-1">
          <button type="button" aria-label="Move up" disabled={index === 0} onClick={() => move(index, -1)} className="rounded-md p-1.5 text-muted hover:bg-soft disabled:opacity-30">
            <ArrowUp className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Move down" disabled={index === list.length - 1} onClick={() => move(index, 1)} className="rounded-md p-1.5 text-muted hover:bg-soft disabled:opacity-30">
            <ArrowDown className="h-4 w-4" />
          </button>
          <button type="button" aria-label="Remove" onClick={() => remove(index)} className="rounded-md p-1.5 text-red-600 hover:bg-red-50">
            <Trash2 className="h-4 w-4" />
          </button>
        </span>
      );

    return (
      <div>
        <span className="mb-2 block text-sm font-medium text-ink">{label}</span>
        <div className="space-y-2">
          {list.map((item, index) =>
            isCards ? (
              <div key={index} className="rounded-xl border border-line bg-soft p-3">
                <div className="mb-2 flex items-center justify-between">
                  <small className="text-xs font-bold text-[#16404D]">{String(index + 1).padStart(2, "0")}</small>
                  {controls(index)}
                </div>
                <div className="grid gap-3">
                  {Object.entries(template as ContentSection).map(([key, fieldExample]) => (
                    <Field
                      key={key}
                      name={key}
                      example={fieldExample}
                      value={(item as ContentSection)[key] ?? blankLike(fieldExample)}
                      onChange={(fieldValue) => update(index, { ...(item as ContentSection), [key]: fieldValue })}
                      disabled={disabled}
                      section={section}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div key={index} className="flex items-center gap-2">
                <input className={inputClass} value={String(item)} disabled={disabled} onChange={(event) => update(index, event.target.value)} />
                {controls(index)}
              </div>
            )
          )}
        </div>
        {!disabled && (
          <button type="button" className={`${secondaryButton} mt-2 py-2 text-xs`} onClick={() => onChange([...list, blankLike(template)])}>
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        )}
      </div>
    );
  }

  const group = (value && typeof value === "object" && !Array.isArray(value) ? value : {}) as ContentSection;
  return (
    <fieldset className="rounded-xl border border-line p-4">
      <legend className="px-1.5 text-xs font-bold tracking-[1.2px] text-[#16404D] uppercase">{label}</legend>
      <div className="grid gap-4">
        {Object.entries(example).map(([key, fieldExample]) => (
          <Field
            key={key}
            name={key}
            example={fieldExample}
            value={group[key] ?? fieldExample}
            onChange={(fieldValue) => onChange({ ...group, [key]: fieldValue })}
            disabled={disabled}
            section={section}
          />
        ))}
      </div>
    </fieldset>
  );
}

export default function ContentAdmin() {
  const allowed = usePermissions("content");

  const [saved, setSaved] = useState<SiteContent | null>(null);
  const [defaults, setDefaults] = useState<SiteContent | null>(null);
  const [draft, setDraft] = useState<SiteContent | null>(null);
  // The open tab lives in the URL (?tab=home), so menu links can open a specific tab.
  const [params, setParams] = useSearchParams();
  const requested = params.get("tab");
  const tab = TABS.some((item) => item.key === requested) ? (requested as string) : TABS[0].key;
  const setTab = (key: string) => setParams({ tab: key }, { replace: true });
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    getSiteContent()
      .then(({ content, defaults: launch }) => {
        setSaved(content);
        setDraft(content);
        setDefaults(launch);
      })
      .catch((error) => toast.error(getApiErrorMessage(error, "Failed to load website content")));
  }, []);

  const dirtyTabs = useMemo(
    () => new Set(TABS.filter((item) => saved && draft && JSON.stringify(saved[item.key]) !== JSON.stringify(draft[item.key])).map((item) => item.key)),
    [saved, draft]
  );

  if (!draft || !defaults || !saved) {
    return (
      <>
        <PageHeader crumb="Website content" title="Website content" />
        <div className="flex justify-center py-20 text-[#16404D]">
          <LoadingSpinner size="lg" label="Loading" />
        </div>
      </>
    );
  }

  const active = TABS.find((item) => item.key === tab) ?? TABS[0];
  const example = defaults[tab];
  const section = draft[tab];

  const save = async () => {
    try {
      setSaving(true);
      const content = await saveSection(tab, section);
      setSaved(content);
      setDraft((current) => ({ ...(current ?? content), [tab]: content[tab] }));
      toast.success(`${active.label} saved — the website shows it now`);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to save"));
    } finally {
      setSaving(false);
    }
  };

  const reset = async () => {
    try {
      setSaving(true);
      const content = await resetSection(tab);
      setSaved(content);
      setDraft((current) => ({ ...(current ?? content), [tab]: content[tab] }));
      toast.success(`${active.label} restored to the launch text`);
      setConfirmReset(false);
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to reset"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        crumb="Website content"
        title="Website content"
        description="The text and photos on every page of the website. Each tab saves on its own."
        action={
          <a className={secondaryButton} href={`${appConfig.siteUrl}${active.page}`} target="_blank" rel="noopener noreferrer">
            View page <ExternalLink className="h-4 w-4" />
          </a>
        }
      />

      <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1.5">
        {TABS.map((item) => (
          <Fragment key={item.key}>
          {item.key === "images" && <span aria-hidden="true" className="mx-1 w-px shrink-0 self-stretch bg-line" />}
          <button
            onClick={() => setTab(item.key)}
            className={`relative rounded-lg border px-3.5 py-2 text-[13px] font-semibold whitespace-nowrap transition ${
              tab === item.key ? "border-[#16404D] bg-blush text-[#16404D]" : "border-transparent text-muted hover:bg-soft hover:text-ink"
            }`}
          >
            {item.label}
            {dirtyTabs.has(item.key) && <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-amber-500 align-middle" title="Unsaved changes" />}
          </button>
          </Fragment>
        ))}
      </div>

      <div className={`${panelClass} p-5`}>
        <p className="mb-5 text-sm text-muted">{active.description}</p>

        {tab === "theme" && <ThemePreview theme={themeColours(section, example)} />}

        <div className="grid gap-5">
          {Object.entries(example).map(([key, fieldExample]) => (
            <Field
              key={`${tab}.${key}`}
              name={key}
              example={fieldExample}
              value={section[key] ?? fieldExample}
              onChange={(value) => setDraft({ ...draft, [tab]: { ...section, [key]: value } })}
              disabled={!allowed.update}
              section={tab}
            />
          ))}
        </div>

        {allowed.update && (
          <div className="sticky bottom-0 -mx-5 mt-6 -mb-5 flex flex-wrap items-center justify-between gap-3 rounded-b-xl border-t border-line bg-surface/95 px-5 py-4 backdrop-blur">
            <button type="button" className={secondaryButton} onClick={() => setConfirmReset(true)}>
              <RotateCcw className="h-4 w-4" /> {tab === "theme" ? "Restore default colours" : "Restore launch text"}
            </button>
            <div className="flex items-center gap-3">
              {dirtyTabs.has(tab) && (
                <button type="button" className="text-sm text-muted hover:text-ink" onClick={() => setDraft({ ...draft, [tab]: saved[tab] })}>
                  Discard changes
                </button>
              )}
              <button className={primaryButton} disabled={saving || !dirtyTabs.has(tab)} onClick={save}>
                {saving ? "Saving…" : `Save ${active.label.toLowerCase()}`}
              </button>
            </div>
          </div>
        )}
      </div>

      <DialogBox
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title={`Restore the ${active.label} tab?`}
        description="Every field on this tab goes back to the text the website launched with. Other tabs are untouched."
        size="sm"
        onConfirm={reset}
        confirmLabel="Restore"
        submitting={saving}
        submittingLabel="Restoring..."
        destructive
      >
        <p className="text-sm text-muted">Your edits on this tab are lost.</p>
      </DialogBox>
    </>
  );
}
