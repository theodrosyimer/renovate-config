# Changelog

## [2.3.1](https://github.com/theodrosyimer/renovate-config/compare/v2.3.0...v2.3.1) (2026-12-29)

### 🐛 Bug Fixes

* **preset:** leave stryker out of the weekly group ([8b67c8b](https://github.com/theodrosyimer/renovate-config/commit/8b67c8b54fd6352f249cd1e4e38bfba654bd8462))
* **preset:** move stryker's patch with stryker ([03b5067](https://github.com/theodrosyimer/renovate-config/commit/03b50674b3c97b2fa4a12b87632c0e2fcaf3345e))

### 📚 Documentation

* **agents:** glossary uses the preset ([4cb495e](https://github.com/theodrosyimer/renovate-config/commit/4cb495e57ec7cd07b02d3085a9cdaa14e26c1bde))
* **prd:** give each slice its category ([323711f](https://github.com/theodrosyimer/renovate-config/commit/323711f752e1c4828764fa52d5db62dc42876c4a))

### ♻️ Code Refactoring

* keep a zod object loose only when used ([ef06901](https://github.com/theodrosyimer/renovate-config/commit/ef069017a183016dda981774ec76cab22c887abd))

## [2.3.0](https://github.com/theodrosyimer/renovate-config/compare/v2.2.0...v2.3.0) (2026-12-23)

### ✨ Features

* **preset:** merge runtime updates by themselves ([4b88632](https://github.com/theodrosyimer/renovate-config/commit/4b88632b481ebcd7016fdcc3c3b2aefc9939f4c6))

## [2.2.0](https://github.com/theodrosyimer/renovate-config/compare/v2.1.4...v2.2.0) (2026-12-23)

### ✨ Features

* **preset:** group the weekly updates ([1b0ee5f](https://github.com/theodrosyimer/renovate-config/commit/1b0ee5ff478c6626c857689af7b42baa47a78e13))

## [2.1.4](https://github.com/theodrosyimer/renovate-config/compare/v2.1.3...v2.1.4) (2026-12-23)

### 🐛 Bug Fixes

* **preset:** hold back no update due at once ([58490d4](https://github.com/theodrosyimer/renovate-config/commit/58490d46f643e2704acb7cc3b2c9172fd2530f18))
* **preset:** take every package of mine at once ([e0ab503](https://github.com/theodrosyimer/renovate-config/commit/e0ab503bb98a35c02ebddd764d93d63180166ed7))

### 📚 Documentation

* **agents:** the override workflow exists ([87354fa](https://github.com/theodrosyimer/renovate-config/commit/87354fa5c5d675afb1b5359f63f9f302c6c206c8))

## [2.1.3](https://github.com/theodrosyimer/renovate-config/compare/v2.1.2...v2.1.3) (2026-12-23)

### 🐛 Bug Fixes

* declare the mit licence ([4a77736](https://github.com/theodrosyimer/renovate-config/commit/4a77736478a45b5175231e4e24747e0fb8faf8ec))
* **deps:** update @thyi/command-line to 0.2.0 ([ac2d984](https://github.com/theodrosyimer/renovate-config/commit/ac2d9848a8d52f6b7e33efbf8d2bbfa8455b4674))
* **preset:** leave the range of an override alone ([6c8b9a1](https://github.com/theodrosyimer/renovate-config/commit/6c8b9a1fbcbc8a1e2655c8fd4d15ce729ca345d1))

### ⚡ Performance Improvements

* read the command line without contract ([ee6fa1c](https://github.com/theodrosyimer/renovate-config/commit/ee6fa1c96a177d3ef18fbb3129ca4b5dbfcd3a1b))

## [2.1.2](https://github.com/theodrosyimer/renovate-config/compare/v2.1.1...v2.1.2) (2026-12-22)

### 🐛 Bug Fixes

* **preset:** never pin the version an action takes ([afb0922](https://github.com/theodrosyimer/renovate-config/commit/afb092287bbe5ed759ff0318aa8ac391ca7eff3a))

## [2.1.1](https://github.com/theodrosyimer/renovate-config/compare/v2.1.0...v2.1.1) (2026-12-22)

### 🐛 Bug Fixes

* **preset:** action majors never hold a minor ([f9c8e06](https://github.com/theodrosyimer/renovate-config/commit/f9c8e06a3662cb3e38c73842e713eb4187ce0bee))

### 📚 Documentation

* **preset:** record the action majors' own branch ([a0c115a](https://github.com/theodrosyimer/renovate-config/commit/a0c115a257fd31a55a06d2c09e7f41bc419c38ca))

## [2.1.0](https://github.com/theodrosyimer/renovate-config/compare/v2.0.1...v2.1.0) (2026-12-22)

### ✨ Features

* **preset:** its own majors merge themselves ([4f71b8d](https://github.com/theodrosyimer/renovate-config/commit/4f71b8dce85ad30e147f3eecda3b9441508f0d7c))
* **setup:** raise a project to the latest preset ([8a9b7f7](https://github.com/theodrosyimer/renovate-config/commit/8a9b7f760bdf87a16630b730174031076281d8a3))

## [2.0.1](https://github.com/theodrosyimer/renovate-config/compare/v2.0.0...v2.0.1) (2026-12-22)

### 🐛 Bug Fixes

* **preset:** never pin requires-python ([e3edb7e](https://github.com/theodrosyimer/renovate-config/commit/e3edb7e1b71ed1862db9b3553fa4412ae0111465))

## [2.0.0](https://github.com/theodrosyimer/renovate-config/compare/v1.15.0...v2.0.0) (2026-12-22)

### ⚠ BREAKING CHANGES

* run renovate-config project setup in place of setup,
  and read its answer as JSON. The preset itself is unchanged.

### ✨ Features

* answer in json, as contract 2 does ([9adb369](https://github.com/theodrosyimer/renovate-config/commit/9adb369e8ea60e5fbd2f949acb2cc544340a2ef8))

## [1.15.0](https://github.com/theodrosyimer/renovate-config/compare/v1.14.2...v1.15.0) (2026-12-22)

### ✨ Features

* **preset:** actions and pnpm merge themselves ([e658392](https://github.com/theodrosyimer/renovate-config/commit/e658392f552321f9bf8bb2d538096364537342c6))
* **preset:** pinning a dependency merges itself ([44c4780](https://github.com/theodrosyimer/renovate-config/commit/44c47809766a590fc99c23a09039ffbf9802899d))

## [1.14.2](https://github.com/theodrosyimer/renovate-config/compare/v1.14.1...v1.14.2) (2026-12-22)

### 🐛 Bug Fixes

* **preset:** node majors of types never hold node ([d085da7](https://github.com/theodrosyimer/renovate-config/commit/d085da7f4a29a0c27b131d8e61fbe3362e174885))

## [1.14.1](https://github.com/theodrosyimer/renovate-config/compare/v1.14.0...v1.14.1) (2026-12-22)

### 🐛 Bug Fixes

* publish a manifest naming shipped files ([e96c90b](https://github.com/theodrosyimer/renovate-config/commit/e96c90b01ab3ef72abc040952347d5bf53722114))

## [1.14.0](https://github.com/theodrosyimer/renovate-config/compare/v1.13.0...v1.14.0) (2026-12-21)

### ✨ Features

* an exact engines.node merges with .nvmrc ([8330cee](https://github.com/theodrosyimer/renovate-config/commit/8330ceecc83f273342e3e883fec70530186b7161))

### 📚 Documentation

* name the node version renovate keeps current ([bc51f5c](https://github.com/theodrosyimer/renovate-config/commit/bc51f5c2939c00e95e93e8528014eae9cb5ed748)), references [#11](https://github.com/theodrosyimer/renovate-config/issues/11)
* write as the author, never as "the owner" ([f8cb4df](https://github.com/theodrosyimer/renovate-config/commit/f8cb4df4449428f8ec82e72d9edd5aaaa889a5cf))

## [1.13.0](https://github.com/theodrosyimer/renovate-config/compare/v1.12.0...v1.13.0) (2026-12-21)

### ✨ Features

* hold the typescript library below 6.1 ([af701fb](https://github.com/theodrosyimer/renovate-config/commit/af701fb8c827c870f385091dcda4f498d582cc09))

### 📚 Documentation

* validate with prd spec validate ([e9337de](https://github.com/theodrosyimer/renovate-config/commit/e9337def4502b390cd3aa728509090c80b3d96d4))

## [1.12.0](https://github.com/theodrosyimer/renovate-config/compare/v1.11.0...v1.12.0) (2026-12-18)

### ✨ Features

* pnpm drops exclusions of fixed versions ([bbfdd00](https://github.com/theodrosyimer/renovate-config/commit/bbfdd00433b7a654730c043448d2a7191f9c4a32))
* security fixes skip the release age ([81212ce](https://github.com/theodrosyimer/renovate-config/commit/81212cea4001a4833353c24878689d5474f47b18))

### 📚 Documentation

* list what a set-up project gets ([2cee5e5](https://github.com/theodrosyimer/renovate-config/commit/2cee5e59aefc8035a5c10893c60ec29e27d45bc8))
* validate through the prd skill's entry point ([d6dbf96](https://github.com/theodrosyimer/renovate-config/commit/d6dbf96b940f30fb9ead9ad76731ce24d2b91ecf))

## [1.11.0](https://github.com/theodrosyimer/renovate-config/compare/v1.10.0...v1.11.0) (2026-12-17)

### ✨ Features

* vitest majors arrive and merge by themselves ([ce80bfb](https://github.com/theodrosyimer/renovate-config/commit/ce80bfb32853cf85b0bf3fa0a00afce8b66d441d))

## [1.10.0](https://github.com/theodrosyimer/renovate-config/compare/v1.9.1...v1.10.0) (2026-12-17)

### ✨ Features

* lock files rebuilt daily, wider windows ([349163b](https://github.com/theodrosyimer/renovate-config/commit/349163b21f946bb85d790e4dca0e295608b27bd9))

### 📚 Documentation

* 93 onboarding pull requests, not 38 ([9face62](https://github.com/theodrosyimer/renovate-config/commit/9face623137414aa158d358512b885614fe14007))

## [1.9.1](https://github.com/theodrosyimer/renovate-config/compare/v1.9.0...v1.9.1) (2026-12-12)

### 🐛 Bug Fixes

* single-quote the workspace's excluded names ([0fd920b](https://github.com/theodrosyimer/renovate-config/commit/0fd920b546684ab70c3ab79dc9172f80d67fdd7e))

### 📚 Documentation

* alchemy-setup is now deploy-platform ([7fbe29a](https://github.com/theodrosyimer/renovate-config/commit/7fbe29a6f90d2f367362ebbb919dae58f515dee6))
* deploy-platform everywhere, records included ([ef8fc5f](https://github.com/theodrosyimer/renovate-config/commit/ef8fc5fb8dc863606a4b62e4f10faaa0ac42f774))

## [1.9.0](https://github.com/theodrosyimer/renovate-config/compare/v1.8.0...v1.9.0) (2026-12-11)

### ✨ Features

* raise the release age only when the lockfile allows it ([a70c03c](https://github.com/theodrosyimer/renovate-config/commit/a70c03c178ad29f8b21932fb5517864c8e879eca))

### 📚 Documentation

* the v* tags are protected by a ruleset ([ab98d33](https://github.com/theodrosyimer/renovate-config/commit/ab98d33d6c903d276bcb8532e2ca1c347286958e))

## [1.8.0](https://github.com/theodrosyimer/renovate-config/compare/v1.7.0...v1.8.0) (2026-12-11)

### ✨ Features

* record the public contract and generate its reference ([fd89b4b](https://github.com/theodrosyimer/renovate-config/commit/fd89b4bc9697399ee60e9d7241aed90961234c59))

### 📚 Documentation

* decision records beside their files, an ADR for Renovate ([9499a66](https://github.com/theodrosyimer/renovate-config/commit/9499a667e54ef85752b97f09eb0b431ffca6e61e))
* no decision log; each reason lives beside its setting ([4444ac9](https://github.com/theodrosyimer/renovate-config/commit/4444ac95eb23b1ad309f49936e9b541ce3b7fb42))
* point to the contract reference and the decision records ([d9c62a3](https://github.com/theodrosyimer/renovate-config/commit/d9c62a35336d3b475fde083e23b0756511842d39))
* the Mac keeps a replaced Node while a project names it ([35abb2a](https://github.com/theodrosyimer/renovate-config/commit/35abb2a0ec82b7e53f2e6500e1cd5d25ac70d877))

## [1.7.0](https://github.com/theodrosyimer/renovate-config/compare/v1.6.0...v1.7.0) (2026-12-11)

### ✨ Features

* the setup aligns every pnpm project on the owner's release age settings ([f5056b3](https://github.com/theodrosyimer/renovate-config/commit/f5056b373f98631fdc180f1dac3b87fae520977f))

## [1.6.0](https://github.com/theodrosyimer/renovate-config/compare/v1.5.0...v1.6.0) (2026-12-11)

### ✨ Features

* Node updates of .nvmrc arrive at any time ([3c1efd5](https://github.com/theodrosyimer/renovate-config/commit/3c1efd51750eb71711259bd5b7bacc6a4b5c6b22))

### 📚 Documentation

* when pnpm dlx refuses a young release, run the setup from the clone ([9cd6dd8](https://github.com/theodrosyimer/renovate-config/commit/9cd6dd8a4b062cb259dfe31e2107d7881d1a86e5))

## [1.5.0](https://github.com/theodrosyimer/renovate-config/compare/v1.4.0...v1.5.0) (2026-12-10)

### ✨ Features

* Renovate keeps .nvmrc on the latest LTS, merging by itself ([ea02925](https://github.com/theodrosyimer/renovate-config/commit/ea02925947f8f3f83aba8d6511f188b3fc0638a7))

### 📚 Documentation

* **handoff:** what the next session needs after the projects were set up ([150b384](https://github.com/theodrosyimer/renovate-config/commit/150b3847dd6b613883545434a1491b2f4ecf563b))
* **plan:** thirteen projects extend the preset ([8faddf4](https://github.com/theodrosyimer/renovate-config/commit/8faddf4ca36a91c756a3084b2fe8db335ed108a6))
* setting a project up comes first in README.md and AGENTS.md ([5213f13](https://github.com/theodrosyimer/renovate-config/commit/5213f13fd3106bc1bad0c1fb479b6857366effd9))
* templates extends the preset; Notes, glossary and .dotfiles never do ([1af7072](https://github.com/theodrosyimer/renovate-config/commit/1af707255e3e040f753af080438c1f7eebb8e746))
* vps-ansible stays out of the preset until it is archived ([94cedf3](https://github.com/theodrosyimer/renovate-config/commit/94cedf354179dc6a83a1e9527fe8308d41d99485))

## [1.4.0](https://github.com/theodrosyimer/renovate-config/compare/v1.3.1...v1.4.0) (2026-12-10)

### ✨ Features

* the setup leaves nothing to do by hand ([c916aee](https://github.com/theodrosyimer/renovate-config/commit/c916aeeeacd2c2110953b416a3ee674cc6e52e3e))

### 📚 Documentation

* **plan:** step 9 is done ([ddd107a](https://github.com/theodrosyimer/renovate-config/commit/ddd107a75b49231408f40f6ac4de82c22d540992))
* **plan:** the trust is proven by 1.3.1; transitive vulnerabilities are open ([b65082b](https://github.com/theodrosyimer/renovate-config/commit/b65082b39315f2f5dc5ed639ddf02ebbbbc9a480))
* **plan:** the trust is proven; step 9 is next ([b7a1818](https://github.com/theodrosyimer/renovate-config/commit/b7a1818558474928207def0738a8ee0d8d58bb38))
* transitive vulnerabilities wait for Renovate's updates of their parents ([fb29ea4](https://github.com/theodrosyimer/renovate-config/commit/fb29ea49287a24ea65b9d427c0b02fd713ab8a99))

## [1.3.1](https://github.com/theodrosyimer/renovate-config/compare/v1.3.0...v1.3.1) (2026-12-10)

### 🐛 Bug Fixes

* publish only when release-it cut a release ([a3c74c2](https://github.com/theodrosyimer/renovate-config/commit/a3c74c29eaf275911b85e4509edf73422fb1f4b6))

### 📚 Documentation

* the setup command is on npm since 1.3.0 ([e03ec60](https://github.com/theodrosyimer/renovate-config/commit/e03ec603dc92e86a26dfceaef2fdaa9b6b17b49a))

## [1.3.0](https://github.com/theodrosyimer/renovate-config/compare/v1.2.0...v1.3.0) (2026-12-10)

### ✨ Features

* the setup prints no step for the Mend app, installed on every repository ([a32f1d0](https://github.com/theodrosyimer/renovate-config/commit/a32f1d0131cb86bfe72c59acc4cbbef71c508a20))

### 📚 Documentation

* **plan:** only the npm sign-in waits on the owner; the trust command ([4be20e8](https://github.com/theodrosyimer/renovate-config/commit/4be20e848f6603ec0dc840349fd742a42f7136ba))

## [1.2.0](https://github.com/theodrosyimer/renovate-config/compare/v1.1.0...v1.2.0) (2026-12-10)

### ✨ Features

* the setup removes Dependabot's dependabot.yml instead of naming it ([64d0edc](https://github.com/theodrosyimer/renovate-config/commit/64d0edc9fe55e42d9fa7544065a8a59503171ef9))

### 📚 Documentation

* rulings move to AGENTS.md; deploy-platform and edec set up; nothing by hand next ([52d1771](https://github.com/theodrosyimer/renovate-config/commit/52d17712dcf0ddd3127eac5ede75e9e64a218f90))

## [1.1.0](https://github.com/theodrosyimer/renovate-config/compare/v1.0.1...v1.1.0) (2026-12-10)

### ✨ Features

* renovate-config setup, the one command that sets a project up ([423d9d0](https://github.com/theodrosyimer/renovate-config/commit/423d9d0649d689323a3f200ff23ab8d06ded0527))

### 📚 Documentation

* **plan:** the setup command is built; its contract, publication and projects remain ([04a7f11](https://github.com/theodrosyimer/renovate-config/commit/04a7f11171d8f9eef2349373b05eb514b596c03a))

## [1.0.1](https://github.com/theodrosyimer/renovate-config/compare/v1.0.0...v1.0.1) (2026-12-10)

### 🐛 Bug Fixes

* the formatter ignores CHANGELOG.md, which the release writes ([d45653d](https://github.com/theodrosyimer/renovate-config/commit/d45653db3f1baa67e206947fd8bec0aba91cb89c))

### 📚 Documentation

* **plan:** the setup script turns off Dependabot security updates; v1.0.0 is out ([a67a183](https://github.com/theodrosyimer/renovate-config/commit/a67a18391a364b36d43b55bd0f4661f99368076d))

## 1.0.0 (2026-12-10)

### ⚠ BREAKING CHANGES

* [#v1](https://github.com/theodrosyimer/renovate-config/issues/v1) is no longer moved; extend an exact [#v](https://github.com/theodrosyimer/renovate-config/issues/v)X.Y.Z.

* project initialization ([a0fde30](https://github.com/theodrosyimer/renovate-config/commit/a0fde30032a93b8a4a06d1173d2a2b16d6c9ebc8))
* project initialization ([676d5f0](https://github.com/theodrosyimer/renovate-config/commit/676d5f02d0ffbc9654164e22a1e16106223e9df8))

### ✨ Features

* consumers pin an exact release, the floating major tag goes ([f78711b](https://github.com/theodrosyimer/renovate-config/commit/f78711bfe21912df0b0a06b43417eea4dbda22bb)), references [theodrosyimer/renovate-config#vX](https://github.com/theodrosyimer/renovate-config/issues/vX) [#v1](https://github.com/theodrosyimer/renovate-config/issues/v1)
* **renovate:** automerge catalog entries, keep branches up to date ([64bd44f](https://github.com/theodrosyimer/renovate-config/commit/64bd44fabfc306b6ef72c4e7c6eed0751086cd7a))
* **renovate:** automerge the weekly lock file maintenance ([777027c](https://github.com/theodrosyimer/renovate-config/commit/777027c4d202939ccade165b940bdc9052aa07b2))
* **renovate:** own packages by an explicit list, not the whole scope ([4a61f7a](https://github.com/theodrosyimer/renovate-config/commit/4a61f7a806eca332caf2f4de55beef402e2e274a))
* **renovate:** take three settings deploy-platform proved ([15f5418](https://github.com/theodrosyimer/renovate-config/commit/15f5418c678f7eaec08b2cb986c7c97d287aae6d))
* the preset's own releases arrive at once, automerged ([306cb8f](https://github.com/theodrosyimer/renovate-config/commit/306cb8f1397b4a2ea2cf8552731d80910bb41345))

### 🐛 Bug Fixes

* **renovate:** preview releases with release:dry ([2462483](https://github.com/theodrosyimer/renovate-config/commit/24624839188c00bb09f17eef84fbed4500bf8451))
* run Node 24.24.0, so re2 installs and the validator checks regexes ([e199cc3](https://github.com/theodrosyimer/renovate-config/commit/e199cc32b98a24e34315fccac0115230414153e8))

### 📚 Documentation

* **plan:** deploy-platform's own Renovate rules go to its plan ([ac335e9](https://github.com/theodrosyimer/renovate-config/commit/ac335e91d5406b0064acdf07e427d6e0b34d4e59))
* **plan:** every project extends the preset, set up by one script ([559b662](https://github.com/theodrosyimer/renovate-config/commit/559b6627ccc47722e7c7dae0fab0a5629b07bd36))
* **plan:** every project uses the preset, edec first ([06bdba3](https://github.com/theodrosyimer/renovate-config/commit/06bdba30eb124dfc05dcc9408f9945baac9a4c4d))
* **plan:** exact preset versions, private preset verified, step 1 left to the owner ([71d0703](https://github.com/theodrosyimer/renovate-config/commit/71d070396dffafadfc5cf04aa23320a4f94ebc14)), references [#vX](https://github.com/theodrosyimer/renovate-config/issues/vX)
* **plan:** lock file automerge moved to the preset, up-to-date branches open ([319c43d](https://github.com/theodrosyimer/renovate-config/commit/319c43d32f155e127f1f9303970bc624266cdfee))
* **plan:** rulings of 2026-12-10, step 7 done, going public needs a history rewrite ([a4fd3a7](https://github.com/theodrosyimer/renovate-config/commit/a4fd3a7ed65713ce542ba2f691e9811766a2e08a))
* **plan:** step 7 is the preset's gitIgnoredAuthors alone ([8a57dab](https://github.com/theodrosyimer/renovate-config/commit/8a57dab8e30c985448aac301a85cb8778711e4ad))
* **plan:** step 7, contract references regenerated on Renovate's branches ([75ff826](https://github.com/theodrosyimer/renovate-config/commit/75ff826b972da2e207204d1bd57d58e94b5fc762))
* **plan:** templates moved, v0.1.0 dropped, release matters go to release-it-config ([0fbd0bc](https://github.com/theodrosyimer/renovate-config/commit/0fbd0bc14fa2c9ab329793c4820524a5e828ea02))
* **plan:** the contract reference's generator becomes @thyi/contract ([2cdf1c8](https://github.com/theodrosyimer/renovate-config/commit/2cdf1c879fc0970ebce59e502235bacc95a68852))
* **plan:** the owner's tools are installed per project, kept current by Renovate ([243c703](https://github.com/theodrosyimer/renovate-config/commit/243c703706cb1a0ebe1b0d85bc4e31b51cb61bbb))
* **plan:** the shared Renovate preset, its next steps ([2390efc](https://github.com/theodrosyimer/renovate-config/commit/2390efc79f535a8746ac0b04be19ee2555a5de97))
* **plan:** the two rulings are in the preset, the repository is on GitHub ([485e9bf](https://github.com/theodrosyimer/renovate-config/commit/485e9bfe72c3867d84a7ce7229d7945766cdc7f2))
* **plan:** what a project can do with this repository is its contract ([79a9e8b](https://github.com/theodrosyimer/renovate-config/commit/79a9e8b7df869946124443530bd1789d0a129012))

### 💎 Style Changes

* **plan:** format plan.md with oxfmt ([32eb86e](https://github.com/theodrosyimer/renovate-config/commit/32eb86e54b50dcb865d55cc2c89538c2f54b6d88))
* **renovate:** keep the checklist's grep command on one line ([7560b26](https://github.com/theodrosyimer/renovate-config/commit/7560b26042686f1320dcbdaa1d945b4bf6a90d02))

### ♻️ Code Refactoring

* name the preset after its repository, renovate-setup ([15ea47d](https://github.com/theodrosyimer/renovate-config/commit/15ea47ded1309d95343e7b6129bf5bd72aa57a79))
* the repository is renovate-config, the preset's name again ([d270220](https://github.com/theodrosyimer/renovate-config/commit/d270220d2521dc4ae2a0e9c001de5e9c86c74204))
