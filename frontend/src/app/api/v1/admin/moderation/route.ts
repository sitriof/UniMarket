import { handle } from '@/features/shopping/request';
import { moderate, moderationInput } from '@/features/admin/service';
export async function POST(request:Request){return handle(request,async actorId=>moderate(actorId,moderationInput.parse(await request.json())));}
