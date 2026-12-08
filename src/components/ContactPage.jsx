import { useEffect, useMemo, useState } from 'react';
import SiteFooter from './SiteFooter.jsx';
import SiteNavigation from './SiteNavigation.jsx';

const services = [
  { id: 'orientation', title: 'Faire le point sur ma démarche', detail: 'Carte de séjour, naturalisation ou carte de résident' },
  { id: 'preparation', title: 'Préparer l’examen civique', detail: 'Parcours de révision et entraînement' },
  { id: 'plateforme', title: 'Découvrir la plateforme', detail: 'Une présentation guidée de CIXAM' },
];

const timeSlots = ['09:30', '10:30', '11:30', '14:00', '15:00', '16:00'];

function getLocalDateString(date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 10);
}

export default function ContactPage() {
  const today = useMemo(() => getLocalDateString(new Date()), []);
  const [service, setService] = useState(services[0].id);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [consultationType, setConsultationType] = useState('visio');
  const [reminderDays, setReminderDays] = useState(2);
  const [confirmationLink, setConfirmationLink] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Prendre rendez-vous | CIXAM';
    document.documentElement.lang = 'fr';
  }, []);

  const submitRequest = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    if (!date || !time) {
      setError('Choisissez une date et un horaire avant de continuer.');
      setConfirmationLink('');
      return;
    }

    const selectedService = services.find((option) => option.id === service);
    const subject = `Demande de rendez-vous CIXAM — ${selectedService?.title || 'Contact'}`;
    const body = [
      `Bonjour CIXAM,`,
      ``,
      `Je souhaite être recontacté(e) pour : ${selectedService?.title || 'un échange'}.`,
      `Date souhaitée : ${date} à ${time}.`,
      `Type de rendez-vous : ${consultationType}.`,
      `Rappels : e-mail ${formData.get('reminder-email') ? 'activé' : 'désactivé'}, SMS ${formData.get('reminder-sms') ? 'activé' : 'désactivé'}, ${reminderDays} jour(s) avant.`,
      `Options : ${['send-documents', 'phone-reminder', 'calendar'].filter((key) => formData.get(key)).join(', ') || 'aucune'}.`,
      `Nom : ${formData.get('name') || ''}`,
      `E-mail : ${formData.get('email') || ''}`,
      `Téléphone : ${formData.get('phone') || 'Non renseigné'}`,
      `Message : ${formData.get('message') || 'Aucun'}`,
      ``,
      `Merci.`,
    ].join('\n');

    setError('');
    setConfirmationLink(`mailto:cixam@outlook.fr?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`);
  };

  return (
    <div className="cixam-contact-page">
      <header className="cixam-contact-header">
        <div className="cixam-contact-header__inner">
          <a className="cixam-contact-brand" href="/" aria-label="CIXAM, accueil">
            <img src="/assets/img/logo/cixam-logo-yellow-bulb.png" alt="CIXAM" />
          </a>
          <SiteNavigation />
          <a className="cixam-contact-header__cta" href="/parcours">Voir les parcours</a>
        </div>
      </header>

      <main className="cixam-contact-main">
        <section className="cixam-contact-intro">
          <span>NOUS SOMMES À VOTRE ÉCOUTE</span>
          <h1>Prenons le temps de parler de votre projet</h1>
          <p>Choisissez le sujet et le créneau qui vous conviennent. L’équipe CIXAM vous recontactera pour confirmer le rendez-vous.</p>
        </section>

        <form className="cixam-appointment" onSubmit={submitRequest}>
          <section className="cixam-appointment__choices" aria-label="Choix du rendez-vous">
            <div className="cixam-contact-section-heading">
              <span>01</span>
              <div><h2>Comment pouvons-nous vous aider ?</h2><p>Choisissez le sujet de votre échange.</p></div>
            </div>
            <div className="cixam-appointment-services">
              {services.map((option) => (
                <label className={`cixam-appointment-service${service === option.id ? ' is-selected' : ''}`} key={option.id}>
                  <input
                    type="radio"
                    name="service"
                    value={option.id}
                    checked={service === option.id}
                    onChange={() => setService(option.id)}
                  />
                  <span className="cixam-appointment-service__check" aria-hidden="true">✓</span>
                  <strong>{option.title}</strong>
                  <small>{option.detail}</small>
                </label>
              ))}
            </div>

            <div className="cixam-contact-section-heading cixam-contact-section-heading--date">
              <span>02</span>
              <div><h2>Quel moment vous convient ?</h2><p>Nous confirmerons le créneau par e-mail.</p></div>
            </div>
            <div className="cixam-appointment-slot-picker">
              <label className="cixam-contact-field">
                <span>Date souhaitée</span>
                <input type="date" name="date" min={today} value={date} onChange={(event) => setDate(event.target.value)} required />
              </label>
              <fieldset className="cixam-contact-times">
                <legend>Horaire souhaité</legend>
                <div>
                  {timeSlots.map((slot) => (
                    <button
                      className={time === slot ? 'is-selected' : ''}
                      key={slot}
                      type="button"
                      onClick={() => { setTime(slot); setError(''); }}
                      aria-pressed={time === slot}
                    >{slot}</button>
                  ))}
                </div>
              </fieldset>
            </div>
          </section>

          <section className="cixam-appointment__details">
            <div className="cixam-contact-section-heading">
              <span>03</span>
              <div><h2>Vos coordonnées</h2><p>Pour que nous puissions vous répondre.</p></div>
            </div>
            <label className="cixam-contact-field">
              <span>Nom et prénom</span>
              <input name="name" autoComplete="name" placeholder="Votre nom" required />
            </label>
            <label className="cixam-contact-field">
              <span>Adresse e-mail</span>
              <input name="email" type="email" autoComplete="email" placeholder="vous@exemple.fr" required />
            </label>
            <label className="cixam-contact-field">
              <span>Téléphone <small>(facultatif)</small></span>
              <input name="phone" type="tel" autoComplete="tel" placeholder="06 00 00 00 00" />
            </label>
            <label className="cixam-contact-field">
              <span>Votre message <small>(facultatif)</small></span>
              <textarea name="message" rows="4" placeholder="Quelques mots sur votre besoin…" />
            </label>

            <section className="cixam-appointment-preferences" aria-labelledby="cixam-appointment-preferences-title">
              <h3 id="cixam-appointment-preferences-title">Préférences de rendez-vous</h3>
              <div className="cixam-appointment-preferences__grid">
                <div className="cixam-appointment-preferences__group">
                  <fieldset>
                    <legend>Type de consultation</legend>
                    {[
                      ['presentiel', 'En présentiel'],
                      ['visio', 'Vidéoconférence'],
                      ['telephone', 'Appel téléphonique'],
                    ].map(([value, label]) => (
                      <label className="cixam-preference-choice" key={value}>
                        <input
                          type="radio"
                          name="consultation-type"
                          value={value}
                          checked={consultationType === value}
                          onChange={() => setConsultationType(value)}
                        />
                        <span>{label}</span>
                      </label>
                    ))}
                  </fieldset>

                  <fieldset className="cixam-reminder-options">
                    <legend>Rappels</legend>
                    <label><span>E-mail</span><input type="checkbox" name="reminder-email" defaultChecked /></label>
                    <label><span>SMS</span><input type="checkbox" name="reminder-sms" defaultChecked /></label>
                  </fieldset>
                </div>

                <div className="cixam-appointment-preferences__group">
                  <label className="cixam-reminder-range" htmlFor="cixam-reminder-days">
                    <span>Durée de rappel</span>
                    <input
                      id="cixam-reminder-days"
                      type="range"
                      name="reminder-days"
                      min="1"
                      max="7"
                      value={reminderDays}
                      onChange={(event) => setReminderDays(Number(event.target.value))}
                    />
                    <span className="cixam-reminder-range__bounds"><small>1 jour</small><small>7 jours</small></span>
                    <strong>{reminderDays} jour{reminderDays > 1 ? 's' : ''} avant</strong>
                  </label>

                  <fieldset className="cixam-extra-options">
                    <legend>Options supplémentaires</legend>
                    <label><input type="checkbox" name="send-documents" /><span>Envoyer des documents avant le rendez-vous</span></label>
                    <label><input type="checkbox" name="phone-reminder" /><span>Demander un rappel téléphonique</span></label>
                    <label><input type="checkbox" name="calendar" /><span>Ajouter à mon calendrier Google</span></label>
                  </fieldset>
                </div>
              </div>
            </section>

            <button className="cixam-contact-submit" type="submit">Préparer ma demande <span aria-hidden="true">→</span></button>
            {error && <p className="cixam-contact-feedback" role="alert">{error}</p>}
            {confirmationLink && (
              <p className="cixam-contact-feedback" role="status">
                Votre demande est prête. <a href={confirmationLink}>Ouvrir votre messagerie pour l’envoyer</a> ; le rendez-vous sera confirmé par CIXAM.
              </p>
            )}
            <p className="cixam-contact-privacy">Vos informations servent uniquement à répondre à cette demande. Aucun créneau n’est réservé avant confirmation par notre équipe.</p>
          </section>
        </form>

        <aside className="cixam-contact-help">
          <span>Une question avant de choisir ?</span>
          <a href="mailto:cixam@outlook.fr">Écrivez-nous à cixam@outlook.fr</a>
        </aside>
      </main>
      <SiteFooter />
    </div>
  );
}
