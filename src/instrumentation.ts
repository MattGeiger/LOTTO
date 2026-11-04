// SPDX-License-Identifier: AGPL-3.0-or-later

/** Report the executing runtime once when a Node.js server instance starts. */
export function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    console.info("[LOTTO runtime] " + JSON.stringify({ node: process.version }));
  }
}
