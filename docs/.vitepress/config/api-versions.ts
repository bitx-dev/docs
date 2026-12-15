/**
 * API versions of the documentation
 *
 * API v2 is the documentation of the site. The API v1 pages stay available
 * behind the version toggle in the navigation bar.
 */

// The folders under docs/ that document API v1.
export const V1_SECTIONS = ['get-started', 'api-reference', 'sdks', 'integration', 'security', 'testing']

// Where the version toggle leads.
export const V1_HOME = '/get-started/'
export const V2_HOME = '/v2/'

/**
 * Whether a page belongs to the API v1 documentation.
 * @param relativePath - Path of the page below docs/, such as "api-reference/payments.md"
 */
export function isV1Path(relativePath: string): boolean {
  return V1_SECTIONS.some((section) => relativePath.startsWith(`${section}/`))
}
