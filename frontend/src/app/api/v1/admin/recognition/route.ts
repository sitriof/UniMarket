import {handle} from '@/features/shopping/request';
import {recognitionInput,saveRecognition} from '@/features/growth/recognition-service';
export function POST(request:Request){return handle(request,async id=>saveRecognition(id,recognitionInput.parse(await request.json())));}
