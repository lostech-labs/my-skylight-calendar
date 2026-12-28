# Epic Style: Picture List

Pictures to generate for the epic style. Send them in any order; each one is useful by itself.

**Style text.** Add this to the end of every prompt so the set matches:

> Painted fantasy book cover in the style of 1980s–90s paperback oil and airbrush art. Dramatic warm key light from the upper left, cool rim light, rich saturated color, visible brushwork, highly detailed armor and fabric. No text, no logo, no border, no watermark.

**Sizes.** Use the largest size the generator offers. JPG or PNG are both fine.

## 1. Map (most important)

The storybook map is only darkened for now, so this makes the biggest difference.

* **Landscape, 16:9:** *High bird’s-eye view of an epic fantasy land as a painted game map. A clearly visible pale winding road runs from a small walled village at the lower left, past a lake with a dragon, over a great stone bridge across a gorge, along a mountain ridge lined with burning beacons, up to a huge glowing citadel at the upper right. Dark forests, snowy peaks, storm clouds at the edges. Keep the bottom fifth of the picture simple.*
* **Portrait, 3:4:** the same text, with the village at the bottom right and the citadel at the top.

The road has to be easy to see, because the players stand on it.

## 2. Weekly bosses (4 pictures, square or portrait)

| Boss | Prompt |
|---|---|
| replaces Sock Goblin | *A hulking goblin warlord in scavenged armor with trophies on his back, swamp and torchlight.* |
| replaces Dust Bunny King | *A towering wraith king made of ash and tattered cloth, hollow glowing eyes, ruined throne room.* |
| replaces Laundry Golem | *A colossal stone golem with glowing cracks and moss, climbing out of a mountainside.* |
| replaces Crumb Kraken | *A sea leviathan with huge tentacles rising around a ship in a violent storm.* |

## 3. More champions (portrait, 2:3)

Start every prompt with *"Waist-up portrait of"*. Leave a little room above the head and keep the face in the upper third, looking toward the viewer.

| Champion | Prompt |
|---|---|
| A frost-born shieldmaiden | *A tall woman with pale braided hair, fur-lined steel armor and a round shield, breath misting, snowy ridge behind her.* |
| A storm-calling knight | *A young woman in blue-steel plate with glowing blue seams, one hand raised with lightning around it, black thunderheads.* |
| A forest ranger | *A woman in a deep green hooded cloak drawing a longbow, sunbeams through giant ancient trees.* |
| A rune scholar | *A dark-skinned woman in layered indigo robes, glowing golden runes circling her open book, ruined library.* |
| A dragon rider | *A woman with cropped red hair in scaled leather armor, a huge bronze dragon’s head just behind her shoulder.* |
| A plate knight | *A dark-skinned man in battered silver plate armor and a torn blue cloak, castle on a cliff at dawn.* |
| A shadow scout | *A lean man in black leather and a hood, two curved daggers, moonlit rooftops and mist.* |
| A mountain smith-lord | *A broad bearded dwarf king with a rune-carved war hammer, forge fire and a hall of pillars.* |
| An ember mage | *A young man in charcoal robes with fire running along his staff, volcano and falling ash.* |
| An elven warden | *A silver-haired elf with a slender glaive and leaf-shaped armor, waterfall city behind.* |

## 4. Stronghold (landscape, 16:9)

*Empty great hall of a mountain fortress seen straight on: stone floor in the lower third, bare back wall, tall window on the left, heavy door on the right, warm torchlight, no people and no furniture.* This would replace the cottage room.

## Adding a champion by hand

1. Save the picture as `www/skylight-quest/art/epic/k_xyz.jpg` (any three letters).
2. Add a line to `CHAMPIONS` in `skylight-quest-card.js`. `face` is the middle of the face and the width of the round portrait, in % of the picture.
