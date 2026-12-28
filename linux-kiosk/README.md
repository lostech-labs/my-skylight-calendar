# Linux laptop kiosk

Uses an old laptop as the display for the calendar. The laptop only shows the dashboard; Home Assistant keeps running on your PC, and the two talk over Wi-Fi.

Written for **Linux Mint Xfce** (X11, 64-bit).

## Install

1. Install Linux Mint Xfce and connect it to Wi-Fi. This erases the laptop if you install over Windows.
2. Connect the monitor: HDMI for the picture, USB for touch.
3. Copy this folder to the laptop, open a terminal in it, and run:

   ```sh
   bash install-kiosk.sh --url http://192.168.1.220/dashboard-skylight/family-calendar
   ```

   Use your own dashboard address. For a portrait monitor, use the portrait dashboard's address and add `--rotate left` or `--rotate right`.
4. Restart. Log in to Home Assistant once with the laptop's keyboard and tick **Keep me logged in**. You can then close the lid.

On the PC, delete the `Skylight Calendar` shortcut from the Startup folder (`Win+R`, `shell:startup`), turn off sleep, and reserve Home Assistant's IP address in your router.

## What it does

* Logs in and opens the calendar full screen when the laptop starts, and waits if Home Assistant isn't up yet.
* Uses only the external monitor, rotates it, and lines touch up with it. It does this again if the monitor is switched off and on.
* Turns off sleep, screen blanking, locking and notifications, and ignores the lid.
* Restarts the browser if it crashes.

**Automatic login** means anyone who can reach the laptop can use it. Use a Home Assistant account without administrator rights on it, or pass `--no-autologin`.

## Day to day

| To | Do this |
|---|---|
| Leave the calendar | `Alt+F4` |
| Open it again | **Skylight Calendar** in the app menu |
| Change the address or rotation | Run `install-kiosk.sh` again with all the options you want, then restart |
| Undo it | `bash install-kiosk.sh --uninstall` (resets the Xfce settings it changed to their defaults) |

## Troubleshooting

The log is `~/.local/state/skylight-kiosk/kiosk.log`.

* **Touch lands in the wrong place or does nothing:** run `xinput list`, find the touchscreen, and reinstall with `--touch "part of its name"`.
* **Wrong monitor:** run `xrandr` and reinstall with `--output NAME`, for example `--output HDMI-1`.
* **Upside down:** swap `--rotate left` and `--rotate right`.
* **Still asks for a password at startup:** check **Login Window** settings; a user set there overrides this script.
