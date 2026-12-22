// Decap CMS configuration, built in code so it can be validated (scripts/check-cms.mjs). Dependency-free.
type F = Record<string, unknown>;
const s = (name: string, label: string, o: F = {}): F => ({ name, label, widget: 'string', ...o });
const t = (name: string, label: string, o: F = {}): F => ({ name, label, widget: 'text', ...o });
const list = (name: string, label: string, itemLabel = 'Paragraph', o: F = {}): F => ({ name, label, widget: 'list', collapsed: true, field: { name: 'item', label: itemLabel, widget: 'text' }, ...o });
const pairs = (name: string, label: string, a = 'Heading', b = 'Text'): F => ({ name, label, widget: 'list', collapsed: true, summary: '{{fields.title}}', fields: [s('title', a), t('text', b)] });
const obj = (name: string, label: string, fields: F[]): F => ({ name, label, widget: 'object', collapsed: true, fields });

/** Mirrors content/site/{en,ur}.json exactly. */
export function siteFields(): F[] {
  return [
    obj('org', 'Organisation identity and footer text', [s('name', 'Name'), s('descriptor', 'Official description'), s('motto', 'Motto'), s('supporting', 'Supporting statement'), t('footerBlurb', 'Footer description')]),
    obj('about', 'About Us', [
      s('eyebrow', 'Section label'), s('homeTitle', 'Homepage heading'), list('homeBody', 'Homepage introduction'), t('notice', 'Independence notice'), s('pageTitle', 'Page title'), t('pageIntro', 'Page introduction'),
      obj('beginning', 'The Beginning', [s('t', 'Heading'), list('p', 'Paragraphs')]),
      obj('who', 'Who We Are', [s('t', 'Heading'), t('p', 'Paragraph'), pairs('pillars', 'Three pillars')]),
      s('visionT', 'Heading: Our Vision'), s('missionT', 'Heading: Our Mission'), s('valuesT', 'Heading: Our Core Values'), s('objectivesT', 'Heading: Our Objectives'), s('focusT', 'Heading: Areas of Focus'),
      obj('voice', 'Every Voice Matters', [s('t', 'Heading'), t('lead', 'Lead sentence'), pairs('items', 'Commitments', 'Opening word', 'Rest of sentence'), s('assessed', 'Lead-in to criteria'), list('criteria', 'Criteria', 'Criterion')]),
      obj('nation', 'One Nation, Many Identities', [s('t', 'Heading'), s('lead', 'Lead sentence'), list('p', 'Paragraphs'), list('regions', 'Regions', 'Region')]),
      obj('independent', 'Independent Thinking', [s('t', 'Heading'), t('quote', 'Statement'), pairs('cols', 'Two columns')]),
      obj('road', 'The Road Ahead', [s('t', 'Heading'), s('lead', 'Lead sentence'), list('p', 'Paragraphs'), pairs('steps', 'Learn / Lead / Contribute'), t('note', 'Closing note')])
    ]),
    s('vmEyebrow', 'Homepage label: Vision and Mission'),
    t('visionText', 'Vision statement'), pairs('visionPoints', 'Vision points'),
    t('missionText', 'Mission statement'), pairs('missionPoints', 'Mission points'),
    obj('objectives', 'Objectives', [s('eyebrow', 'Section label'), s('title', 'Heading'), t('pageIntro', 'Page introduction'), pairs('items', 'The eight objectives')]),
    obj('principles', 'Core values (What We Stand For)', [s('eyebrow', 'Section label'), s('title', 'Heading'), pairs('items', 'The eight principles')]),
    obj('focus', 'Areas of Focus', [s('eyebrow', 'Section label'), s('title', 'Heading'), t('note', 'Notice (intended work, not achievements)'), pairs('items', 'Areas')]),
    obj('founder', 'Founder & Chairman: name and message', [
      s('eyebrow', 'Homepage label'), s('name', 'Name'), s('title', 'Designation'), s('org', 'Organisation'), t('quote', 'Pull quote'), s('greeting', 'Greeting'),
      list('excerpt', 'Homepage excerpt (paragraphs)'), list('message', 'Full message (paragraphs, in order)')
    ]),
    obj('leadership', 'Founder biography (Leadership page)', [
      s('eyebrow', 'Label'), s('title', 'Heading'), t('pageIntro', 'Page introduction'), list('bio', 'Biography paragraphs'),
      s('educationT', 'Heading: Education'), t('education', 'Education'), s('experienceT', 'Heading: Organisational experience'), list('experience', 'Organisational experience'),
      s('professionalT', 'Heading: Media and professional'), list('professional', 'Media and professional introduction'), s('philosophyT', 'Heading: Leadership philosophy'), list('philosophy', 'Leadership philosophy'),
      t('vision', 'Closing vision line'), s('messageT', 'Heading: Message')
    ]),
    obj('contact', 'Contact information text', [s('eyebrow', 'Label'), s('title', 'Heading'), t('intro', 'Introduction'), s('emailLabel', 'Label: official email'), t('secretariat', 'National Secretariat statement'), s('social', 'Label: social media'), s('handle', 'Label: social media handle')]),
    obj('join', 'Join YAP and membership information', [s('eyebrow', 'Label'), s('title', 'Heading'), t('lead', 'Lead'), s('how', 'Heading: how to apply'), list('steps', 'Steps', 'Step'), t('notice', 'Review and under-18 notice'), t('caution', 'Membership caution'), s('opens', 'Note: form opens in new tab')])
  ];
}

export const NEWS_CATEGORIES = ['Official Announcements', 'Press Releases', 'Activities & Events'];
export const DOC_CATEGORIES = ['Official Prospectus', 'Official Notifications', 'Policies and Guidelines', 'Membership Information', 'Annual Reports'];
export const GALLERY_CATEGORIES = ['Official events', 'Meetings and conferences', 'Youth activities', 'Press coverage', 'Official organisational photographs'];

export function buildCmsConfig(repo: string, branch: string): F {
  return {
    backend: { name: 'github', repo, branch, auth_endpoint: 'api/auth' },
    load_config_file: false, publish_mode: 'editorial_workflow', media_folder: 'public/uploads', public_folder: '/uploads', locale: 'en',
    collections: [
      { name: 'site', label: 'Organisational content (English & Urdu)', files: [
        { name: 'site_en', label: 'English', file: 'content/site/en.json', format: 'json', fields: siteFields() },
        { name: 'site_ur', label: 'Urdu (اردو)', file: 'content/site/ur.json', format: 'json', fields: siteFields() }
      ] },
      { name: 'news', label: 'News & Updates', folder: 'content/news', extension: 'md', format: 'frontmatter', create: true, slug: '{{year}}-{{month}}-{{day}}-{{slug}}', summary: '{{title}} ({{category}})', fields: [
        s('title', 'Title (English)'), s('title_ur', 'Title (Urdu)', { required: false }),
        { name: 'date', label: 'Publication date', widget: 'datetime', format: 'YYYY-MM-DD', date_format: 'YYYY-MM-DD', time_format: false },
        { name: 'category', label: 'Category', widget: 'select', options: NEWS_CATEGORIES }, { name: 'featured', label: 'Featured', widget: 'boolean', default: false },
        t('summary', 'Summary (English)'), t('summary_ur', 'Summary (Urdu)', { required: false }),
        { name: 'image', label: 'Featured image', widget: 'image', required: false }, { name: 'attachment', label: 'Attached PDF (optional)', widget: 'file', required: false },
        { name: 'body', label: 'Body (English)', widget: 'markdown' }, t('body_ur', 'Body (Urdu, Markdown)', { required: false })
      ] },
      { name: 'documents', label: 'Official Documents', folder: 'content/documents', extension: 'json', format: 'json', create: true, fields: [
        s('title', 'Title (English)'), s('title_ur', 'Title (Urdu)', { required: false }), { name: 'category', label: 'Category', widget: 'select', options: DOC_CATEGORIES },
        t('description', 'Description (English)', { required: false }), t('description_ur', 'Description (Urdu)', { required: false }),
        s('date', 'Upload date (only if supplied, YYYY-MM-DD)', { required: false }), { name: 'file', label: 'PDF file', widget: 'file' }
      ] },
      { name: 'gallery', label: 'Media Gallery (authentic YAP photographs only)', folder: 'content/gallery', extension: 'json', format: 'json', create: true, fields: [
        s('title', 'Caption (English)'), s('title_ur', 'Caption (Urdu)', { required: false }), { name: 'category', label: 'Category', widget: 'select', options: GALLERY_CATEGORIES },
        { name: 'image', label: 'Photograph', widget: 'image' }, s('alt', 'Image description (English, for accessibility)'), s('alt_ur', 'Image description (Urdu)', { required: false })
      ] },
      { name: 'settings', label: 'Site settings', files: [
        { name: 'site', label: 'Official email, membership form, verified social links', file: 'content/settings/site.json', format: 'json', fields: [
          s('email', 'Official email'), s('membershipFormUrl', 'Membership Google Form URL (public "viewform" link)'),
          ...['instagram', 'facebook', 'x', 'youtube', 'linkedin', 'tiktok'].map((k) => s(k, `${k[0].toUpperCase() + k.slice(1)} URL (verified only)`, { required: false }))
        ] }
      ] }
    ]
  };
}
