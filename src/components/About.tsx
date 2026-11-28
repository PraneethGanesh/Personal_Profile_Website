import { useState } from 'react';

export function About() {
  const [expanded, setExpanded] = useState(false);
  return (<section className="about" id="about">
  <div className="about-content">
    <h2 className="heading">About <span>Me</span></h2>
    <h3>Software from interface to infrastructure</h3>
    <p>I’m a software engineer with hands-on backend experience in Java, Spring Boot, and microservices, alongside frontend development and AI research. My interests span the full software lifecycle: building interfaces, designing APIs, automating delivery, and preparing applications for the cloud.</p>
    <button type="button" className="btn" onClick={() => setExpanded(!expanded)} aria-expanded={expanded} aria-controls="aboutCard">{expanded ? 'Read Less' : 'Read More'}</button>
    <div id="aboutCard" className={`about-card${expanded ? " visible" : ""}`} hidden={!expanded}>
      <p>My backend work includes REST APIs, JWT and OAuth 2.0 authentication, MySQL persistence, and event-driven communication with Apache Kafka and RabbitMQ. I also build web interfaces with Angular and React, and explore Docker, Jenkins, and Kubernetes through DevOps projects and practice.</p>
      <p>At ScleraVDMS, I worked on reusable report templates, inspection job queues, offline reminders, and versioned data models. I also contributed to the design of a transition from a monolithic backend to domain-focused microservices.</p>
      <p>As project lead and research presenter, I coordinated an AI-based system for converting 2D blueprints into 3D models. Our work was presented at IEEE AIDE 2026 and published in IEEE Xplore.</p>
      <h3>Education</h3>
      <p><strong>Bachelor of Engineering in Computer Science Engineering</strong><br />Sahyadri College of Engineering and Management, Mangalore<br />December 2022 – May 2026</p>
      <p><strong>Languages:</strong> English, Hindi, and Kannada.</p>
    </div>
  </div>
  <div className="about-img">
    <img loading="lazy" src="./image/about.jpg" alt="Praneeth Ganesh" />
  </div>
</section>);
}
