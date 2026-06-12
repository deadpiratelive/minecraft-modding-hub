import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { 
  getUserData, 
  saveProgress, 
  saveQuizSubmission, 
  unlockAchievement 
} from '../../lib/db';

const LogProgressSchema = z.object({
  action: z.literal('log_progress'),
  userUuid: z.string().uuid(),
  stepId: z.string().min(1)
});

const SubmitQuizSchema = z.object({
  action: z.literal('submit_quiz'),
  userUuid: z.string().uuid(),
  score: z.number().int().nonnegative(),
  totalQuestions: z.number().int().positive()
});

const UnlockAchievementSchema = z.object({
  action: z.literal('unlock_achievement'),
  userUuid: z.string().uuid(),
  achievementId: z.string().min(1),
  title: z.string().min(1),
  description: z.string().min(1)
});

const ApiPayloadSchema = z.discriminatedUnion('action', [
  LogProgressSchema,
  SubmitQuizSchema,
  UnlockAchievementSchema
]);

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userUuid = searchParams.get('userUuid');

    if (!userUuid) {
      return NextResponse.json({ error: 'Missing userUuid parameter' }, { status: 400 });
    }

    const uuidValidation = z.string().uuid().safeParse(userUuid);
    if (!uuidValidation.success) {
      return NextResponse.json({ error: 'Invalid userUuid format' }, { status: 400 });
    }

    const data = await getUserData(userUuid);
    return NextResponse.json(data);
  } catch (error: any) {
    console.error('Failed to get user data:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate request payload
    const parsed = ApiPayloadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ 
        error: 'Invalid payload format', 
        details: parsed.error.format() 
      }, { status: 400 });
    }

    const payload = parsed.data;

    if (payload.action === 'log_progress') {
      await saveProgress(payload.userUuid, payload.stepId);
      
      // Auto-unlock an achievement for starting or finishing sections
      if (payload.stepId === 'welcome') {
        await unlockAchievement(
          payload.userUuid, 
          'first_steps', 
          'First Steps', 
          'Landed on the modding hub and started the journey.'
        );
      } else if (payload.stepId === 'architecture') {
        await unlockAchievement(
          payload.userUuid,
          'architect_read',
          'Code Archaeologist',
          'Explored obfuscation mappings and bytecode injection structures.'
        );
      } else if (payload.stepId === 'loaders') {
        await unlockAchievement(
          payload.userUuid,
          'loaders_read',
          'Engine Mechanic',
          'Analyzed Forge, NeoForge, and Fabric core loader differences.'
        );
      } else if (payload.stepId === 'workflow') {
        await unlockAchievement(
          payload.userUuid,
          'workflow_read',
          'Ready to Compile',
          'Read through the block registration workflow and Gradle settings.'
        );
      }

      return NextResponse.json({ success: true, message: 'Progress recorded' });
    } 
    
    else if (payload.action === 'submit_quiz') {
      await saveQuizSubmission(payload.userUuid, payload.score, payload.totalQuestions);
      
      const percent = (payload.score / payload.totalQuestions) * 100;
      const unlocked: Array<{ id: string; title: string }> = [];

      // Check and award achievements based on score
      if (percent >= 50) {
        const fresh = await unlockAchievement(
          payload.userUuid,
          'quiz_pass',
          'Certified Modder',
          'Passed the modding fundamentals checkpoint with 50% or more.'
        );
        if (fresh) unlocked.push({ id: 'quiz_pass', title: 'Certified Modder' });
      }

      if (percent === 100) {
        const fresh = await unlockAchievement(
          payload.userUuid,
          'quiz_perfect',
          'Obfuscation Slayer',
          'Answered every single question on the modding quiz correctly.'
        );
        if (fresh) unlocked.push({ id: 'quiz_perfect', title: 'Obfuscation Slayer' });
      }

      return NextResponse.json({ 
        success: true, 
        score: payload.score, 
        total: payload.totalQuestions,
        percentage: percent,
        unlockedAchievements: unlocked
      });
    } 
    
    else if (payload.action === 'unlock_achievement') {
      const fresh = await unlockAchievement(
        payload.userUuid,
        payload.achievementId,
        payload.title,
        payload.description
      );
      return NextResponse.json({ 
        success: true, 
        newlyUnlocked: fresh,
        message: fresh ? 'Achievement unlocked' : 'Achievement already unlocked'
      });
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 });
  } catch (error: any) {
    console.error('Failed to update progress:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
