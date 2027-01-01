/**
 * Whether a hub fits this Lint, asked before any command reads or writes (GitHub issue #22).
 *
 * Lint decides by API revision, never by release number (Armature's ADR-0059; its
 * `docs/client-changes.md`, 2026-12-23: two releases can serve one revision). A hub serves a
 * contiguous run of revisions, and it answers a client on either side of that run differently:
 *
 * - **Too new**, its oldest revision past the one Lint asks for, as after a breaking release
 *   (ADR-0084): every request, `GET /discover` included, is 400 `unsupported_version`, with
 *   `supported`. Lint already stopped there; it now says to update Lint.
 * - **Too old**, its newest revision before the one Lint asks for: a read goes through under the
 *   hub's own revision and only a write is refused (ADR-0059). Lint would lint quietly against a hub
 *   that may lack what it reads, so the hub's `versions` are checked first, and Lint says to
 *   update the hub. A hub with no discovery route at all (404) is older still.
 *
 * What a person reads is the range of releases (`ARMATURE_RANGE`); the check itself never compares
 * release numbers. `release`, when the hub gives it, only names in the message what was reached.
 */
import { HubError, type ArmatureClient, type Discovery } from '@armatureproject/client';

/**
 * The releases this Lint works with, for people: the first Armature release that serves the
 * revision Lint asks for, and the breaking release that ends it. Until 1.0.0 the second number is
 * the compatibility number, shared by Armature and Armature Desktop (Armature's ADR-0094 decision 3),
 * so the same range names both. `before` moves when Lint follows a breaking release (GitHub issue #24).
 */
export const ARMATURE_RANGE = { oldest: '0.3.0', before: '0.4.0' } as const;

export const RANGE_TEXT = `Armature ${ARMATURE_RANGE.oldest} or later, before ${ARMATURE_RANGE.before}, and Armature Desktop of the same numbers`;

export type Fit = 'fits' | 'hub-too-old' | 'hub-too-new';

/** Where `revision` falls against the revisions a hub serves (ISO dates, so compared as strings). */
export function fitOf(versions: readonly string[], revision: string): Fit {
  if (versions.includes(revision)) return 'fits';
  const newest = [...versions].sort().at(-1);
  return newest === undefined || newest < revision ? 'hub-too-old' : 'hub-too-new';
}

export class CompatibilityError extends Error {}

/** The hub's discovery, once it is known to serve `revision`; a `CompatibilityError` saying which side to update otherwise. */
export async function checkHub(client: ArmatureClient, hubUrl: string, revision: string): Promise<Discovery> {
  let discovery: Discovery;
  try {
    discovery = (await client.discover()).data;
  } catch (err) {
    if (err instanceof HubError && err.status === 400 && err.code === 'unsupported_version') {
      throw new CompatibilityError(tooNew(hubUrl, revision, err.details.supported));
    }
    if (err instanceof HubError && err.status === 404) {
      throw new CompatibilityError(
        `${hubUrl} answers no discovery route (GET /api/v1/discover): it is older than every hub this Lint works with, or not an Armature hub. ` +
          `This Lint works with ${RANGE_TEXT}; update the hub.`
      );
    }
    throw err;
  }
  const fit = fitOf(discovery.versions, revision);
  if (fit === 'hub-too-new') throw new CompatibilityError(tooNew(hubUrl, revision, discovery.versions, discovery));
  if (fit === 'hub-too-old') {
    const newest = [...discovery.versions].sort().at(-1);
    const who = discovery.role === 'workspace' ? 'update Armature Desktop' : "update the instance (its administrator's step)";
    throw new CompatibilityError(
      `${hubUrl}${named(discovery)} serves Armature's API only up to revision ${newest ?? '(none listed)'}; this Lint asks for revision ${revision}. ` +
        `It works with ${RANGE_TEXT}: ${who}.`
    );
  }
  return discovery;
}

/**
 * The message for 400 `unsupported_version`, a breaking release passed. Also given for a refusal met after the
 * check, by a command whose hub was updated while it ran (`describe` in `cli.ts`).
 */
export function tooNew(hubUrl: string, revision: string, supported: unknown, discovery?: Discovery): string {
  const oldest = Array.isArray(supported) ? supported.filter((v): v is string => typeof v === 'string').sort()[0] : undefined;
  return (
    `${hubUrl}${discovery ? named(discovery) : ''} no longer serves the API revision this Lint asks for (${revision}${oldest ? `; the oldest it serves is ${oldest}` : ''}): ` +
    `it is past a breaking release. This Lint works with ${RANGE_TEXT}; update Lint to a version that works with the hub.`
  );
}

const named = (discovery: Discovery): string => (discovery.release ? ` (${discovery.release.product} ${discovery.release.version})` : '');
