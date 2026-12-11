/**
 * The contract in a form any language reads: the command line's words, the preset a project
 * extends, and where the setup reads and writes in a project, each as plain data. The contract
 * reference, docs/contract-reference.md, is generated from this record alone.
 */
import { COMMAND_LINE } from "#/renovate/contracts/command-line";
import { PRESET } from "#/renovate/contracts/preset";
import { PROJECT_LAYOUT } from "#/renovate/contracts/project-layout";

export const getContractJsonSchemas = () => ({
  commandLine: COMMAND_LINE,
  preset: PRESET,
  projectLayout: PROJECT_LAYOUT,
});
