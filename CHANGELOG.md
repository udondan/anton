# Changelog

## [2.0.2](https://github.com/udondan/anton/compare/v2.0.1...v2.0.2) (2026-12-28)


### Dependencies

* **deps:** lock file maintenance ([#264](https://github.com/udondan/anton/issues/264)) ([20d5006](https://github.com/udondan/anton/commit/20d5006531bf52a672e4a101d9f1389f7587e88f))
* **deps:** update dependency axios to v1.23.0 ([#258](https://github.com/udondan/anton/issues/258)) ([7ae3490](https://github.com/udondan/anton/commit/7ae34902525da0d850ad5c3af195efb18562120b))

## [2.0.1](https://github.com/udondan/anton/compare/v2.0.0...v2.0.1) (2026-12-21)


### Bug Fixes

* mark text from anton.app in MCP results as untrusted data ([#244](https://github.com/udondan/anton/issues/244)) ([971ab5e](https://github.com/udondan/anton/commit/971ab5e5cb6691bb6bbd60090ba32ecfb59e3409))


### Dependencies

* **deps:** update dependency @modelcontextprotocol/sdk to v1.32.3 ([#239](https://github.com/udondan/anton/issues/239)) ([a3588a5](https://github.com/udondan/anton/commit/a3588a5ecbf2991a7b963722ebb6300c0436737d))

## [2.0.0](https://github.com/udondan/anton/compare/v1.6.1...v2.0.0) (2026-12-20)


### ⚠ BREAKING CHANGES

* ANTON_LOG_ID and the logId option of the Anton class are removed. Logging in by log ID read the login code from the user's event log, which now needs a token only a login provides. Use ANTON_LOGIN_CODE / loginCode.

### Bug Fixes

* send auth token to the event logger ([#225](https://github.com/udondan/anton/issues/225)) ([0a3f8f9](https://github.com/udondan/anton/commit/0a3f8f91c650a3e0c63c19452f5f4d6894c4a0f8))

## [1.6.1](https://github.com/udondan/anton/compare/v1.6.0...v1.6.1) (2026-12-08)


### Dependencies

* **deps:** update dependency axios to v1.22.0 ([#198](https://github.com/udondan/anton/issues/198)) ([5c09624](https://github.com/udondan/anton/commit/5c096244724b04a34283ebe5a73dc25fcc338b57))

## [1.6.0](https://github.com/udondan/anton/compare/v1.5.1...v1.6.0) (2026-11-27)


### Features

* describe what each MCP tool returns and when to use it, with annotations ([#169](https://github.com/udondan/anton/issues/169)) ([c18e34f](https://github.com/udondan/anton/commit/c18e34f185f63bbfaf279a0cb8579404eb1d2bb4))

## [1.5.1](https://github.com/udondan/anton/compare/v1.5.0...v1.5.1) (2026-11-27)


### Bug Fixes

* start the MCP server without credentials ([#166](https://github.com/udondan/anton/issues/166)) ([3e37fc1](https://github.com/udondan/anton/commit/3e37fc194b98d75af8d8adce100c504afda5dcc2))

## [1.5.0](https://github.com/udondan/anton/compare/v1.4.8...v1.5.0) (2026-11-27)


### Features

* publish a Docker image ([#164](https://github.com/udondan/anton/issues/164)) ([7bb7501](https://github.com/udondan/anton/commit/7bb75019b5169d943a11b77af05891ff787a8258))
* publish the MCP server to the MCP Registry ([#161](https://github.com/udondan/anton/issues/161)) ([e6dae93](https://github.com/udondan/anton/commit/e6dae93cc1ce7fbbb79a134d99a6b92d3515ea5d))

## [1.4.8](https://github.com/udondan/anton/compare/v1.4.7...v1.4.8) (2026-11-16)


### Bug Fixes

* **deps:** update @hono/node-server to 2.1.8 ([#131](https://github.com/udondan/anton/issues/131)) ([080905e](https://github.com/udondan/anton/commit/080905ef48b15417709711cf0b1101d9e20464d8))
* **deps:** update node-server to 2.1.8 ([080905e](https://github.com/udondan/anton/commit/080905ef48b15417709711cf0b1101d9e20464d8))

## [1.4.7](https://github.com/udondan/anton/compare/v1.4.6...v1.4.7) (2026-11-02)

Only development dependencies were updated. Nothing changed for users.

## [1.4.6](https://github.com/udondan/anton/compare/v1.4.5...v1.4.6) (2026-10-30)


### Dependencies

* **deps:** update dependency @modelcontextprotocol/sdk to v1.32.2 ([#90](https://github.com/udondan/anton/issues/90)) ([d833dda](https://github.com/udondan/anton/commit/d833dda56da3bce19c083824bd7e3c45bfcac74c))
* **deps:** update dependency axios to v1.21.0 ([#98](https://github.com/udondan/anton/issues/98)) ([397030f](https://github.com/udondan/anton/commit/397030fea3eff10c9d6a9ceb6b1202263aba2a2e))

## [1.4.5](https://github.com/udondan/anton/compare/v1.4.4...v1.4.5) (2026-10-26)

Only development dependencies were updated. Nothing changed for users.

## [1.4.4](https://github.com/udondan/anton/compare/v1.4.3...v1.4.4) (2026-10-19)


### Dependencies

* **deps:** update dependency @modelcontextprotocol/sdk to v1.32.1 ([#74](https://github.com/udondan/anton/issues/74)) ([864120a](https://github.com/udondan/anton/commit/864120a0fe431f2990ec774427abdf816520de76))

## [1.4.3](https://github.com/udondan/anton/compare/v1.4.2...v1.4.3) (2026-10-13)


### Dependencies

* **deps:** update dependency @modelcontextprotocol/sdk to v1.31.0 ([#60](https://github.com/udondan/anton/issues/60)) ([c12529b](https://github.com/udondan/anton/commit/c12529b1ff2751daa1dc4a5f32eb06a60d2c2e42))

## [1.4.2](https://github.com/udondan/anton/compare/v1.4.1...v1.4.2) (2026-09-28)


### Bug Fixes

* **deps:** update dependency @modelcontextprotocol/sdk to v1.30.1 ([#44](https://github.com/udondan/anton/issues/44)) ([d0353fd](https://github.com/udondan/anton/commit/d0353fd45c55da6e2fb8e8aa95d1ec2b4fc9be8e))
* **deps:** update dependency axios to v1.20.0 ([#45](https://github.com/udondan/anton/issues/45)) ([bec2511](https://github.com/udondan/anton/commit/bec2511ebd8efe5225bdfd2c92fc140fd3838223))
* **deps:** update dependency commander to v15 ([#46](https://github.com/udondan/anton/issues/46)) ([56e2509](https://github.com/udondan/anton/commit/56e2509fd9d9cfbfce2426962ad3660b2a972f73))
* use renamed pinContent endpoints for pinning blocks ([#28](https://github.com/udondan/anton/issues/28)) ([314f817](https://github.com/udondan/anton/commit/314f817b7ab15edb80672625ae59ef070bbaf913))

## [1.4.1](https://github.com/udondan/anton/compare/v1.4.0...v1.4.1) (2026-04-19)


### Bug Fixes

* **skill:** correct jq filter and improve anton skill docs ([#25](https://github.com/udondan/anton/issues/25)) ([5ddbd0e](https://github.com/udondan/anton/commit/5ddbd0e1d0ec39c225a8379fe72ff83adede80e0))

## [1.4.0](https://github.com/udondan/anton/compare/v1.3.0...v1.4.0) (2026-04-19)


### Features

* support global config file at ~/.config/anton/config ([#23](https://github.com/udondan/anton/issues/23)) ([ec8baf4](https://github.com/udondan/anton/commit/ec8baf4bd5a6a6692f573f6eb8bec9e5d7b05e90))

## [1.3.0](https://github.com/udondan/anton/compare/v1.2.0...v1.3.0) (2026-04-19)


### Features

* add Claude skill and eval infrastructure ([#14](https://github.com/udondan/anton/issues/14)) ([d2dfced](https://github.com/udondan/anton/commit/d2dfced40dbec3886d6b6f30df5c49c2bbaa961a))
* auto-merge release-please PR every Monday at 9am UTC ([#17](https://github.com/udondan/anton/issues/17)) ([fb3121c](https://github.com/udondan/anton/commit/fb3121c9f83a594f3fba8007b64ebb270dd9bb1c))


### Bug Fixes

* use autorelease label instead of bot author to find release PR ([#18](https://github.com/udondan/anton/issues/18)) ([5a1a640](https://github.com/udondan/anton/commit/5a1a640175c9ddbf61251faac73192c46f87f590))

## [1.2.0](https://github.com/udondan/anton/compare/v1.1.0...v1.2.0) (2026-04-19)

No user-facing changes — CI, workflow, and package metadata updates only.

## [1.1.0](https://github.com/udondan/anton/compare/v1.0.0...v1.1.0) (2026-04-19)


### Bug Fixes

* return all groups in getStatus instead of single active group ([#2](https://github.com/udondan/anton/issues/2)) ([16bb610](https://github.com/udondan/anton/commit/16bb61075921d988e2ac00a5711f8b85dc9bb075))

## [1.0.0](https://github.com/udondan/anton/releases/tag/v1.0.0) (2026-04-19)


### Features

* initial release of @udondan/anton SDK, CLI, and MCP server ([#1](https://github.com/udondan/anton/issues/1)) ([0c4985e](https://github.com/udondan/anton/commit/0c4985e7805d9194d4ab79efceea8c15e81dd7ee))
