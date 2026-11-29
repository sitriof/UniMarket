import {handle} from '@/features/shopping/request';
import {profileInput,saveProfile} from '@/features/profiles/service';
export async function PATCH(r:Request){return handle(r,async id=>saveProfile(id,profileInput.parse(await r.json())));}
