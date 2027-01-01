import { type PanoramaSources } from '../components/PanoramaViewer';
import { type CarouselSlide } from '../components/ProjectCarousel';
import { type ProjectVideoSources } from '../components/ProjectVideo';

export interface ProjectItem {
  id: string;
  index: string;
  category: string;
  title: string;
  summary: string;
  description: string;
  techStack: string[];
  notes: string[];
  imageUrl: string;
  imageAlt: string;
  mediaPosition?: string;
  video?: ProjectVideoSources;
  panorama?: PanoramaSources;
  carousel?: CarouselSlide[];
  repoUrl: string;
  featured: boolean;
}

export interface ExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  period: string;
  highlights: string[];
}

export interface EducationItem {
  id: string;
  institution: string;
  location: string;
  program: string;
  period: string;
}

export interface SkillGroup {
  category: string;
  items: string;
}

export const PROFILE = {
  name: 'Zahid Setiansyah',
  role: 'Unity Developer',
  location: 'Indonesia',
  availability: 'Open to Internship Opportunities',
  email: 'mhmdzahids@gmail.com',
  githubUrl: 'https://github.com/mhmdzahids',
  linkedinUrl: 'https://www.linkedin.com/in/m-zahid-setiansyah',
  cvUrl: 'https://drive.google.com/file/d/1dDWrS0PHeRueVinoapLutNErXyiftGFL/view?usp=sharing',
  year: '2026',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'kelereng',
    index: '01',
    category: 'Personal Project',
    title: 'Kelereng Kampung',
    summary: 'Traditional Indonesian marble game developed using Unity.',
    description:
      'Traditional Indonesian marble game developed using Unity, translating classic street-marble physics and turn-based rules into a playable 3D environment.',
    techStack: ['Unity', 'C#', 'Blender'],
    notes: [
      'Implemented physics-based marble launching, collision response, and ground friction tuning in C#.',
      'Modeled village courtyard props and marble assets in Blender.',
      'Structured game state management for turn sequencing, scoring, and round resets.',
    ],
    imageUrl: '/assets/aistudio/kelereng_poster.webp',
    imageAlt:
      'Kelereng Kampung — Unity 3D traditional Indonesian marble game gameplay',
    video: {
      desktopUrl: '/assets/aistudio/kelereng_desktop.mp4',
      mobileUrl: '/assets/aistudio/kelereng_mobile.mp4',
      fallbackUrl: '/assets/aistudio/kelereng_desktop.mp4',
      posterUrl: '/assets/aistudio/kelereng_poster.webp',
    },
    repoUrl: 'https://github.com',
    featured: true,
  },
  {
    id: 'circus-drawing',
    index: '02',
    category: 'Interactive Installation',
    title: 'Interactive Circus Drawing',
    summary:
      'Interactive circus-themed drawing installation for large curved venue displays.',
    description:
      'Immersive circus-themed interactive drawing installation built in Unity for Black Owl venues across Indonesia, transforming guests’ scanned animal drawings into live 3D textured characters on curved LED displays.',
    techStack: ['Unity', 'C#', 'Blender'],
    notes: [
      'Built the real-time scanning pipeline in Unity (C#) mapping five hand-colored animal drawing templates onto animated 3D circus characters.',
      'Modeled, lit, and animated the circus arena environment in Blender and Unity for ultra-wide curved displays (4864×1792).',
      'Rolled out across every Black Owl branch in Indonesia, adapting display scaling and on-site lighting including a seasonal Christmas edition.',
    ],
    imageUrl: '/assets/aistudio/circus_poster.webp?v=2',
    imageAlt:
      'Interactive Circus Drawing — Live curved-display circus installation at Black Owl venue',
    mediaPosition: 'object-[50%_72%]',
    video: {
      desktopUrl: '/assets/aistudio/circus_desktop.mp4?v=2',
      mobileUrl: '/assets/aistudio/circus_mobile.mp4?v=2',
      fallbackUrl: '/assets/aistudio/circus_desktop.mp4?v=2',
      posterUrl: '/assets/aistudio/circus_poster.webp?v=2',
    },
    carousel: [
      {
        url: '/assets/aistudio/WhatsApp_Image_2026-09-28_at_11.35.52_cfe3fb4b.jpeg',
        alt: 'Interactive Circus Drawing — Wide venue display with animated 3D circus animals and trapeze stage',
        objectPosition: 'object-center',
      },
      {
        url: '/assets/aistudio/image_d82a8299.png',
        alt: 'Interactive Circus Drawing — Live on-site Black Owl Show display with animated 3D scanned characters on stage',
        objectPosition: 'object-[50%_38%]',
      },
    ],
    repoUrl: 'https://github.com',
    featured: true,
  },
  {
    id: 'christmas-drawing',
    index: '03',
    category: 'Interactive Installation',
    title: 'Interactive Christmas Drawing',
    summary:
      'Seasonal Christmas edition of the interactive drawing installation for Black Owl venues.',
    description:
      'A festive winter edition of the Black Owl interactive drawing installation in Unity, built by swapping the scene environment, decorations, and lighting while reusing the real-time drawing-to-3D character pipeline.',
    techStack: ['Unity', 'C#', 'Blender'],
    notes: [
      'Delivered the seasonal Christmas edition by swapping environment assets, igloos, pine trees, gifts, icicles, and lighting inside the existing Unity architecture.',
      'Adapted animated winter characters (polar bear, penguin, reindeer, and husky) to receive live scanned guest drawings as textures.',
      'Tuned cold-to-warm contrast lighting and string lights to match on-site curved venue displays across Indonesia, starting from the base snowy terrain layout shown in the display preview photo before decorations were added.',
    ],
    imageUrl: '/assets/aistudio/christmas_poster.webp',
    imageAlt:
      'Interactive Christmas Drawing — Festive snowy winter village installation for Black Owl venue displays',
    video: {
      desktopUrl: '/assets/aistudio/christmas_desktop.mp4',
      mobileUrl: '/assets/aistudio/christmas_mobile.mp4',
      fallbackUrl: '/assets/aistudio/christmas_desktop.mp4',
      posterUrl: '/assets/aistudio/christmas_poster.webp',
    },
    carousel: [
      {
        url: '/assets/aistudio/7f791782-de46-4946-ac0c-93eb8b45dd29_0199842c.jpg',
        alt: 'Interactive Christmas Drawing — On-site Black Owl venue display preview before Christmas decorations were added',
        objectPosition: 'object-center',
        caption: 'On-site display view (before decorations were added)',
      },
    ],
    repoUrl: 'https://github.com',
    featured: true,
  },
  {
    id: 'sliding-screen',
    index: '04',
    category: 'Interactive Installation',
    title: 'Interactive Sliding Screen',
    summary:
      'Track-mounted interactive sliding touchscreen display for Universitas Pertahanan RI.',
    description:
      'An interactive wall-mounted sliding touchscreen installation for Universitas Pertahanan RI. Visitors slide the vertical display along the horizontal track to reveal synchronized chapters and tap directly on-screen to explore campus profiles, milestones, faculties, leadership, and institutional history.',
    techStack: ['Unity', 'C#', 'UI/UX'],
    notes: [
      'Synchronized on-screen chapters with horizontal sliding movement along the printed wall timeline backdrop.',
      'Built responsive touchscreen overlays covering milestones, campus profile, vision and mission, faculties, leadership, and university history.',
      'Designed high-contrast portrait layouts optimized for standing visitors interacting with a large-format display.',
    ],
    imageUrl: '/assets/aistudio/sliding_screen_thumb.webp',
    imageAlt:
      'Interactive Sliding Screen — Zahid standing beside the track-mounted Universitas Pertahanan RI sliding touchscreen display',
    mediaPosition: 'object-[50%_28%]',
    video: {
      desktopUrl: '/assets/aistudio/sliding_screen_desktop.mp4',
      mobileUrl: '/assets/aistudio/sliding_screen_mobile.mp4',
      fallbackUrl: '/assets/aistudio/sliding_screen_desktop.mp4',
      posterUrl: '/assets/aistudio/sliding_screen_thumb.webp',
    },
    carousel: [
      {
        url: '/assets/aistudio/sliding_screen_thumb.webp',
        alt: 'Interactive Sliding Screen — Track-mounted interactive touchscreen installation at Universitas Pertahanan RI',
        objectPosition: 'object-[50%_28%]',
        caption: 'On-site installation at Universitas Pertahanan RI',
      },
    ],
    repoUrl: 'https://github.com',
    featured: true,
  },
  {
    id: 'hologram-box',
    index: '05',
    category: 'Interactive Installation',
    title: 'Hologram Box',
    summary:
      'Glass-pyramid hologram display powered by a dynamic Unity content system.',
    description:
      'An interactive glass-pyramid display where an overhead TV reflects off angled glass panels to create the illusion of a floating 3D object inside the pyramid. Built in Unity with a dynamic content pipeline that automatically downloads new items and 3D models from a server without recompiling the application.',
    techStack: ['Unity', 'C#', 'Blender'],
    notes: [
      'Configured the glass-pyramid reflection setup driven by an overhead TV to project a floating 3D hologram illusion inside the display.',
      'Built a dynamic Unity (C#) content-loading system so new items and 3D models are downloaded automatically from a server without recompiling the app.',
      'Paired the projection with an interactive touchscreen selector allowing museum visitors to browse and switch displayed 3D artifacts.',
    ],
    imageUrl: '/assets/aistudio/hologram_poster.webp',
    imageAlt:
      'Hologram Box — Floating 3D building hologram projected inside the glass pyramid',
    mediaPosition: 'object-[50%_22%]',
    video: {
      desktopUrl: '/assets/aistudio/hologram_desktop.mp4',
      mobileUrl: '/assets/aistudio/hologram_mobile.mp4',
      fallbackUrl: '/assets/aistudio/hologram_desktop.mp4',
      posterUrl: '/assets/aistudio/hologram_poster.webp',
    },
    carousel: [
      {
        url: '/assets/aistudio/image_acc0ce85.png',
        alt: 'Hologram Box — Visitors viewing the floating 3D hologram projection at Museum Subang',
        objectPosition: 'object-[50%_40%]',
        caption: 'Visitors viewing the floating 3D hologram at Museum Subang',
      },
      {
        url: '/assets/aistudio/image_17b2a705.png',
        alt: 'Hologram Box — Front view of the glass-pyramid hologram display and interactive touchscreen selector',
        objectPosition: 'object-[50%_22%]',
        caption: 'Front view of the glass-pyramid display and touchscreen selector',
      },
    ],
    repoUrl: 'https://github.com',
    featured: true,
  },
  {
    id: 'lobby',
    index: '06',
    category: '3D Environment · 360° Panorama',
    title: 'Lobby Environment',
    summary: '3D environment modeling and scene composition using Blender.',
    description:
      'Architectural 3D lobby environment modeled, textured, and lit in Blender with an emphasis on spatial composition and warm interior lighting.',
    techStack: ['Blender', '3D Modeling'],
    notes: [
      'Constructed modular architectural geometry including curved ceiling soffits, arched windows, brick columns, and reception desks.',
      'Configured Cycles lighting and material roughness maps for realistic surface response across timber, carpet, and stone.',
      'Rendered as a 4K 360° equirectangular panorama and optimized for real-time engine import readiness.',
    ],
    imageUrl: '/assets/aistudio/lobby_360_4k.webp',
    imageAlt:
      'Lobby Environment — Interactive 360-degree 3D architectural lobby modeled and rendered in Blender',
    panorama: {
      previewUrl: '/assets/aistudio/lobby_360_preview.webp',
      hdUrl: '/assets/aistudio/lobby_360_4k.webp',
      fallbackUrl: '/assets/aistudio/lobby_360_4k.webp',
    },
    repoUrl: 'https://github.com',
    featured: true,
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: 'iptec',
    role: 'Unity Developer Intern',
    company: 'IPTEC',
    location: 'Depok (On-site)',
    period: 'Aug 2026 – December 2026',
    highlights: [
      'Shipped an immersive circus installation for Black Owl’s large curved venue displays, owning Unity (C#) scripting, Blender modeling, lighting and animation; scanned drawings of five animal templates become the textures of 3D animals in the live scene.',
      'Rolled it out to every Black Owl branch in Indonesia, reworking layout, scaling and composition for each display size and matching on-site lighting to the Unity editor; delivered a Christmas version by swapping only decorations and lighting.',
      'Built a glass-pyramid hologram display in Blender and Unity, correcting mirrored reflections across the four views and raising visibility in bright rooms with a black background and higher contrast.',
      'Built an internal face-swap project (ceiling webcam, external face-swap API, large monitor) that skips photos with no detected face to keep running.',
      'Built a Harry Potter-style VR spell-casting prototype and the lobby for a VR Hajj simulation (Blender to Unity).',
    ],
  },
  {
    id: 'cartesyx',
    role: 'Game Developer',
    company: 'Cartesyx Studio',
    location: 'Remote',
    period: 'Jul 2026 – December 2026',
    highlights: [
      'Built the character customization menu for a casual mobile game in development (hair, eyebrows, mouth, skin tone, shirt, pants, sandals), owning 3D art, UI and Unity implementation; every choice updates the 3D character instantly.',
    ],
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: 'president-university',
    institution: 'President University',
    location: 'Indonesia',
    program: 'B.Informatics (in progress), GPA 3.80/4.00',
    period: 'Sep 2024 – Present',
  },
  {
    id: 'inti-university',
    institution: 'INTI International University',
    location: 'Malaysia',
    program: 'Exchange, GPA 3.72/4.00; Dean’s Honor Roll (2025)',
    period: 'Aug – Dec 2025',
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    category: 'Game Development',
    items: 'Unity, C#',
  },
  {
    category: '3D & Modeling',
    items: 'Blender',
  },
  {
    category: 'Development Tools',
    items: 'Git, Visual Studio',
  },
];

export function buildPlainTextCv(): string {
  const expText = EXPERIENCE.map(
    (item) =>
      `${item.role} — ${item.company}, ${item.location} (${item.period})\n` +
      item.highlights.map((h) => `  - ${h}`).join('\n'),
  ).join('\n\n');

  const eduText = EDUCATION.map(
    (item) =>
      `${item.institution} — ${item.location} (${item.period})\n` +
      `  ${item.program}`,
  ).join('\n\n');

  const projText = PROJECTS.map(
    (p) =>
      `${p.index}. ${p.title} (${p.techStack.join(' · ')})\n` +
      `   ${p.description}\n` +
      p.notes.map((n) => `   - ${n}`).join('\n'),
  ).join('\n\n');

  const skillsText = SKILL_GROUPS.map((g) => `${g.category}: ${g.items}`).join('\n');

  return [
    `${PROFILE.name}`,
    `${PROFILE.role} · ${PROFILE.location}`,
    `${PROFILE.availability}`,
    `Email: ${PROFILE.email}`,
    `GitHub: ${PROFILE.githubUrl}`,
    `LinkedIn: ${PROFILE.linkedinUrl}`,
    '',
    'EXPERIENCE',
    '----------',
    expText,
    '',
    'EDUCATION',
    '---------',
    eduText,
    '',
    'SELECTED PROJECTS',
    '-----------------',
    projText,
    '',
    'TECHNICAL SKILLS',
    '----------------',
    skillsText,
    '',
  ].join('\n');
}

export function buildHtmlCv(): string {
  const expHtml = EXPERIENCE.map(
    (item) => `
      <section style="margin-bottom:20px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:16px;">
          <div>
            <h3 style="margin:0;font-size:15px;font-weight:600;color:#111;">${item.role}</h3>
            <p style="margin:2px 0 0;font-size:12px;color:#555;">${item.company}, ${item.location}</p>
          </div>
          <span style="font-size:12px;color:#555;white-space:nowrap;">${item.period}</span>
        </div>
        <ul style="margin:8px 0 0;padding-left:18px;font-size:13px;line-height:1.55;color:#222;">
          ${item.highlights.map((h) => `<li style="margin-bottom:4px;">${h}</li>`).join('')}
        </ul>
      </section>
    `,
  ).join('');

  const eduHtml = EDUCATION.map(
    (item) => `
      <section style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:16px;">
          <h3 style="margin:0;font-size:14px;font-weight:600;color:#111;">${item.institution}</h3>
          <span style="font-size:12px;color:#555;white-space:nowrap;">${item.location}</span>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:16px;margin-top:2px;">
          <p style="margin:0;font-size:13px;color:#333;">${item.program}</p>
          <span style="font-size:12px;color:#555;white-space:nowrap;">${item.period}</span>
        </div>
      </section>
    `,
  ).join('');

  const projHtml = PROJECTS.map(
    (p) => `
      <section style="margin-bottom:14px;">
        <div style="display:flex;justify-content:space-between;align-items:baseline;gap:16px;">
          <h3 style="margin:0;font-size:14px;font-weight:600;color:#111;">${p.index}. ${p.title}</h3>
          <span style="font-size:11px;color:#555;white-space:nowrap;">${p.techStack.join(' · ')}</span>
        </div>
        <p style="margin:4px 0 0;font-size:13px;line-height:1.5;color:#333;">${p.description}</p>
      </section>
    `,
  ).join('');

  const skillsHtml = SKILL_GROUPS.map(
    (g) => `<div style="margin-bottom:6px;font-size:13px;"><strong>${g.category}:</strong> ${g.items}</div>`,
  ).join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${PROFILE.name} — CV</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #111; max-width: 760px; margin: 40px auto; padding: 0 24px; }
    h1 { margin: 0; font-size: 28px; letter-spacing: -0.02em; }
    h2 { font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #555; border-bottom: 1px solid #ddd; padding-bottom: 6px; margin: 28px 0 14px; }
    @media print { body { margin: 16px auto; } }
  </style>
</head>
<body>
  <header style="border-bottom:2px solid #111;padding-bottom:16px;">
    <h1>${PROFILE.name}</h1>
    <p style="margin:4px 0 0;font-size:15px;color:#333;">${PROFILE.role} · ${PROFILE.location}</p>
    <p style="margin:6px 0 0;font-size:12px;color:#555;">${PROFILE.email} · ${PROFILE.availability}</p>
  </header>
  <h2>Experience</h2>
  ${expHtml}
  <h2>Education</h2>
  ${eduHtml}
  <h2>Selected Projects</h2>
  ${projHtml}
  <h2>Technical Skills</h2>
  ${skillsHtml}
</body>
</html>`;
}

export function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
