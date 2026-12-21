#!/usr/bin/env bash
# Installs the Tron layout into a Herdr configuration folder.
#
# Usage: ./install.sh            install; stops if a Tron file is already there
#        ./install.sh --replace  move the installed Tron files to a backup folder, then install
#
# The script copies files only. It does not change settings.json, keys.json or
# any layout or mod that is not part of this package.

set -eu

# Requirements: Bash 3.2 or later (the version on macOS), cp, mv, mkdir, date.
if [ -z "${BASH_VERSION:-}" ]; then
  echo "install.sh: run this script with Bash: bash install.sh" >&2
  exit 1
fi
for tool in cp mv mkdir date dirname; do
  if ! command -v "$tool" >/dev/null 2>&1; then
    echo "install.sh: the command '$tool' is necessary and was not found." >&2
    exit 1
  fi
done

replace=0
case "${1:-}" in
  "") ;;
  --replace) replace=1 ;;
  *) echo "Usage: ./install.sh [--replace]" >&2; exit 1 ;;
esac

pkg="$(cd "$(dirname "$0")" && pwd)"
home="${HERDR_APP_HOME:-$HOME/.config/herdr-app}"

if [ ! -d "$home/layouts" ] || [ ! -d "$home/mods" ]; then
  echo "install.sh: no Herdr configuration at $home." >&2
  echo "Start the Herdr app one time, then run this script again." >&2
  echo "If your configuration is in a different folder, set HERDR_APP_HOME." >&2
  exit 1
fi
if [ ! -f "$pkg/layouts/tron.json" ]; then
  echo "install.sh: run this script from the package folder (layouts/tron.json was not found)." >&2
  exit 1
fi

# The items that this package installs, relative to the configuration folder.
items="layouts/tron.json layouts/tron.svg themes/tron.json mods/tron-grid mods/tron-spaces mods/tron-tabs mods/tron-pane mods/tron-toast"

present=""
for item in $items; do
  if [ -e "$home/$item" ]; then present="$present $item"; fi
done

if [ -n "$present" ]; then
  if [ "$replace" -eq 0 ]; then
    echo "These Tron files are already installed in $home:" >&2
    for item in $present; do echo "  $item" >&2; done
    echo "To install this version in their place, run: ./install.sh --replace" >&2
    echo "The installed files are then moved to a backup folder; nothing is deleted." >&2
    exit 1
  fi
  # The backup folder is outside mods/ and layouts/, so Herdr does not load it.
  backup="$home/tron-backup-$(date +%Y%m%d-%H%M%S)"
  for item in $present; do
    mkdir -p "$backup/$(dirname "$item")"
    mv "$home/$item" "$backup/$item"
  done
  echo "The installed Tron files were moved to: $backup"
fi

mkdir -p "$home/themes"
for item in $items; do
  mkdir -p "$home/$(dirname "$item")"
  cp -R "$pkg/$item" "$home/$item"
done

echo "The Tron layout is installed in $home."
echo "To show it, run:  herdr-app do layout.switch --name tron"
echo "or press ctrl-shift-l in Herdr until the layout shows."
echo "If the text shows in the wrong font, restart Herdr one time:  herdr-app do app.restart"
