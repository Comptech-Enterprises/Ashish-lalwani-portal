import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { proxy } from './proxy';

function visit(path: string, cookie?: string) {
  const headers = cookie ? { cookie } : undefined;
  const response = proxy(new NextRequest(`http://localhost${path}`, { headers }));
  return response.headers.get('location')?.replace('http://localhost', '') ?? null;
}

describe('route guard', () => {
  it('sends signed-out visitors to the login page', () => {
    for (const path of ['/', '/dashboard', '/rewards', '/videos/chapter1.mp4']) {
      expect(visit(path)).toBe('/login');
    }
    expect(visit('/dashboard', 'session=')).toBe('/login');
    expect(visit('/login')).toBeNull();
  });

  it('lets signed-in visitors through, and away from the login page', () => {
    expect(visit('/dashboard', 'session=u1')).toBeNull();
    expect(visit('/login', 'session=u1')).toBe('/dashboard');
  });
});
