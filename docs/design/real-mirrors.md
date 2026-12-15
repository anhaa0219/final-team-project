# Real car mirrors

## Why

In the cockpit view the car's own wing mirrors and rear-view mirror were blank grey glass, and three
small "mirror" panels floated along the top of the screen instead. The user wants the car's mirrors
to work like real mirrors.

## What the driver gets

- The left and right wing mirrors and the rear-view mirror inside the cabin show what is behind,
  in the car's own glass.
- They behave like real flat mirrors. The picture is the scene reflected about the glass, seen from
  the driver's eye. Turning the head (mouse, or touch) changes what each mirror shows.
- Each mirror is set the way a driver sets it before driving. The wings look back and a little
  outward, so the car's own side shows at their inner edge. The rear-view mirror looks straight
  out of the back window.
- The panel strip along the top of the screen is gone. The car's mirrors replace it.
- The chase (third-person) view is unchanged.

## How

- `streetCars.ts` lists each model's mirror glass, measured from the model files: its centre, its size
  and the way it faces, in the car frame. This replaces the old `wingMirror` camera point. The sedan
  has no separate right glass, so its right mirror copies the left one.
- `carLayout.ts` aims each mirror for the driver's resting eye. The aimed normal bisects
  "eye → glass" and the aim direction (law of reflection).
- `mirrorView.ts` lays a rounded glass shape on the model's glass, framed by the aimed plane. For the
  eye's current position it gives an off-axis frustum. The camera is the eye's mirror image behind
  the glass, looking out through the glass as through a window. So the whole render target lands on
  the glass at full sharpness, and the narrow frustum draws little.
  - The near plane sits 5 cm past the glass, so the mirror housing never shows.
  - Each mirror's uv is flipped left to right.
- `CarMirrors` (cockpit only) redraws one mirror per frame, in turn, like the old strip did.

## Approaches considered

1. **Own off-axis mirror on the model's glass (chosen).** Physically right, moves with the head, sharp,
   and cheap to draw.
2. **three.js `Reflector`.** Tried first. It renders the whole 70° view for each mirror, so a small
   mirror got about 30 pixels of picture, and it costs more.
3. **Fixed cameras textured onto the glass.** Cheaper to compute, but the picture would not change
   when the head turns, so it would not behave like a mirror.
4. **Keep the top strip and add the mirrors.** Shows the same thing twice and costs twice as much.

## Out of scope

Convex (wide-angle) wing mirrors, mirror adjustment by the player, and mirrors in the chase view.
