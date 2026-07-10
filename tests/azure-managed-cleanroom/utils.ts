import { type AgentMetadata } from "../utils/agent-runner";
import { matchesCommand } from "../utils/evaluate";

/**
 * Command patterns that indicate the agent is operating the managed
 * cleanroom tooling (managedcleanroom command groups).
 */
const CLEANROOM_COMMAND_PATTERNS = [
  /managedcleanroom\s+collaborationarm\b/,
  /managedcleanroom\s+datasets\b/,
  /managedcleanroom\s+queries\b/,
  /managedcleanroom\s+runs\b/,
  /managedcleanroom\s+invitations\b/,
];

/**
 * Check if any shell tool call contains a managedcleanroom command.
 *
 * Useful as a `shouldEarlyTerminate` callback to stop agent sessions
 * once the cleanroom tooling has been invoked.
 */
export function hasCleanroomCommand(metadata: AgentMetadata): boolean {
  return CLEANROOM_COMMAND_PATTERNS.some(p => matchesCommand(metadata, p));
}
