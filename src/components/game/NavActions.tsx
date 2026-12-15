import { UserButton } from '@clerk/nextjs';
import { Suspense } from 'react';
import { AccessChip } from './AccessChip';

/** Right side of the top bar: the access chip (streams in) and the Clerk account button. */
export function NavActions() {
  return (
    <>
      <Suspense fallback={null}>
        <AccessChip />
      </Suspense>
      <UserButton />
    </>
  );
}
