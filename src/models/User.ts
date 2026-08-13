export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

export function createUser(data: Partial<User> = {}): User {
  return {
    id: data.id || '',
    email: data.email || '',
    name: data.name || '',
    role: data.role || 'user',
  };
}

export function isValidUser(user: User | null): user is User {
  return !!user && typeof user.id === 'string' && user.id.length > 0;
}
