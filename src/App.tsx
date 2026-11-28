import { Analytics } from '@vercel/analytics/react';
import { Header } from './components/Header';
import { Home } from './components/Home';
import { About } from './components/About';
import { Experience } from './components/Experience';
import { Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { Certificates } from './components/Certificates';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';

export function App() {
  return <>
    <a className="skip-link" href="#home">Skip to content</a>
    <Header />
    <main><Home /><About /><Experience /><Projects /><Skills /><Certificates /><Contact /></main>
    <Footer />
    <Analytics />
  </>;
}
