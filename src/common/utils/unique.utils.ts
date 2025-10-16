import moment from 'moment';

const { floor, random } = Math;

// Generate a single random uppercase letter
export const generateUpperCaseLetter = (): string => {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  return letters[floor(random() * letters.length)];
};

// Generate a random 4-digit number (e.g., 4937)
export const randomFourDigitNumber = (): string => {
  return String(floor(1000 + random() * 9000)); // always 4 digits
};

const identifiers: string[] = [];

// Generate a unique identifier (e.g., 20251015212345ABCDEFGH)
export const generateIdentifier = (): string => {
  const timestamp = moment().utcOffset('+01:00').format('YYYYMMDDHHmmss');
  const randomLetters = Array.from({ length: 8 }, generateUpperCaseLetter).join(
    '',
  );

  const identifier = `${timestamp}${randomLetters}`;

  // Ensure uniqueness
  if (identifiers.includes(identifier)) {
    return generateIdentifier();
  }

  identifiers.push(identifier);
  return identifier;
};

export const generateAlphaNumericCode = (length = 8): string => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from(
    { length },
    () => chars[floor(random() * chars.length)],
  ).join('');
};
