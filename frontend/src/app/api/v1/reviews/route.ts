import { handle } from '@/features/shopping/request';
import { reviewInput,submitReview } from '@/features/reviews/service';
export async function POST(request:Request){return handle(request,async userId=>submitReview(userId,reviewInput.parse(await request.json())));}
