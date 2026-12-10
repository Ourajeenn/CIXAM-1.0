export function createEmptyProfile() {
  return {
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    phone: '',
    occupation: '',
    biography: '',
    avatar: '',
  };
}

export function validateProfile(value) {
  const fields = createEmptyProfile();
  if (!value || typeof value !== 'object') {
    throw new Error('Les informations du profil sont invalides.');
  }

  for (const key of Object.keys(fields)) {
    if (typeof value[key] !== 'string' || value[key].length > (key === 'biography' ? 3000 : key === 'avatar' ? 2_800_000 : 200)) {
      throw new Error('Les informations du profil sont invalides.');
    }
  }
  if (
    value.avatar
    && !/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+=*$/i.test(value.avatar)
  ) {
    throw new Error('Le format de la photo de profil est invalide.');
  }
  return Object.fromEntries(Object.keys(fields).map((key) => [key, value[key]]));
}
