const LAT_TO_CYR_PLATE = {
  A: 'А',
  B: 'В',
  E: 'Е',
  K: 'К',
  M: 'М',
  H: 'Н',
  O: 'О',
  P: 'Р',
  C: 'С',
  T: 'Т',
  Y: 'У',
  X: 'Х',
};

export const normalizeCarNumber = (value) =>
  String(value || '')
    .toUpperCase()
    .replace(/[\s-]+/g, '')
    .replace(/[ABEKMHOPCTYX]/g, (ch) => LAT_TO_CYR_PLATE[ch] || ch);

export const validateCarNumber = new RegExp(
  /^[АВЕКМНОРСТУХ]{1}[0-9]{2}[0-9]{1}[АВЕКМНОРСТУХ]{2}[0-9]{2,3}$/
);

export const validateName = new RegExp(/^[А-Яа-яЁё\s]+$/);

export const validateLinkPattern = /^(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+\.[a-z]{2,6}(\/.*)?$/;
