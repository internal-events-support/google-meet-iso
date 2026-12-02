#!/usr/bin/env bash
# Fetches the NDI 6 SDK for Linux, for building on Linux (CI runs this; the Windows job fetches the Windows SDK).
#   - its headers go to $NDI_SDK_DIR/include, which binding.gyp builds against
#   - libndi.so goes to build/ndi/, which the Linux packages carry (Linux has no NDI runtime to install)
# Running it accepts the NDI SDK licence, which the installer prints.
# bash scripts/ndi-linux.sh [sdk folder, default $NDI_SDK_DIR or /tmp/ndi-sdk]
set -euo pipefail

root=$(cd "$(dirname "$0")/.." && pwd)
sdk=${1:-${NDI_SDK_DIR:-/tmp/ndi-sdk}}
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

curl -fsSL --retry 3 -o "$work/ndi.tar.gz" 'https://downloads.ndi.tv/SDK/NDI_SDK_Linux/Install_NDI_SDK_v6_Linux.tar.gz'
tar -xzf "$work/ndi.tar.gz" -C "$work"
installer=$(find "$work" -maxdepth 2 -name 'Install_NDI_SDK_*Linux.sh' | head -n1)
[ -n "$installer" ] || { echo 'The NDI SDK installer is not in the download' >&2; exit 1; }
# It shows the licence through a pager, then asks to accept it.
(cd "$work" && PAGER=cat yes y | bash "$installer" > /dev/null)

header=$(find "$work" -name Processing.NDI.Lib.h | head -n1)
lib=$(find "$work" -path '*x86_64-linux-gnu*' -name 'libndi.so.6*' -type f | head -n1)
[ -n "$header" ] && [ -n "$lib" ] || { echo 'The NDI SDK headers or libndi.so are missing' >&2; exit 1; }

mkdir -p "$sdk/include" "$root/build/ndi"
cp "$(dirname "$header")"/*.h "$sdk/include/"
cp "$lib" "$root/build/ndi/"
# The addon asks for libndi.so.6.
(cd "$root/build/ndi" && ln -sf "$(basename "$lib")" libndi.so.6)
echo "NDI SDK headers in $sdk/include, $(basename "$lib") in build/ndi"
