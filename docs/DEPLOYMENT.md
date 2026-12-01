# Development and deployment

## Android

JDK 17, Gradle 8.13 and Android SDK Platform 36 are required for this project. Set the Android SDK location in Android Studio or set `ANDROID_HOME`, then use the build script from the source root. The Android Gradle Plugin version is 8.12.3. The debug package uses the suffix `.debug`, allowing it to be installed alongside a future release. [Android Gradle Plugin 8.12 release notes](https://developer.android.com/build/releases/agp-8-12-0-release-notes)

Release signing reads these variables from the build environment.

| Variable | Use |
| --- | --- |
| `DOCSY_KEYSTORE` | Absolute path to the Android upload keystore |
| `DOCSY_KEYSTORE_PASSWORD` | Keystore password |
| `DOCSY_KEY_ALIAS` | Upload key alias |
| `DOCSY_KEY_PASSWORD` | Upload key password |

Keep the keystore and its secrets outside the source tree. The release task can produce an unsigned development AAB without these variables. Before Play submission, sign the release bundle and complete Play billing, ad policy, privacy disclosure and on-device QA for the distributed version. [Google Play target SDK requirements](https://developer.android.com/google/play/requirements/target-sdk)

## Local backend

The service uses Python 3.12 and SQLite 3.35 or later. Apply the SQL migration on startup or with `python3 -m docsy.manage migrate` from the server directory. Environment names and test origins are listed in `server/.env.example`. Copy values into your local shell or service manager. The app does not load a dotenv file itself.

| Variable | Purpose |
| --- | --- |
| `DOCSY_DATABASE` | Writable SQLite database path |
| `DOCSY_CLIENT_ORIGINS` | Comma-separated exact browser origins |
| `DOCSY_RESPONSE_KEY` | Base64 URL-safe 32-byte key for the response cache and request fingerprints |
| `XASRI_AI_ENDPOINT` | HTTPS URL for the provider chat-completions endpoint |
| `XASRI_AI_API_KEY` | Server-side provider credential |
| `XASRI_AI_MODEL` | Provider model name |

Generate a stable private response key with the following command. Store it in the service environment.

```sh
python3 -c 'import base64, secrets; print(base64.urlsafe_b64encode(secrets.token_bytes(32)).decode())'
```

Create the first administrator using `python3 -m docsy.manage create-admin ops@example.com`. The CLI reads the password without echoing it. Rotate administrators through your deployment's identity practices and restrict dashboard access to your operator network.

## Private deployment

Run the server behind a TLS reverse proxy with a writable persistent data volume. Direct Android connections require a reachable HTTPS origin. Allow the bundled Android origin `https://docsy.local` and any explicitly hosted browser origin in CORS. Keep the proxy list narrow if enabling forwarded headers. Disable access logs at any layer that would log request bodies or Authorization headers.

```sh
python3 -m uvicorn docsy.app:app --host 127.0.0.1 --port 8080 --workers 1 --no-access-log
```

SQLite is intended for local and limited private deployments. A multi-replica rollout needs a shared transactional datastore, centralized rate limiting, backups and tested migrations. Public production deployment additionally needs identity verification, administrator MFA, a service-deletion/data-export flow and terms covering the configured AI provider.

## XASRI AI provider

The adapter in `server/docsy/ai.py` sends a chat-completions JSON request and expects the provider's content to contain a JSON object. Implement the `Provider` protocol if XASRI uses a different API. Preserve the request consent gate, validated citations, configured time limit and ledger reservation transaction when changing adapters. The public plans endpoint reports whether a provider is configured.

## Sponsored placements

Enable **Show local test campaign** in Settings to preview a house placement without an advertising account. Premium entitlements hide those cards. Direct sponsorships can be managed in the dashboard. Live ad monetization requires separate provider integration and applicable consent controls.
