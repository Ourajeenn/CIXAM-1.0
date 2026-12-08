import { useEffect, useState } from 'react';
import { createEmptyProfile, useProfile } from '../lib/profile.js';

const avatarFallback = '/assets/img/dashboard/profile/dashboard-profile-2.jpg';
const maximumAvatarSize = 2 * 1024 * 1024;

const profileFields = [
  { key: 'firstName', label: 'Prénom', type: 'text', autoComplete: 'given-name' },
  { key: 'lastName', label: 'Nom', type: 'text', autoComplete: 'family-name' },
  { key: 'username', label: 'Nom d’utilisateur', type: 'text', autoComplete: 'nickname' },
  { key: 'email', label: 'Adresse e-mail', type: 'email', autoComplete: 'email' },
  { key: 'phone', label: 'Téléphone', type: 'tel', autoComplete: 'tel' },
  { key: 'occupation', label: 'Profession', type: 'text', autoComplete: 'organization-title' },
];

export default function ProfilePage() {
  const { profile, error, save } = useProfile();
  const [draft, setDraft] = useState(createEmptyProfile);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (profile) setDraft(profile);
  }, [profile]);

  const updateField = (event) => {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
  };

  const selectAvatar = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setMessage('Choisissez une image au format JPG, PNG ou WebP.');
      event.target.value = '';
      return;
    }
    if (file.size > maximumAvatarSize) {
      setMessage('La photo doit peser moins de 2 Mo.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        setMessage('La photo n’a pas pu être lue.');
        return;
      }
      setDraft((current) => ({ ...current, avatar: reader.result }));
      setMessage('Photo prête à être enregistrée.');
    };
    reader.onerror = () => setMessage('La photo n’a pas pu être lue.');
    reader.readAsDataURL(file);
  };

  const submit = (event) => {
    event.preventDefault();
    setMessage('');
    if (save(draft)) {
      setMessage('Votre profil a été enregistré sur cet appareil.');
    }
  };

  return (
    <div className="tp-profile-wrapper cixam-profile-editor">
      <div className="tp-dashboard-section">
        <p className="cixam-profile-eyebrow">Espace personnel</p>
        <h1 className="tp-dashboard-title">Mon profil</h1>
        <p className="cixam-profile-description">Modifiez vos informations et votre photo de profil.</p>
      </div>
      {(error || message) && (
        <p className={error ? 'cixam-profile-message cixam-profile-message--error' : 'cixam-profile-message'} role={error ? 'alert' : 'status'}>
          {error || message}
        </p>
      )}
      <div className="tp-profile-box">
        <form className="tp-profile-wrap" onSubmit={submit}>
          <div className="cixam-profile-avatar">
            <img src={draft.avatar || avatarFallback} alt="Photo de profil" />
            <div>
              <label className="cixam-profile-upload">
                <span>Modifier la photo</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  aria-label="Choisir une nouvelle photo de profil"
                  onChange={selectAvatar}
                />
              </label>
              <p>JPG, PNG ou WebP — 2 Mo maximum.</p>
            </div>
          </div>
          <ul className="cixam-profile-fields">
            {profileFields.map(({ key, label, type, autoComplete }) => (
              <li key={key}>
                <div className="tp-profile-info d-flex">
                  <div className="tp-profile-info-tag">
                    <label htmlFor={`cixam-profile-${key}`}>{label}</label>
                  </div>
                  <div className="tp-profile-info-details">
                    <input
                      id={`cixam-profile-${key}`}
                      className="cixam-profile-field"
                      name={key}
                      type={type}
                      autoComplete={autoComplete}
                      value={draft[key]}
                      onChange={updateField}
                    />
                  </div>
                </div>
              </li>
            ))}
            <li>
              <div className="tp-profile-info d-flex cixam-profile-biography">
                <div className="tp-profile-info-tag">
                  <label htmlFor="cixam-profile-biography">À propos de moi</label>
                </div>
                <div className="tp-profile-info-details">
                  <textarea
                    id="cixam-profile-biography"
                    className="cixam-profile-field"
                    name="biography"
                    rows="4"
                    value={draft.biography}
                    onChange={updateField}
                  />
                </div>
              </div>
            </li>
          </ul>
          <div className="cixam-profile-save">
            <button type="submit" className="tp-btn">Enregistrer mon profil</button>
          </div>
        </form>
      </div>
      <p className="cixam-profile-local-notice">
        {error
          ? 'Les informations du profil n’ont pas pu être chargées ou enregistrées.'
          : 'Ces informations sont enregistrées localement dans ce navigateur. Aucun compte distant n’est connecté.'}
      </p>
    </div>
  );
}