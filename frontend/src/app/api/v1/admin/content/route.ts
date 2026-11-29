import { handle } from '@/features/shopping/request';
import { saveContent, contentInput } from '@/features/admin/service';
export async function POST(request:Request){return handle(request,async actorId=>saveContent(actorId,contentInput.parse(await request.json())));}
