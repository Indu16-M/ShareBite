# ShareBite Android APK Build Guide

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Flutter | 3.19+ | https://docs.flutter.dev/get-started/install |
| Dart | 3.3+ | Included with Flutter |
| Android SDK | API 21+ | Via Android Studio |
| Java JDK | 17 | Required by Gradle |

Verify your environment:
```bash
flutter doctor
```
All checkmarks must be green before building.

---

## 1. Install dependencies

```bash
cd ShareBite/android
flutter pub get
```

---

## 2. Configure the backend URL

Open `lib/utils/constants.dart` and update `baseUrl`:

```dart
// Android emulator connecting to localhost
static const String baseUrl = 'http://10.0.2.2:8000/api/v1';

// Physical device on the same Wi-Fi network
// static const String baseUrl = 'http://192.168.1.X:8000/api/v1';

// Production
// static const String baseUrl = 'https://api.sharebite.in/api/v1';
```

---

## 3. Run on emulator / device (debug)

```bash
# List available devices
flutter devices

# Run on a specific device
flutter run -d <device-id>

# Run on first available device
flutter run
```

---

## 4. Build a debug APK

```bash
flutter build apk --debug
```

Output: `build/app/outputs/flutter-apk/app-debug.apk`

Install on a connected device:
```bash
flutter install
```

---

## 5. Build a release APK

### 5a. Create a keystore (first time only)

```bash
keytool -genkey -v \
  -keystore android/upload-keystore.jks \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -alias upload
```

### 5b. Create `android/key.properties`

```properties
storePassword=<your-store-password>
keyPassword=<your-key-password>
keyAlias=upload
storeFile=../upload-keystore.jks
```

> ⚠️ Add `key.properties` and `upload-keystore.jks` to `.gitignore`.

### 5c. Update `android/app/build.gradle`

Add at the top (before `android` block):
```groovy
def keystoreProperties = new Properties()
def keystorePropertiesFile = rootProject.file('key.properties')
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}
```

Inside the `android` block, add:
```groovy
signingConfigs {
    release {
        keyAlias keystoreProperties['keyAlias']
        keyPassword keystoreProperties['keyPassword']
        storeFile keystoreProperties['storeFile'] ? file(keystoreProperties['storeFile']) : null
        storePassword keystoreProperties['storePassword']
    }
}
buildTypes {
    release {
        signingConfig signingConfigs.release
        minifyEnabled true
        shrinkResources true
    }
}
```

### 5d. Build the signed release APK

```bash
flutter build apk --release
```

Output: `build/app/outputs/flutter-apk/app-release.apk`

---

## 6. Build an App Bundle (for Google Play Store)

```bash
flutter build appbundle --release
```

Output: `build/app/outputs/bundle/release/app-release.aab`

---

## 7. Test the APK on a physical device

1. Enable **Developer Options** on your Android phone.
2. Enable **USB Debugging**.
3. Connect via USB.
4. Run:
   ```bash
   adb install build/app/outputs/flutter-apk/app-release.apk
   ```

---

## 8. APK size optimisation (optional)

Build separate APKs per CPU architecture to reduce size:
```bash
flutter build apk --split-per-abi --release
```

Outputs:
- `app-armeabi-v7a-release.apk`  (32-bit ARM — older phones)
- `app-arm64-v8a-release.apk`    (64-bit ARM — most modern phones)
- `app-x86_64-release.apk`       (emulators)

---

## Common Issues

| Error | Fix |
|-------|-----|
| `Gradle build failed` | Run `flutter clean` then retry |
| `SDK location not found` | Set `ANDROID_HOME` environment variable |
| `Device not found` | Enable USB debugging, run `adb devices` |
| `Connection refused` on emulator | Ensure backend runs on port 8000; use `10.0.2.2` not `localhost` |
| `Certificate error` on physical device | Use HTTPS or add a network security config |

---

## Network Security Config (for physical devices with HTTP)

If testing on a physical device with HTTP backend, create
`android/app/src/main/res/xml/network_security_config.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="true">192.168.1.0</domain>
        <!-- Replace with your machine's local IP -->
    </domain-config>
</network-security-config>
```

Then reference it in `AndroidManifest.xml`:
```xml
android:networkSecurityConfig="@xml/network_security_config"
```
