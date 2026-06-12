import { NextResponse } from 'next/server';
import { executeQuery } from '../../lib/db';

export async function GET() {
  try {
    // Execute query asynchronously (works for both SQLite and PostgreSQL)
    const result = await executeQuery("SELECT 1 as active");
    const isActive = result && result.length > 0;
    
    if (isActive) {
      return NextResponse.json({
        status: 'healthy',
        database: 'connected',
        timestamp: new Date().toISOString(),
        nodeVersion: process.version
      });
    } else {
      throw new Error('Database returned invalid response');
    }
  } catch (error: any) {
    console.error('Health check failed:', error);
    return NextResponse.json({
      status: 'unhealthy',
      database: 'disconnected',
      error: error.message || 'Unknown database error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
