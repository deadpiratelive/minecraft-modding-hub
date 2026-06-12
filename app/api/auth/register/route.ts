import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { getUserByUsername, createUser, mergeProgress } from '../../../lib/db';
import { hashPassword, setSessionCookie } from '../../../lib/auth';

const RegisterSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters').max(20, 'Username must be at most 20 characters').regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain alphanumeric characters and underscores'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  anonymousUuid: z.string().uuid().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ 
        error: parsed.error.issues[0].message 
      }, { status: 400 });
    }

    const { username, password, anonymousUuid } = parsed.data;

    // Check if user already exists
    const existingUser = await getUserByUsername(username);
    if (existingUser) {
      return NextResponse.json({ error: 'Username is already taken' }, { status: 400 });
    }

    // Hash password and generate userUuid
    const passwordHash = hashPassword(password);
    const userUuid = randomUUID();

    // Create user in database
    await createUser(username, passwordHash, userUuid);

    // Merge existing anonymous progress if present
    if (anonymousUuid && anonymousUuid !== userUuid) {
      try {
        await mergeProgress(anonymousUuid, userUuid);
      } catch (mergeErr) {
        console.error('Failed to merge progress:', mergeErr);
      }
    }

    // Set cookie
    await setSessionCookie({ username, userUuid });

    return NextResponse.json({
      success: true,
      user: { username, userUuid }
    });
  } catch (error: any) {
    console.error('Register API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
