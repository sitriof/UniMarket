import { Suspense } from 'react';

import Link from 'next/link';

import { UserRound, CircleUserRound } from 'lucide-react';

import { getCurrentUser } from '../services/session.service';

function GuestLink() {
  return (
    <Link
      href="/iniciar-sesion"
      className="flex flex-col items-center gap-1 text-sm text-white transition hover:text-primary"
    >
      <UserRound className="size-5" aria-hidden="true" />

      <span className="text-xs">Ingresar</span>
    </Link>
  );
}

async function AccountLinkContent() {
  const user = await getCurrentUser();

  if (!user) {
    return <GuestLink />;
  }

  return (
    <Link
      href="/mi-cuenta"
      title={`Mi cuenta - ${user.name}`}
      className="flex flex-col items-center gap-1 text-primary transition hover:text-primary-hover"
    >
      <CircleUserRound className="size-5" aria-hidden="true" />

      <span className="text-xs">Mi cuenta</span>
    </Link>
  );
}

export function AccountLink() {
  return (
    <Suspense fallback={<GuestLink />}>
      <AccountLinkContent />
    </Suspense>
  );
}
