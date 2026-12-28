#!/usr/bin/env bash
# Turns a Linux Mint Xfce laptop into a full-screen display for the calendar.
# Home Assistant itself keeps running on another computer.
#
# Run in a terminal on the laptop, as your normal user (it asks for your
# password when it needs admin rights):
#   bash install-kiosk.sh --url http://192.168.1.220/dashboard-skylight/family-calendar
#
# Safe to run again to change settings. See README.md for details.
set -euo pipefail

URL='http://192.168.1.220/dashboard-skylight/family-calendar'
ROTATE=normal OUTPUT='' TOUCH='' AUTOLOGIN=1 UNINSTALL=0

usage() {
    cat <<USAGE
Usage: bash install-kiosk.sh [options]
  --url URL         Dashboard address (default: $URL)
  --rotate DIR      normal, left, right or inverted (default: normal)
  --output NAME     Monitor to use, as listed by 'xrandr' (default: first external)
  --touch NAME      Part of the touchscreen's name in 'xinput list' (default: detect)
  --no-autologin    Keep asking for a password when the laptop starts
  --uninstall       Undo everything except the installed packages
USAGE
}
die() { echo "Error: $*" >&2; exit 1; }

while [ $# -gt 0 ]; do
    case $1 in
        --url|--rotate|--output|--touch)
            [ $# -ge 2 ] || die "$1 needs a value"
            case $1 in
                --url) URL=$2 ;;
                --rotate) ROTATE=$2 ;;
                --output) OUTPUT=$2 ;;
                --touch) TOUCH=$2 ;;
            esac
            shift 2 ;;
        --no-autologin) AUTOLOGIN=0; shift ;;
        --uninstall) UNINSTALL=1; shift ;;
        -h|--help) usage; exit 0 ;;
        *) usage >&2; die "Unknown option: $1" ;;
    esac
done

[[ $URL =~ ^https?://[^[:space:]]+$ ]] || die "--url must start with http:// or https://"
case $ROTATE in normal|left|right|inverted) ;; *) die "--rotate must be normal, left, right or inverted" ;; esac
[ "$(id -u)" -ne 0 ] || die "Run this as your normal user, without sudo."

HERE=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)
CONFIG_DIR="${XDG_CONFIG_HOME:-$HOME/.config}"
DATA_DIR="${XDG_DATA_HOME:-$HOME/.local/share}"
STATE_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/skylight-kiosk"
LAUNCHER="$DATA_DIR/skylight-kiosk/skylight-kiosk.sh"
AUTOSTART="$CONFIG_DIR/autostart/skylight-kiosk.desktop"
MENU="$DATA_DIR/applications/skylight-kiosk.desktop"
LIGHTDM_CONF=/etc/lightdm/lightdm.conf.d/90-skylight-kiosk.conf
LOGIND_CONF=/etc/systemd/logind.conf.d/90-skylight-kiosk.conf
SLEEP_TARGETS=(sleep.target suspend.target hibernate.target hybrid-sleep.target)

# Xfce settings: channel, property, type, value
XFCE_SETTINGS=(
    'xfce4-power-manager /xfce4-power-manager/dpms-enabled bool false'
    'xfce4-power-manager /xfce4-power-manager/blank-on-ac int 0'
    'xfce4-power-manager /xfce4-power-manager/logind-handle-lid-switch bool true'
    'xfce4-screensaver /saver/enabled bool false'
    'xfce4-screensaver /lock/enabled bool false'
    'xfce4-notifyd /do-not-disturb bool true'
    'xfce4-session /general/SaveOnExit bool false'
)

if [ "$UNINSTALL" = 1 ]; then
    rm -f "$AUTOSTART" "$MENU"
    rm -rf "$DATA_DIR/skylight-kiosk" "$CONFIG_DIR/skylight-kiosk" "$STATE_DIR"
    if command -v xfconf-query >/dev/null; then
        for s in "${XFCE_SETTINGS[@]}"; do
            read -r channel prop _ <<<"$s"
            xfconf-query -c "$channel" -p "$prop" -r 2>/dev/null || true
        done
    fi
    sudo rm -f "$LIGHTDM_CONF" "$LOGIND_CONF"
    sudo systemctl unmask "${SLEEP_TARGETS[@]}"
    echo "Kiosk removed. Restart the laptop to finish."
    exit 0
fi

[ -n "${DISPLAY:-}" ] || die "Run this in a terminal on the laptop's desktop, not over SSH."
[ "${XDG_SESSION_TYPE:-x11}" != wayland ] || die "This needs an X11 session; the default in Linux Mint Xfce."
command -v xfconf-query >/dev/null || die "This script is written for the Xfce edition of Linux Mint."
[ -f "$HERE/skylight-kiosk.sh" ] || die "skylight-kiosk.sh must be in the same folder as this script."

echo "Installing packages..."
sudo apt-get update
sudo apt-get install -y curl x11-xserver-utils xinput
command -v chromium >/dev/null || command -v google-chrome >/dev/null || sudo apt-get install -y chromium

echo "Installing the kiosk..."
mkdir -p "$DATA_DIR/skylight-kiosk" "$CONFIG_DIR/skylight-kiosk" "$(dirname "$AUTOSTART")" "$(dirname "$MENU")"
install -m 755 "$HERE/skylight-kiosk.sh" "$LAUNCHER"
printf 'URL=%q\nROTATE=%q\nOUTPUT=%q\nTOUCH=%q\n' "$URL" "$ROTATE" "$OUTPUT" "$TOUCH" \
    > "$CONFIG_DIR/skylight-kiosk/config"
cat > "$AUTOSTART" <<DESKTOP
[Desktop Entry]
Type=Application
Name=Skylight Calendar
Comment=Full-screen family calendar
Exec="$LAUNCHER"
Icon=x-office-calendar
Categories=Utility;
Terminal=false
DESKTOP
cp "$AUTOSTART" "$MENU"

echo "Turning off screen blanking, locking and pop-ups..."
for s in "${XFCE_SETTINGS[@]}"; do
    read -r channel prop type value <<<"$s"
    xfconf-query -c "$channel" -p "$prop" -n -t "$type" -s "$value" \
        || echo "Warning: could not set $channel $prop" >&2
done

echo "Turning off sleep, including when the lid is closed..."
sudo mkdir -p "$(dirname "$LOGIND_CONF")"
sudo tee "$LOGIND_CONF" >/dev/null <<LOGIND
[Login]
HandleLidSwitch=ignore
HandleLidSwitchExternalPower=ignore
HandleLidSwitchDocked=ignore
LOGIND
sudo systemctl mask "${SLEEP_TARGETS[@]}"

if [ "$AUTOLOGIN" = 1 ]; then
    echo "Turning on automatic login for $USER..."
    sudo mkdir -p "$(dirname "$LIGHTDM_CONF")"
    sudo tee "$LIGHTDM_CONF" >/dev/null <<LIGHTDM
[Seat:*]
autologin-user=$USER
autologin-user-timeout=0
LIGHTDM
else
    sudo rm -f "$LIGHTDM_CONF"
fi

if ! curl -s -o /dev/null --max-time 5 "$URL"; then
    echo "Warning: no answer from $URL. Check the address and that Home Assistant is running." >&2
fi

echo
echo "Done. Restart the laptop; the calendar opens by itself."
echo "The first time, log in to Home Assistant with the laptop's keyboard and"
echo "tick 'Keep me logged in'."
