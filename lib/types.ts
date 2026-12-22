export type Pair = [string, string]; // [heading, text]

/** Organisational content. Source of truth: content/site/{en,ur}.json, editable in the CMS. */
export type Content = {
  org: { name: string; descriptor: string; motto: string; supporting: string; footerBlurb: string };
  about: {
    eyebrow: string; homeTitle: string; homeBody: string[]; notice: string; pageTitle: string; pageIntro: string;
    beginning: { t: string; p: string[] }; who: { t: string; p: string; pillars: Pair[] };
    visionT: string; missionT: string; valuesT: string; objectivesT: string; focusT: string;
    voice: { t: string; lead: string; items: Pair[]; assessed: string; criteria: string[] };
    nation: { t: string; lead: string; p: string[]; regions: string[] };
    independent: { t: string; quote: string; cols: Pair[] };
    road: { t: string; lead: string; p: string[]; steps: Pair[]; note: string };
  };
  vmEyebrow: string; visionText: string; visionPoints: Pair[]; missionText: string; missionPoints: Pair[];
  objectives: { eyebrow: string; title: string; pageIntro: string; items: Pair[] };
  principles: { eyebrow: string; title: string; items: Pair[] };
  focus: { eyebrow: string; title: string; note: string; items: Pair[] };
  founder: { eyebrow: string; quote: string; name: string; title: string; org: string; greeting: string; excerpt: string[]; message: string[] };
  leadership: {
    eyebrow: string; title: string; pageIntro: string; bio: string[]; educationT: string; education: string; experienceT: string; experience: string[];
    professionalT: string; professional: string[]; philosophyT: string; philosophy: string[]; vision: string; messageT: string;
  };
  contact: { eyebrow: string; title: string; intro: string; emailLabel: string; secretariat: string; social: string; handle: string };
  join: { eyebrow: string; title: string; lead: string; how: string; steps: string[]; notice: string; caution: string; opens: string };
};

/** Interface wording (menus, buttons, form labels). Lives in lib/ui.json (developer-edited). */
export type Ui = {
  nav: Record<'home' | 'about' | 'leadership' | 'objectives' | 'news' | 'join' | 'contact' | 'documents' | 'gallery' | 'menu' | 'close' | 'language' | 'primary' | 'skip', string>;
  cta: Record<'discover' | 'member' | 'apply' | 'readMore' | 'viewAll' | 'download' | 'fullProfile' | 'allNews' | 'allDocs' | 'openGallery', string>;
  hero: { line: string[] };
  news: { eyebrow: string; title: string; pageIntro: string; cats: Record<string, string>; search: string; featured: string; empty: string; none: string; back: string; attachment: string; translationNote: string; published: string };
  docs: { eyebrow: string; title: string; intro: string; cats: string[]; empty: string; annualEmpty: string; uploaded: string };
  gallery: { eyebrow: string; title: string; intro: string; cats: string[]; empty: string; all: string };
  contact: { form: Record<'name' | 'email' | 'subject' | 'message' | 'send' | 'sending' | 'ok' | 'fail' | 'invalid' | 'wait', string> };
  footer: Record<'quick' | 'contactT' | 'rights' | 'secretariatShort' | 'notParty', string>;
  news404: string; goHome: string;
};

type Merge<A, B> = Omit<A, keyof B> & Omit<B, keyof A> & { [K in keyof A & keyof B]: A[K] & B[K] };
export type Copy = Merge<Ui, Content>;
