import { handle } from '@/features/shopping/request';
import { simulatePayout } from '@/features/finance/service';
export async function POST(request:Request){return handle(request,simulatePayout);}
