#!/usr/bin/env bash
# Shows the Home Assistant calendar full screen. Installed by install-kiosk.sh
# and started at every login; you should not need to run this file yourself.
#
# Exit the kiosk: Alt+F4. Restart it: "Skylight Calendar" in the app menu.
# Log file: ~/.local/state/skylight-kiosk/kiosk.log
set -u
export LC_ALL=C

CONFIG="${XDG_CONFIG_HOME:-$HOME/.config}/skylight-kiosk/config"
STATE_DIR="${XDG_STATE_HOME:-$HOME/.local/state}/skylight-kiosk"
PROFILE_DIR="${XDG_DATA_HOME:-$HOME/.local/share}/skylight-kiosk/profile"

URL='' ROTATE=normal OUTPUT='' TOUCH=''
# shellcheck source=/dev/null
. "$CONFIG" || { echo "Missing $CONFIG - run install-kiosk.sh first." >&2; exit 1; }

mkdir -p "$STATE_DIR" "$PROFILE_DIR"
exec >"$STATE_DIR/kiosk.log" 2>&1
log() { echo "$(date '+%F %T') $*"; }

# Only one copy at a time
exec 9>"$STATE_DIR/lock"
flock -n 9 || exit 0

# The monitor to use: the one from the config, else the first external one,
# else the laptop's own panel.
pick_output() {
    local connected
    connected=$(xrandr --query | awk '$2 == "connected" {print $1}')
    if [ -n "$OUTPUT" ] && grep -qxF -- "$OUTPUT" <<<"$connected"; then
        echo "$OUTPUT"
        return
    fi
    grep -vE '^(eDP|LVDS|DSI)' <<<"$connected" | head -n1 | grep . || head -n1 <<<"$connected"
}

# IDs of touchscreens. Touchpads report "dependent" touch, touchscreens "direct".
# With TOUCH set, match on the device name instead.
touch_ids() {
    local id info
    for id in $(xinput list --id-only); do
        info=$(xinput list "$id" 2>/dev/null) || continue
        grep -q 'slave  *pointer' <<<"$info" || continue
        if [ -n "$TOUCH" ]; then
            head -n1 <<<"$info" | grep -qiF -- "$TOUCH" && echo "$id"
        else
            grep -qi 'touch mode: direct' <<<"$info" && echo "$id"
        fi
    done
}

# Use only the chosen monitor, rotate it, and line touch up with it
apply_layout() {
    local target other rotate=$ROTATE id args
    target=$(pick_output)
    [ -n "$target" ] || { log "No monitor detected"; return; }
    # Monitor unplugged or off: keep the laptop's own panel the right way up
    if [[ $target =~ ^(eDP|LVDS|DSI) && $target != "$OUTPUT" ]]; then rotate=normal; fi

    args=(--output "$target" --auto --primary --pos 0x0 --rotate "$rotate")
    for other in $(xrandr --query | awk '$2 ~ /connected$/ {print $1}'); do
        [ "$other" = "$target" ] || args+=(--output "$other" --off)
    done
    log "Display: $target, rotation: $rotate"
    xrandr "${args[@]}" || log "xrandr failed"

    for id in $(touch_ids); do
        log "Touch: $(xinput list --name-only "$id") -> $target"
        xinput map-to-output "$id" "$target" || log "Could not map touch device $id"
    done

    # Never blank the screen
    xset s off -dpms s noblank
}

# Changes when a monitor or touchscreen is plugged in, unplugged or reset
layout_state() {
    cat /sys/class/drm/*/status 2>/dev/null
    xrandr --current
    xinput list --short
}

# A monitor that is switched off and on can lose its rotation and touch mapping
watch_layout() {
    local last now
    last=$(layout_state)
    while sleep 5; do
        now=$(layout_state) || exit 0
        [ "$now" = "$last" ] && continue
        sleep 2   # let the hardware settle
        apply_layout
        last=$(layout_state)
    done
}

BROWSER=$(command -v chromium || command -v google-chrome) || { log "Chromium not found"; exit 1; }

sleep 3   # let the desktop apply its own display settings first
apply_layout
watch_layout 9>&- &
WATCHER=$!
trap 'kill "$WATCHER" 2>/dev/null' EXIT

while xset q >/dev/null 2>&1; do
    # Any HTTP answer means Home Assistant is up
    until curl -s -o /dev/null --max-time 5 "$URL"; do
        xset q >/dev/null 2>&1 || exit 0
        log "Waiting for $URL"
        sleep 5
    done

    log "Starting browser"
    # --password-store=basic: automatic login leaves the keyring locked, and
    # Chromium would otherwise ask for its password at every start.
    if "$BROWSER" \
        --app="$URL" \
        --start-fullscreen \
        --user-data-dir="$PROFILE_DIR" \
        --password-store=basic \
        --no-first-run \
        --no-default-browser-check \
        --hide-crash-restore-bubble \
        --disable-features=Translate \
        --touch-events=enabled \
        --disable-pinch \
        --overscroll-history-navigation=0 9>&-
    then
        log "Browser closed, leaving kiosk"
        exit 0
    fi
    log "Browser crashed, restarting"
    sleep 3
done
