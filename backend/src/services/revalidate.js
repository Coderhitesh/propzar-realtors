const env = require('../config/env');
const logger = require('../utils/logger');

/**
 * Ask the Next.js app to purge cached data for the given tags (on-demand ISR).
 * Fire-and-forget: content still refreshes via time-based revalidation if this fails.
 */
function revalidate(tags = []) {
  if (!env.revalidateSecret || !tags.length) return;
  fetch(`${env.frontendUrl}/api/revalidate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-revalidate-secret': env.revalidateSecret },
    body: JSON.stringify({ tags }),
    signal: AbortSignal.timeout(5000),
  }).catch((err) => logger.debug({ err: err.message, tags }, 'Revalidate request failed'));
}

module.exports = revalidate;
