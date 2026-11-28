import { useEffect, useState } from 'react';

const roles = ['Software Engineer', 'Frontend Engineer', 'Backend Engineer', 'DevOps Engineer', 'AI Engineer'];

export function useTypingRole() {
  const [role, setRole] = useState(roles[0]);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setTimeout>;
    let roleIndex = 0;
    let current = roles[0];
    let deleting = true;
    const tick = () => {
      let delay = 60;
      if (deleting) {
        current = current.slice(0, -1);
        if (!current) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
        }
      } else {
        current = roles[roleIndex].slice(0, current.length + 1);
        if (current === roles[roleIndex]) { deleting = true; delay = 1000; }
      }
      setRole(current);
      timer = setTimeout(tick, delay);
    };
    const update = () => {
      clearTimeout(timer);
      if (media.matches) {
        setRole(roles[0]);
      } else {
        current = roles[0]; roleIndex = 0; deleting = true;
        setRole(current);
        timer = setTimeout(tick, 1000);
      }
    };
    update();
    media.addEventListener('change', update);
    return () => { clearTimeout(timer); media.removeEventListener('change', update); };
  }, []);
  return role;
}
