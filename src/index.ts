/**
 * The package's public contract: what a project can do with the setup, and nothing of how it
 * works inside. The setup is used through its command line (`COMMAND_LINE`); the preset it writes
 * and the paths it reads and writes are what a project holds.
 */
export * from "#/renovate/contracts/command-line";
export * from "#/renovate/contracts/preset";
export * from "#/renovate/contracts/project-layout";
export * from "#/renovate/contracts/get-contract-json-schemas";
