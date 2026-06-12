import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getUserByUsername, mergeProgress } from '../../../lib/db';
import { verifyPassword, setSessionCookie } from '../../../lib/auth';

const LoginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
  anonymousUuid: z.string().uuid().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ 
        error: parsed.error.issues[0].message 
      }, { status: 400 });
    }

    const { username, password, anonymousUuid } = parsed.data;

    // Find user
    const user = await getUserByUsername(username);
    if (!user) {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 400 });
    }

    // Verify password
    const passwordMatch = verifyPassword(password, user.password_hash);
    if (!passwordMatch) {
      return NextResponse.json({ error: 'Invalid username or password' }, { status: 400 });
    }

    // Merge existing anonymous progress if present
    if (anonymousUuid && anonymousUuid !== user.user_uuid) {
      try {
        await mergeProgress(anonymousUuid, user.user_uuid);
      } catch (mergeErr) {
        console.error('Failed to merge progress during login:', mergeErr);
      }
    }

    // Set cookie
    await setSessionCookie({ username: user.username, userUuid: user.user_uuid });

    return NextResponse.json({
      success: true,
      user: { username: user.username, userUuid: user.user_uuid }
    });
  } catch (error: any) {
    console.error('Login API Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
