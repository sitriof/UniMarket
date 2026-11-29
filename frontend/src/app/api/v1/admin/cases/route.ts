import { handle } from '@/features/shopping/request';
import { updateCase,updateCaseInput } from '@/features/community/service';
export function PATCH(request:Request){return handle(request,async userId=>updateCase(userId,updateCaseInput.parse(await request.json())));}
