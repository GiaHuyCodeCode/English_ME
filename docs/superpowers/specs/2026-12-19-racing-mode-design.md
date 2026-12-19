# Racing (Đua xe) — design

Room mode `RACING` (2–4 players), same lobby/room-code/public-list flow as Audition.

## Rules
- One corner per word of the deck (min 5, max 30), track length 1000 m split evenly; gains and losses scale by 8 / corners. Mystery boxes on every second corner except the last. Between corners the vehicles cruise (4 s);
  at each corner a word is asked (one random hint, 9 s window), everyone types at once.
- Judgment per corner: PERFECT (first 40% of window) +40, GOOD +24, MISS −20; combo bonus +4×min(combo−1,5);
  a player can fall at most 100 m behind the baseline. A wrong answer locks input for 1 s (hero shakes).
- Mystery corners (1, 3, 5 on 8 corners): BOOST +30, SLOW_LEADER (−30 to the leader; becomes BOOST if you lead or tie), SHIELD (cancels next miss).
- Terrain by thirds of the track: road (kart), water (boat), sky (plane).
- Ranking by distance; ties share a rank.

## Protocol (server → client)
`race_start`, `race_cruise`, `race_judgment`, `race_wrong`, `race_corner`, `race_end`; reuses
`question_start`, `hint`, `answer_rejected`.

## Code
Backend: `RacingEngine` (pure), `RacingRunner` (ModeRunner), `MatchRunner` delegates by `RoomMode`.
Frontend: `race.ts`, reducer `race` view, `RaceTrack`, `RaceVehicles`, lobby/result reused from Audition.

## Out of scope
Coins/mastery rewards, refined boat/plane art, walking plaza. (Music for races: added, see the chase-cam design.)

## Presentation
- Roblox 3D hero drawn seated and unarmed (`seatedJoints`, `noWeapon`): only the upper body shows, the vehicle hides the legs.
  Driving turns the wheel, rowing pulls the oars in turn, flying leans on the yoke. Weapons only show in the waiting room.
- The road frame stays horizontal; only the road inside scrolls (dashes) while cruising and stops at a corner.
- Each corner stands a striped wall with a chevron just past the leader. A wrong or missed word: the driver shakes their
  head, the vehicle drives straight into the wall, flashes red and is thrown back, then drops behind the others when
  the corner closes (server positions).

## Hybrid track (approved)
- Straights are the side view (as before); each corner is a vertical top-down bend shown while its word is open.
  Racers queue below the bend by position. A right word drifts the vehicle round the bend (it leaves to the right);
  a wrong or missed word drives it straight into the wall at the top, it flashes red and is thrown back.
- Terrain changes happen in the bend: the straight into corner c is road/water/sky by thirds of the corner index
  (`terrainForCorner`); a bend whose next straight differs turns the vehicles into the next kind as they cross a band
  at its foot. Mystery boxes are not drawn in the bend for now.
- Solo: Audition and Racing rooms can be started by one player (status WAITING + ready); a solo run only ends when
  that player leaves or finishes. Duels still need two.
- Corner angle is a per-device choice (`race-angle` in localStorage): from above (default) or from the side. The side
  view keeps the horizontal road and stands the wall across it just past the leader; drift and crash are the same
  effects drawn on the side-view vehicles.

## Chase-cam update
The hybrid track and the `race-angle` choice below are replaced, where WebGL is available, by the long chase-cam map with slow-motion corners and Enter-moment gains: see `2026-12-19-racing-chase-cam-design.md`. The flat views stay as the fallback without WebGL.

Three stages (coast / forest / snow), a driving hero rig, per-corner obstacles and extra effects are described in `2026-12-19-racing-stages-design.md`.
