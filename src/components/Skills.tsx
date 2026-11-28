import { skills } from '../data/skills';
import { useExpansion } from '../hooks/useExpansion';

export function Skills() {
  const { expanded, toggle } = useExpansion<number>();
  return <section className="skills" id="skills">
    <h2 className="heading">My <span>Skills</span></h2>
    <div className="skills-container">
      {skills.map((skill, index) => <article className="skills-box" key={skill.title}>
        <i className={`bx ${skill.icon}`} aria-hidden="true" />
        <h3>{skill.title}</h3><p>{skill.summary}</p>
        <p id={`skill-details-${index}`} hidden={!expanded.has(index)}>{skill.details}</p>
        <button type="button" className="btn" onClick={() => toggle(index)} aria-expanded={expanded.has(index)} aria-controls={`skill-details-${index}`}>{expanded.has(index) ? 'Read Less' : 'Read More'}<span className="sr-only"> about {skill.title}</span></button>
      </article>)}
    </div>
  </section>;
}
