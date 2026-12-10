/** What `renovate-config setup` refuses. */
import { PRESET } from "#/renovate/contracts/preset";

export class ExistingRenovateConfigurationError {
  readonly _tag = "ExistingRenovateConfigurationError";
  readonly message: string;

  constructor(path: string) {
    this.message = `${path} holds a Renovate configuration that does not extend the preset: assess it against the preset, add github>${PRESET.repository}#v<release> to its extends by hand, then run the setup again`;
  }
}
