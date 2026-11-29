export function validateAuthor({ name, yearBorn }) {
  const errors = {};
  const currentYear = new Date().getFullYear();
  const year = Number(yearBorn);

  if (name.trim().length < 2 || name.trim().length > 100) {
    errors.name = 'Entre 2 et 100 caractères';
  }
  if (yearBorn === '' || !Number.isInteger(year) || year < 0 || year > currentYear) {
    errors.yearBorn = `Entier entre 0 et ${currentYear}`;
  }
  return errors;
}

export function validateCredentials({ username, password }) {
  const errors = {};
  if (username.trim().length < 3 || username.trim().length > 30) {
    errors.username = 'Entre 3 et 30 caractères';
  }
  if (password.length < 6) {
    errors.password = '6 caractères minimum';
  }
  return errors;
}
