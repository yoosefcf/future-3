export function initialsOf(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'FM';
  return parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

export function firstNameOf(name) {
  return String(name || '').trim().split(/\s+/)[0] || '';
}

export function homePathFor(user) {
  return user && user.role === 'admin' ? '/dashboard' : '/account';
}
