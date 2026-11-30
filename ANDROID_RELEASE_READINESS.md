# DGS Android release readiness

DGS now has a web-app manifest, service worker registration, standalone display metadata, install shortcuts and an installation prompt for supported browsers. This is the installable PWA foundation.

## Required before a Google Play / Android Trusted Web Activity release

1. Choose and reserve the permanent Android application ID (package name), for example `com.digitalgrowthstudio.app`. Do not change it after publishing.
2. Create the Android signing key and store it securely outside GitHub. Record the SHA-256 certificate fingerprint.
3. Generate the Android wrapper with Bubblewrap / Trusted Web Activity using the production manifest at `https://dgs1.vercel.app/manifest.json`.
4. Publish `/.well-known/assetlinks.json` containing the exact package name and signing-certificate SHA-256 fingerprint. This must match the signed Android application.
5. Build and test a signed Android App Bundle on real Android devices, including login, navigation, checkout hand-off, deep links, offline fallback and service-worker updates.
6. Complete the Google Play developer account, app listing, privacy disclosures, data-safety declarations, age/content rating and release review.

## Important

A signed Android package and a valid Digital Asset Links file cannot be completed safely until the package ID and signing certificate are chosen. Never commit the private signing key or passwords to this repository. The PWA remains usable from the website while the native Play Store wrapper is prepared.
