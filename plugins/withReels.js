/* global __dirname */
const fs = require("node:fs");
const path = require("node:path");
const {
  withAppBuildGradle,
  withMainApplication,
  withAndroidManifest,
  withDangerousMod,
} = require("expo/config-plugins");
module.exports = function withReels(config) {
  withAppBuildGradle(config, (c) => {
    const dep = "com.google.mlkit:face-detection:16.1.7";
    if (!c.modResults.contents.includes(dep))
      c.modResults.contents +=
        '\ndependencies { implementation "' + dep + '" }\n';
    return c;
  });
  withMainApplication(config, (c) => {
    const src = c.modResults.contents,
      marker = "PackageList(this).packages.apply {";
    if (!src.includes(marker))
      throw Error("Check Expo MainApplication template for ReelPackage");
    if (!src.includes("add(ReelPackage())"))
      c.modResults.contents = src.replace(
        marker,
        marker + "\n              add(ReelPackage())",
      );
    return c;
  });
  withAndroidManifest(config, (c) => {
    const manifest = c.modResults.manifest;
    const features = (manifest["uses-feature"] ??= []);
    for (const name of [
      "android.hardware.camera",
      "android.hardware.camera.autofocus",
      "android.hardware.camera.any",
    ]) {
      let spec = features.find((f) => f.$["android:name"] === name);
      if (!spec) {
        spec = { $: { "android:name": name } };
        features.push(spec);
      }
      spec.$["android:required"] = "false";
    }
    for (const p of manifest["uses-permission"] || []) {
      if (p.$["android:name"] === "android.permission.WRITE_EXTERNAL_STORAGE")
        p.$["android:maxSdkVersion"] = "28";
    }
    const app = c.modResults.manifest.application[0];
    const providers = (app.provider ??= []);
    if (
      !providers.some(
        (x) => x.$["android:authorities"] === "${applicationId}.reels",
      )
    )
      providers.push({
        $: {
          "android:name": "com.foreston.saju.ReelProvider",
          "android:authorities": "${applicationId}.reels",
          "android:exported": "false",
          "android:grantUriPermissions": "true",
        },
        "meta-data": [
          {
            $: {
              "android:name": "android.support.FILE_PROVIDER_PATHS",
              "android:resource": "@xml/reel_paths",
            },
          },
        ],
      });
    return c;
  });
  return withDangerousMod(config, [
    "android",
    async (c) => {
      const root = path.join(c.modRequest.platformProjectRoot, "app/src/main");
      fs.mkdirSync(path.join(root, "res/raw"), { recursive: true });
      fs.copyFileSync(
        path.join(c.modRequest.projectRoot, "assets/reel-bgm.m4a"),
        path.join(root, "res/raw/reel_bgm.m4a"),
      );
      const java = path.join(root, "java/com/foreston/saju");
      fs.mkdirSync(java, { recursive: true });
      for (const file of fs.readdirSync(path.join(__dirname, "reels")))
        fs.copyFileSync(
          path.join(__dirname, "reels", file),
          path.join(java, file),
        );
      fs.mkdirSync(path.join(root, "res/xml"), { recursive: true });
      fs.writeFileSync(
        path.join(root, "res/xml/reel_paths.xml"),
        '<paths><cache-path name="clips" path="reels/"/></paths>',
      );
      return c;
    },
  ]);
};
