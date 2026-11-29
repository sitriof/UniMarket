import { handle, idSchema } from '@/features/shopping/request';
import { retireProduct } from '@/features/marketplace/services/retirement.service';
export function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(request, async sellerId => retireProduct(sellerId, idSchema.parse((await params).id)));
}
