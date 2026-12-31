# Android on the native SDK: device validation (T11)

**Status: PARTIAL (recorded 2026-12-31). T11 is not signed off.** Julio ran one round on a physical Android device
against `origin/main` at `531075f` (Android native `br.com.zeeplabs:notti-android:0.2.0`). The run was driven
through the `notti-react-native-test` agent (Hive task `31EECCFB`) and its report is the source of this file;
Julio confirmed the passes on the device. No screenshots, logcat captures or backend readouts were attached, so
every `pass` below is the owner's word, not captured evidence. Cells stay `not run` when the report did not state
a result: do not read `not run` as a failure, nor as a pass.

Rules: no real user data in evidence (synthetic token, title and event names); anything that fails becomes a fix
task before release; sign-off is the owner's.

## Setup

| Item              | Value                                                                                                                                    |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Library commit    | `origin/main` at `531075f` (through the detached worktree `libs/zeep-notti-react-native-main`)                                           |
| Library version   | 0.8.0 in `package.json` and `src/version.ts` (the 0.9.0 bump is not done yet)                                                            |
| Native dependency | `api "br.com.zeeplabs:notti-android:0.2.0"` in `android/build.gradle`                                                                    |
| Device            | Physical Xiaomi M2004J19C (MIUI). **Android version not recorded**: D-1 asks for Android 13+, so whether D-1 is met is unknown           |
| Build             | Debug, `expo run:android`; compiled and installed without error                                                                          |
| Test app          | `tests/notti-react-native-test` (bare Expo/RN), consumes the library by symlink (`file:`)                                                |
| Credentials       | Placeholders replaced locally, never committed                                                                                           |
| Environment note  | Mac port 8081 was taken by OrbStack; the bundle loaded only with Metro on 8082 plus `adb reverse tcp:8081 tcp:8082`. Not a library issue |

## Scenarios

Result: `pass`, `fail`, `n/a` or `not run`.

| #   | Scenario (the T11 list in `tasks.md`)                                                                          | Requirement    | Result  | Notes                                                                                                                         |
| --- | -------------------------------------------------------------------------------------------------------------- | -------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1   | In-place upgrade 0.8.0 to 0.9.0: one device row, same `getDeviceId()`, tags intact, queued events flushed      | ANSDK-08/09/10 | not run | Runtime proof of ANSDK-10. Needs a 0.8.0 build installed first                                                                |
| 2   | Device registration: Device ID shown in the app                                                                | -              | pass    | Reported on the device                                                                                                        |
| 3   | Push in foreground, in background, and cold start                                                              | ANSDK-05/07    | pass    | Reported on the device. Whether the cold start used `getInitialNotificationClick()` exactly once was not stated separately    |
| 4   | In-App messages: display and clicks reach the JS listener                                                      | ANSDK-05       | pass    | Reported as "in-app". That the 0.8.0 payload is unchanged and that no link opens (AD-004) was not stated separately [Incerto] |
| 5   | `push_permission` button action gives `action: null` and runs the prompt                                       | -              | not run |                                                                                                                               |
| 6   | `requestPermission` in the foreground (prompt) and from the background (`false`, no prompt)                    | -              | not run | The report does not mention it                                                                                                |
| 7   | Login and logout                                                                                               | -              | pass    | Reported on the device                                                                                                        |
| 8   | Dev reload: each event once, no duplicate emits                                                                | ANSDK-06       | not run |                                                                                                                               |
| 9   | Exactly one `received` per push (no duplicate)                                                                 | ANSDK-05       | not run | Explicitly listed as not covered                                                                                              |
| 10  | Host with its own `FirebaseMessagingService` calling `com.notti.NottiBridge`, `tools:node="remove"` on the SDK | ANSDK-11/12    | not run |                                                                                                                               |
| 11  | Tags, email/phone, location                                                                                    | -              | not run | Explicitly listed as not covered                                                                                              |
| 12  | Rich push with an image                                                                                        | -              | not run | Explicitly listed as not covered                                                                                              |
| 13  | Release build                                                                                                  | -              | not run |                                                                                                                               |
| 14  | `testDebugUnitTest` and the Jest gate                                                                          | -              | not run | Jest was explicitly listed as not run. `testDebugUnitTest` ran in CI on the Android jobs, not in this device run              |

## Findings

- **A failed registration is invisible on Android.** The library has no log call (`Log.*` or Timber), and
  `notti-android` 0.2.0 printed nothing with a `notti` tag in the app's logcat. On iOS a wrong credential shows
  `device registration failed: HTTP 403` in the log; on Android the integrator can only tell from the UI or the
  dashboard. Options: log the registration failure (no token or key), or document in the README that Android is
  verified through the UI and the dashboard. Whether `notti-android` 0.2.0 has a log switch was not checked.
- **`sdk_version` still 0.8.0.** The bump to 0.9.0 and the CHANGELOG upgrade notes are pending, and
  `sdk_name: "react-native"` plus the JS `sdk_version` were not read from a backend payload. To verify before
  release.
- **Port 8081 taken by OrbStack** on the test Mac (see Setup). Worth a line in the README troubleshooting.

## Open before sign-off

1. Record the Android version of the device, or run on an Android 13+ device (D-1).
2. Scenarios 1 and 8 (in-place upgrade, dev reload), 5 and 6 (`push_permission`, `requestPermission`), 9 (one
   `received` per push) and 10 (host with its own `FirebaseMessagingService`).
3. Scenarios 11 to 13 (tags, email/phone, location, rich push, Release).
4. Decide on the logging finding above.
5. Backend readout of `sdk_name` and `sdk_version` after the 0.9.0 bump.

Sign-off: not given.
