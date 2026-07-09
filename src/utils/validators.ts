export function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export function validatePhone(phone: string): boolean {
  // Checks for at least 7 digits, supports +, space, dashes
  const re = /^\+?[0-9\s\-]{7,15}$/;
  return re.test(phone);
}

export function validatePassword(password: string): boolean {
  return password.length >= 6;
}
