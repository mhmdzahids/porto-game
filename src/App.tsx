/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ContactFooter } from './components/ContactFooter';
import { EducationSection } from './components/EducationSection';
import { ExperienceSection } from './components/ExperienceSection';
import { FeaturedProjects } from './components/FeaturedProjects';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProjectModal } from './components/ProjectModal';
import { PROJECTS, type ProjectItem } from './data/portfolio';

const FEATURED_PROJECTS = PROJECTS.filter((p) => p.featured);

export default function App() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const absoluteOgImage = `${window.location.origin}/og-image.jpg`;

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;

    const setMeta = (selector: string, attr: 'property' | 'name', key: string, content: string) => {
      let tag = document.querySelector<HTMLMetaElement>(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.content = content;
    };

    setMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
    setMeta('meta[property="og:image"]', 'property', 'og:image', absoluteOgImage);
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', absoluteOgImage);
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#171717] text-[#F5F5F4] font-sans antialiased selection:bg-[#F5F5F4] selection:text-[#171717]">
      <Header />

      <main id="top">
        <HeroSection />
        <FeaturedProjects
          projects={FEATURED_PROJECTS}
          onSelectProject={setSelectedProject}
        />
        <ExperienceSection />
        <EducationSection />
        <ContactFooter />
      </main>

      <ProjectModal
        project={selectedProject}
        allProjects={PROJECTS}
        onClose={() => setSelectedProject(null)}
        onSelectProject={setSelectedProject}
      />
    </div>
  );
}
