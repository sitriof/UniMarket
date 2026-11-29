import {handle} from '@/features/shopping/request';
import {profileReviewInput,submitProfileReview} from '@/features/profiles/service';
export async function POST(r:Request){return handle(r,async id=>submitProfileReview(id,profileReviewInput.parse(await r.json())));}
