# iOS on the native SDK: device validation (T11)

**Status: PARTIAL (recorded 2026-12-31). T11 is not signed off.** Julio ran two rounds on a physical iPhone
against `origin/main` at `531075f` and reported both OK. The run was driven through the `notti-react-native-test`
agent (Hive task `5244981D`) and its report is the source of this file; Julio's confirmation is "OK, in both
rounds". No per-scenario screenshots, logs or backend readouts were attached, so every `pass` below is the
owner's word, not captured evidence. Cells stay `not run` when the report did not state a result: do not read
`not run` as a failure, nor as a pass.

Rules: no real user data in evidence (synthetic token, title and event names); anything that fails becomes a fix
task before release; sign-off is the owner's.

## Setup

| Item                   | Value                                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Library commit         | `origin/main` at `531075f` (`docs(specs): record the iOS T10 gate and the trunk publication`), not the `spike/ios-native-sdk` branch                                           |
| Library version        | 0.8.0 in `package.json` and `src/version.ts` (the 0.9.0 bump is not done yet)                                                                                                  |
| Native pods            | `NottiSDK` 0.2.0 and `NottiSDKExtension` 0.2.0 from the CocoaPods trunk (pin `~> 0.2.0`)                                                                                       |
| Device                 | Physical iPhone 16, iOS 27.3 (no simulator: B-1, CoreSimulator out of date)                                                                                                    |
| Build                  | Debug, `expo run:ios --device`; RN 0.86.3, Expo 57, bare app, New Architecture, default linkage                                                                                |
| Build result           | 0 errors, 0 warnings                                                                                                                                                           |
| Test app               | `tests/notti-react-native-test`, consumes the library by symlink (`file:`), own NSE using the alias subspec `Notti/NotificationServiceExtension` with `import Notti` unchanged |
| Credentials            | Placeholders replaced locally, never committed                                                                                                                                 |
| Detached worktree used | `libs/zeep-notti-react-native-main`                                                                                                                                            |

## Rounds

| Round | `AppDelegate`                                                                                                                               | Install                                                                                      | Result                                                                                                        |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| 1     | 0.8.0 lines kept: `UNUserNotificationCenter.current().delegate = NottiPushDelegate.shared`, `NottiBridge` `didRegister`/`didFailToRegister` | Not stated (an in-place upgrade from a 0.8.0 install was not reported)                       | OK. Compiles and works; the deprecated shims are harmless: no duplicate registration, no duplicate `received` |
| 2     | No Notti line (new flow, `NottiSDK` swizzling only)                                                                                         | App uninstalled, then reinstalled: registration from scratch, no previous Device ID or token | OK. Everything exercised worked                                                                               |

## Scenarios (the T11 list in `tasks.md`)

Result: `pass`, `fail`, `n/a` or `not run`.

| #   | Scenario                                                                                         | Requirement      | Result  | Notes                                                                                                                                                       |
| --- | ------------------------------------------------------------------------------------------------ | ---------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Device registration: `getDeviceId()` filled, device row in the dashboard                         | NSDK-18          | pass    | Both rounds                                                                                                                                                 |
| 2   | `requestPermission`                                                                              | NSDK-08/11       | pass    | Both rounds                                                                                                                                                 |
| 3   | Push in foreground (`notificationReceived`)                                                      | NSDK-11          | pass    | Both rounds. Foreground presentation rule (iOS SDK AD-010 D2) not verified separately                                                                       |
| 4   | Push in background                                                                               | NSDK-11          | pass    | Both rounds                                                                                                                                                 |
| 5   | Cold-start tap, `notificationClicked` and `getInitialNotificationClick()`                        | NSDK-11          | pass    | Both rounds                                                                                                                                                 |
| 6   | Exactly one `received` per push (no duplicate from swizzling plus the old delegate)              | NSDK-11/12       | pass    | Round 1 (shims) and round 2 (no `AppDelegate` code)                                                                                                         |
| 7   | 0.8.0 `AppDelegate` lines still build and do nothing harmful                                     | NSDK-12          | pass    | Round 1: builds with deprecation warnings only as the spec expects; the report says "0 warnings", so whether the deprecations surfaced is `not run` (check) |
| 8   | Device registers with no `AppDelegate` code (the SDK's `+load` swizzling ran)                    | NSDK-11/18       | pass    | Round 2, default linkage only                                                                                                                               |
| 9   | Device ID stable across runs                                                                     | NSDK-08          | pass    | Stable within the rounds. This is not the upgrade check (see 12)                                                                                            |
| 10  | In-App: `session_start`, `event` via `trackEvent`, clicks and actions; no link opened by the SDK | AD-004           | pass    | Both rounds. The report lists "cliques/ações"; "no link opened" is the AD-004 rule, not stated separately [Incerto]                                         |
| 11  | Login and logout                                                                                 | -                | pass    | Both rounds                                                                                                                                                 |
| 12  | Upgrade from 0.8.0 in place: one device row, same `getDeviceId()`                                | NSDK-08          | not run | Round 2 reinstalled from scratch, so continuity of the 0.8.0 keys was not exercised. This is the runtime proof of NSDK-10                                   |
| 13  | Upgrade flushes the 0.8.0 queues (events queued before the upgrade are sent)                     | NSDK-09          | not run |                                                                                                                                                             |
| 14  | Rich push with an image through the alias NSE                                                    | NSDK-13/18       | not run | The NSE compiled and was signed; no real push with an image was confirmed                                                                                   |
| 15  | Launch in the three linkages (default, `USE_FRAMEWORKS=static`, `dynamic`)                       | NSDK-16          | partial | Default only on device. `static` and `dynamic` ran in CI (HF-1 jobs); not rerun here [Incerto]                                                              |
| 16  | Privacy report from an archive lists the `NottiSDK` manifest, not `Notti_Privacy`                | NSDK-21          | not run | Needs a Release/Archive build                                                                                                                               |
| 17  | Built-in `push_permission` button action                                                         | AD-004 amendment | not run |                                                                                                                                                             |
| 18  | `NottiTests` XCTest on the library                                                               | NSDK-19/20       | not run | CoreSimulator out of date (B-1)                                                                                                                             |
| 19  | Jest gate (`pnpm typecheck && pnpm lint && pnpm test`)                                           | NSDK-20          | not run | Not run in this session                                                                                                                                     |
| 20  | Android on a device                                                                              | -                | not run | Only the APK compiled; the Android side is out of this feature's scope                                                                                      |

## Findings

- **`sdk_version` still 0.8.0.** `src/version.ts` and `package.json` are 0.8.0 on `main`, so the backend receives
  `sdk_version=0.8.0`. The bump to 0.9.0 and the CHANGELOG upgrade notes are pending. That the
  `@_spi(Wrapper)` hook sends `sdk_name=react-native` and the JS `sdk_version` was confirmed only by reading the
  iOS SDK code at tag 0.2.0, not from a payload on the backend. **To verify** on the backend before release.
- **Duplicate React Native in Metro with a `file:` symlink.** Metro resolves `react-native` from the library's own
  `node_modules` (RN 0.87.1, a devDependency) and logs one WARN about `featureflags ... exports`. Nothing broke.
  Worth a line for anyone testing through `file:`.
- **Wrong credentials give HTTP 403.** The log shows `Notti.initialize: device registration failed: HTTP 403`
  ("key does not belong to this app"). It was the cause of a device not registering until the credentials were
  fixed. Candidate for the README troubleshooting.
- **The `spike/ios-native-sdk` branch is obsolete** (32 commits behind `main`) and its local changes were
  discarded on purpose; nothing in this validation ran against it.

## Open before sign-off

1. Scenarios 12 and 13 (upgrade in place from a 0.8.0 install, with a queued event): they are the runtime proof
   of NSDK-08, NSDK-09 and NSDK-10.
2. Scenario 14 (rich push through the alias NSE) and 16 (archive privacy report).
3. Scenario 15: `static` and `dynamic` linkage on a device, or accept the CI jobs as the evidence.
4. Scenarios 18 and 19, once B-1 is fixed (or on CI).
5. Backend readout of `sdk_name` and `sdk_version` after the 0.9.0 bump.

Sign-off: not given.
