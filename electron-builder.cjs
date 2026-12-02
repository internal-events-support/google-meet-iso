// Packaging, from the settings every neriftafu app shares: an installer and a zip on Windows, an AppImage and a .deb
// on Linux. The native NDI addon has to sit outside the asar to load.
//
// Linux has no NDI runtime to install, so the Linux packages carry libndi.so from the NDI SDK: put it in ndi-runtime/
// first (the core's fetch-sdk-linux.sh does) and the app loads it from resources/ndi.
const { builderConfig } = require('@neriftafu/app-core/build');

const NAME = 'Google-Meet-ISO-${version}-${os}-${arch}.${ext}';

module.exports = builderConfig({
  appId: 'com.neriftafu.google-meet-iso',
  productName: 'Google Meet ISO',
  repo: 'google-meet-iso',
  artifact: 'Google-Meet-ISO-Setup',
  linuxName: 'google-meet-iso',
  category: 'AudioVideo',
  extra: {
    artifactName: NAME,
    files: ['dist/**/*', '!dist/**/*.map', 'static/**/*', 'build/Release/*.node', 'package.json'],
    asarUnpack: ['build/Release/*.node'],
    win: { target: [{ target: 'nsis', arch: ['x64'] }, { target: 'zip', arch: ['x64'] }] },
    nsis: {
      oneClick: false,
      allowToChangeInstallationDirectory: true,
      guid: '3ef04187-cea3-5e11-9c21-aff9b6336351', // GMeet ISO's, so installing replaces it
      include: 'installer/installer.nsh',
      artifactName: NAME,
    },
    linux: {
      target: [{ target: 'AppImage', arch: ['x64'] }, { target: 'deb', arch: ['x64'] }],
      artifactName: NAME,
      extraResources: [{ from: 'ndi-runtime', to: 'ndi', filter: ['libndi.so*'] }],
    },
  },
});
