import { experiences } from '../data/experience';

export function Experience() {
  return <section className="experience" id="experience">
    <p className="section-kicker">Professional background</p>
    <h2 className="heading">My <span>Experience</span></h2>
    <div className="experience-list">
      {experiences.map(experience => <article className="experience-card" key={experience.company}>
        <p className="experience-period">{experience.period}</p>
        <h3>{experience.role}</h3>
        <p className="experience-company">{experience.company}</p>
        <ul>{experience.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
      </article>)}
    </div>
  </section>;
}
