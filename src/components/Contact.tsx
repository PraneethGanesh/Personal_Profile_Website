import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

const emptyFields = { fullName: '', email: '', message: '' };
type Field = keyof typeof emptyFields;

export function Contact({ apiBaseUrl = __CONTACT_API_URL__ }: { apiBaseUrl?: string }) {
  const contactEnabled = !!apiBaseUrl.trim();
  const [fields, setFields] = useState(emptyFields);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState('');
  const [failed, setFailed] = useState(false);
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => { request.current?.abort(); request.current = null; }, []);

  const errors = {
    fullName: !fields.fullName.trim() || fields.fullName.length > 120,
    email: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim()) || fields.email.length > 254,
    message: !fields.message.trim() || fields.message.length > 5000,
  };
  const invalid = (field: Field) => !!(touched[field] || submitted) && errors[field];
  const clearMessage = () => {
    if (request.current) return;
    setFields(emptyFields); setTouched({}); setSubmitted(false); setStatus(''); setFailed(false);
  };
  const submitMessage = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!contactEnabled || request.current) return;
    setSubmitted(true); setStatus(''); setFailed(false);
    if (Object.values(errors).some(Boolean)) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(`${apiBaseUrl.trim().replace(/\/$/, '')}/api/contact`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: fields.fullName.trim(), email: fields.email.trim(), message: fields.message.trim() }),
        signal: controller.signal,
      });
      if (request.current !== controller) return;
      if (response.status === 202) {
        setStatus('Thanks. Your message was accepted');
        setFields(emptyFields); setTouched({}); setSubmitted(false);
      } else {
        setFailed(true);
        setStatus(response.status === 429
          ? 'Too many requests. Please wait a minute and try again. Your message is still here.'
          : response.ok
            ? 'The server did not confirm acceptance. Your message is still here.'
            : 'Your message could not be confirmed. Please try again. Your message is still here.');
      }
    } catch {
      if (request.current !== controller) return;
      setFailed(true);
      setStatus('Your message could not be confirmed. Please try again. Your message is still here.');
    } finally {
      clearTimeout(timer);
      if (request.current === controller) { request.current = null; setPending(false); }
    }
  };
  const fieldProps = (field: Field) => ({
    value: fields[field], readOnly: pending, required: true,
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setFields(current => ({ ...current, [field]: event.target.value })),
    onBlur: () => setTouched(current => ({ ...current, [field]: true })),
    'aria-invalid': invalid(field),
  });

  return <section className="contact" id="contact" aria-labelledby="contact-heading">
    <p className="section-kicker">Let’s build something useful</p>
    <h2 className="heading" id="contact-heading">Get in <span>Touch</span></h2>
    <div className="contact-layout">
      <div className="contact-copy">
        <div className="contact-symbol" aria-hidden="true"><i className="bx bx-message-square-detail" /></div>
        <h3>Have a project in mind?</h3>
        <p>I welcome conversations about software engineering opportunities, interesting projects, and collaborations.</p>
        <p>Tell me what you’re working on, what you need, and how I can help. Leave your email so I can reply.</p>
        <ul className="contact-topics" aria-label="Areas of interest"><li>Frontend &amp; backend development</li><li>Cloud &amp; DevOps</li><li>AI &amp; research</li></ul>
      </div>
      <form className="contact-card" onSubmit={submitMessage} aria-busy={pending} aria-labelledby="message-heading" aria-describedby="contact-availability" noValidate>
        <h3 id="message-heading">Send a message</h3>
        <p className="contact-form-note">All fields are required.</p>
        <p id="contact-availability" className={`contact-availability${contactEnabled ? '' : ' unavailable'}`}>{contactEnabled ? 'Your message will be sent privately. Your email is used to reply.' : 'Message delivery is temporarily unavailable. Please try again later.'}</p>
        <fieldset disabled={!contactEnabled}>
          <legend className="sr-only">Your contact details and message</legend>
          <div className="contact-fields">
            <div className="contact-field">
              <label htmlFor="full-name">Full name <span aria-hidden="true">*</span></label>
              <input id="full-name" type="text" name="fullName" {...fieldProps('fullName')} maxLength={120} autoComplete="name" placeholder="Your name" aria-describedby="name-error" />
              <p id="name-error" className="field-error">{invalid('fullName') && 'Please enter your name.'}</p>
            </div>
            <div className="contact-field">
              <label htmlFor="email">Email address <span aria-hidden="true">*</span></label>
              <input id="email" type="email" name="email" {...fieldProps('email')} maxLength={254} autoComplete="email" placeholder="you@example.com" aria-describedby="email-error" />
              <p id="email-error" className="field-error">{invalid('email') && 'Please enter a valid email address.'}</p>
            </div>
          </div>
          <div className="contact-field">
            <label htmlFor="message">Message <span aria-hidden="true">*</span></label>
            <textarea id="message" name="message" {...fieldProps('message')} maxLength={5000} rows={6} placeholder="Tell me about your project or opportunity…" aria-describedby="message-error message-count" />
            <div className="message-meta">
              <p id="message-error" className="field-error">{invalid('message') && 'Please enter a message.'}</p>
              <p id="message-count" className="character-count">{fields.message.length} / 5,000</p>
            </div>
          </div>
          <div className="contact-actions">
            <button type="submit" className="btn" disabled={!contactEnabled || pending}>{pending ? 'Sending…' : 'Send Message'} <i className="bx bx-send" aria-hidden="true" /></button>
            <button type="button" className="btn secondary-btn" disabled={!contactEnabled || pending} onClick={clearMessage}>Clear</button>
          </div>
        </fieldset>
        {status && <p className={`form-status${failed ? ' form-error' : ''}`} role={failed ? 'alert' : 'status'}>{status}</p>}
      </form>
    </div>
  </section>;
}
