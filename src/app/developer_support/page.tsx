import { redirect } from 'next/navigation';

/**
 * @fileOverview Redirect node for the common underscore typo in the support path.
 */
export default function DeveloperSupportRedirect() {
  redirect('/developer-support');
}
