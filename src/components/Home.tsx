import { useTypingRole } from '../hooks/useTypingRole';

export function Home() {
  const role = useTypingRole();
  return (<section className="home" id="home">
        <div className="home-img">
            <img fetchPriority="high" src="./image/Praneeth.jpg" alt="Profile Image" />
        </div>
        <div className="home-content">
            <p className="home-greeting">Hello, welcome</p>
            <h1>Praneeth Ganesh, Software Engineer</h1>
            <p className="profile-headline">Software Engineer | Full Stack Development, Cloud, DevOps &amp; AI</p>
            <p className="home-role">I build as a <span className="multiple-text">{role}</span><span className="typing-cursor" aria-hidden="true">|</span></p>
            <div className="social-media">
                <a href="https://www.linkedin.com/in/praneeth-ganesh/" aria-label="LinkedIn"><i className="bx bxl-linkedin" aria-hidden="true"></i></a>
                <a href="https://github.com/PraneethGanesh" aria-label="GitHub"><i className="bx bxl-github" aria-hidden="true"></i></a>
                <a href="https://www.instagram.com/praneeth_ganesh/" aria-label="Instagram"><i className="bx bxl-instagram" aria-hidden="true"></i></a>
            </div>
            <p>From responsive interfaces to secure Java services and event-driven systems, I build software with a focus on usability, reliability, and maintainability.</p>
            <a href="#projects" className="btn">Explore My Work</a>
        </div>
    </section>);
}
