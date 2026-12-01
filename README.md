# Docsy

**Everything documents. One place.** A product by XASRI.

Docsy 0.1.0 is the first working core build from the master brief. It includes the offline workspace, Android application source, FastAPI backend and administrative dashboard.

## Try the workspace

Open [web-build/Docsy.html](web-build/Docsy.html) in a recent Chrome or Edge browser. The single HTML file includes its PDF and OCR engines. The core tools work offline without an account. Select **Open sample** to view a real two-page PDF or import your own files.

The application writes new outputs. **Save file** exports a download. **Keep in workspace** saves a browser- or app-specific copy, along with reading position, favorites, folders and tags.

## Android build

Use JDK 17, Android SDK Platform 36 and Gradle 8.13. Open the `android/` directory as a Gradle project in Android Studio. The delivered `web-build/Docsy.html` is packaged as a bundled asset.

```sh
./scripts/android-build.sh debug
./scripts/android-build.sh release
./scripts/android-build.sh test
```

The debug task produces `android/app/build/outputs/apk/debug/app-debug.apk`. The release task writes `android/app/build/outputs/bundle/release/app-release.aab`. Release signing reads the four `DOCSY_KEYSTORE` variables described in [Deployment](docs/DEPLOYMENT.md). The test task requires a connected phone or emulator.

The Android source targets API 36 and uses Compose for its host. A bundled WebView runs the same tools as the offline workspace. The host adds a system camera intent, Storage Access Framework, sharing, printing and password-protection tools. The APK, release bundle and Android device checks require the Android toolchain, which was unavailable for this delivery.

## Server and administration

```sh
cd server
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
python3 -m docsy.manage create-admin admin@example.com
python3 -m uvicorn docsy.app:app --host 127.0.0.1 --port 8080
```

Open [the administrator dashboard](http://127.0.0.1:8080/admin) after starting the server. Administrators can manage accounts, grant entitlements, change the plan and AI credit catalog, and manage sponsored placements. Open [the OpenAPI reference](http://127.0.0.1:8080/api/docs) for all routes.

To connect the browser build to a local server, serve it from the allowlisted development origin.

```sh
python3 -m http.server 8742 --bind 127.0.0.1 --directory web-build
```

Visit [the local Docsy workspace](http://127.0.0.1:8742/Docsy.html), then set the server URL in **Settings**. The Android build uses a reachable HTTPS backend. The server accepts XASRI AI configuration through environment variables. Free accounts receive 50 monthly credits and can use the same configured AI options as paid accounts.

## Rebuild the bundled workspace

```sh
npm install
python3 scripts/bundle.py
```

Pinned JavaScript versions are listed in `package.json`. The bundle script can also point at existing dependencies with `--modules /absolute/path/to/node_modules`.

## Verify

```sh
node --test tests/engine.mjs
PYTHONPATH=server python3 -m unittest discover -s tests -p 'test_backend.py' -v
```

The engine tests use a Node canvas adapter and the bundled PDF and OCR dependencies. Run `tests/browser_smoke.py` with Playwright and a locally installed Chromium to check the UI entry points.

- [Feature status and known limitations](docs/FEATURE_STATUS.md)
- [Deployment and configuration](docs/DEPLOYMENT.md)
- [API examples](docs/API.md)
- [Security and data handling](docs/SECURITY.md)
- [Third-party notices](licenses/README.md)
