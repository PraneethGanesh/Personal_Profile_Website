import { useEffect, useState } from 'react';
import { useTheme } from '../hooks/useTheme';

const sections = [
  { id: 'home', label: 'Home' }, { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' }, { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' }, { id: 'certificates', label: 'Certificates' },
  { id: 'contact', label: 'Contact' },
];

export function Header() {
  const theme = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [progress, setProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const updateScroll = () => {
      setMenuOpen(false);
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(scrollable > 0 ? Math.min(100, Math.max(0, window.scrollY / scrollable * 100)) : 0);
      setShowBackToTop(window.scrollY > 600);
      let current = 'home';
      const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 80;
      for (const section of sections) {
        if ((document.getElementById(section.id)?.getBoundingClientRect().top ?? Infinity) <= headerHeight + 40) current = section.id;
      }
      if (scrollable > 0 && window.scrollY >= scrollable - 2) current = 'contact';
      setActiveSection(current);
    };
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setMenuOpen(false); };
    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return <>
    <div className="reading-progress" aria-hidden="true" style={{ width: `${progress}%` }} />
    <header className="header">
      <a href="#home" className="logo">Praneeth<span className="logo-dot">.</span></a>
      <nav id="main-navigation" className={`navbar${menuOpen ? ' active' : ''}`} aria-label="Main navigation" onClick={() => setMenuOpen(false)}>
        {sections.map(section => <a key={section.id} href={`#${section.id}`} className={activeSection === section.id ? 'active' : undefined} aria-current={activeSection === section.id ? 'location' : undefined}>{section.label}</a>)}
      </nav>
      <div className="header-actions">
        <button type="button" className="theme-toggle" onClick={theme.cycle} aria-label={`Color theme: ${theme.preference}. Switch to ${theme.next}`} title={`Theme: ${theme.preference}`}>
          <i className={`bx ${theme.preference === 'system' ? 'bx-desktop' : theme.preference === 'light' ? 'bx-sun' : 'bx-moon'}`} aria-hidden="true" />
          <span className="theme-label">{theme.preference}</span>
        </button>
        <button type="button" id="menu-icon" className={`bx ${menuOpen ? 'bx-x' : 'bx-menu'}`} onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation" aria-controls="main-navigation" aria-expanded={menuOpen} />
      </div>
    </header>
    {showBackToTop && <a href="#home" className="back-to-top" aria-label="Back to top"><i className="bx bx-up-arrow-alt" aria-hidden="true" /></a>}
  </>;
}
