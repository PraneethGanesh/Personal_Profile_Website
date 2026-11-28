import { useState } from 'react';
import { projects } from '../data/projects';
import { useExpansion } from '../hooks/useExpansion';

const categories = ['All', 'Backend', 'Frontend', 'AI & Research', 'DevOps'];

export function Projects() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const { expanded, toggle } = useExpansion<string>();
  const filteredProjects = projects.filter(project =>
    (category === 'All' || project.category === category) &&
    [project.title, project.description, project.category, ...project.tags, ...project.details].join(' ').toLowerCase().includes(query.trim().toLowerCase()),
  );
  const resetFilters = () => { setQuery(''); setCategory('All'); };

  return <section className="projects" id="projects">
    <p className="section-kicker">Selected work</p>
    <h2 className="heading">My <span>Projects</span></h2>
    <div className="project-toolbar">
      <label htmlFor="project-search">Find a project</label>
      <div className="search-field">
        <i className="bx bx-search" aria-hidden="true" />
        <input id="project-search" type="search" placeholder="Search by name, technology, or feature…" value={query} onChange={event => setQuery(event.target.value)} />
      </div>
      <div className="filter-chips" role="group" aria-label="Filter projects by category">
        {categories.map(filter => <button key={filter} type="button" className={category === filter ? 'selected' : undefined} aria-pressed={category === filter} onClick={() => setCategory(filter)}>{filter}</button>)}
      </div>
      <p className="result-count" role="status">{filteredProjects.length} of {projects.length} projects</p>
    </div>
    <div className="projects-container">
      {filteredProjects.map(project => <article className="projects-box" key={project.id}>
        <i className={`bx ${project.icon}`} aria-hidden="true" />
        <p className="project-category">{project.category}</p>
        <h3>{project.title}</h3>
        <p>{project.description}</p>
        <ul className="technology-tags" aria-label="Technologies and features">{project.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        <div className="project-details" id={`project-details-${project.id}`} hidden={!expanded.has(project.id)}>
          <ul>{project.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
        </div>
        {project.url && <a href={project.url} className="project-source" target="_blank" rel="noopener noreferrer">{project.linkLabel}<span className="sr-only">: {project.title} (opens in a new tab)</span> <i className="bx bx-link-external" aria-hidden="true" /></a>}
        <button type="button" className="btn view-details-btn" onClick={() => toggle(project.id)} aria-expanded={expanded.has(project.id)} aria-controls={`project-details-${project.id}`}>{expanded.has(project.id) ? 'Hide Details' : 'View Details'}<span className="sr-only"> for {project.title}</span></button>
      </article>)}
      {filteredProjects.length === 0 && <div className="empty-state">
        <i className="bx bx-search-alt" aria-hidden="true" />
        <h3>No matching projects</h3><p>Try another keyword or browse all categories.</p>
        <button type="button" className="btn" onClick={resetFilters}>Clear filters</button>
      </div>}
    </div>
  </section>;
}
