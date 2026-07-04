# Assignable Attributes

A TSWoW module that lets players spend a small pool of attribute points across the five primary stats (Strength, Agility, Stamina, Intellect, Spirit). It is intended as a reference implementation covering the most common TSWoW patterns in a single self-contained module.

## Features

- **Custom UI** - an Attribute Points panel attached to the right side of the character window.
- **Addon ↔ server communication** - custom packets for state sync and change requests.
- **Server authority** - all point changes are validated server-side; the client never modifies its own state.
- **State synchronisation** - the server pushes a full snapshot on login, on every accepted change, and on UI reload (`/reload`).
- **Persistent storage** - attribute data is stored in the Characters database via the TSWoW ORM and loaded into memory once on server startup for fast O(1) access.
- **Aura-based stat application** - stacking auras apply the stat bonuses in-game and are restored automatically on login.

## Requirements

### Client Extensions patch

This module uses TSWoW Custom Packets, which require the `client-extensions` client patch to be active.  Without it `CreateCustomPacket` is `nil` in the addon environment and a Lua error is thrown on login.

Enable it in `modules/default/datasets/<dataset>/dataset.conf`:

```
# Remove "!client-extensions" from the exclusion list (or add it explicitly):
Client.Patches = ["all","!item-dbc-disabler","!fix-combo-points"]
#                       ↑ change to:
Client.Patches = ["all","client-extensions","!item-dbc-disabler","!fix-combo-points"]
```

Don't forget to rebuild after saving the config.

## How to install

Simply put the content of this repository into the following module directory `modules/kaev-assignable-attributes`

## Project structure

```
shared/
  Opcodes.ts                   - Custom packet opcode constants
  Packets.ts                   - Shared packet read/write classes (SmsgAttributeState, CmsgAttributeChange, CmsgRequestAttributeState)

livescripts/
  AssignableAttributeEntry.ts  - ORM DBEntry (Characters DB table, auto-generated DDL)
  AttributeManager.ts          - Server logic: startup load, login restore, change validation
  livescripts.ts               - Event wiring (OnStartup, OnLogin, OnCreate, OnSave, OnDelete, CustomPacket)

addon/
  addon.ts                     - Entry point: packet handler, PLAYER_ENTERING_WORLD resync
  frames/
    AttributeFrame.ts          - Main window, anchored to CharacterFrame
    StatRow.ts                 - Reusable stat row component (label + value + ±buttons)
```

## Custom packet opcodes

| Opcode | Value | Direction | Purpose |
|---|---|---|---|
| `SMSG_ATTRIBUTE_STATE` | `0x4B01` | Server → Client | Full state snapshot |
| `CMSG_ATTRIBUTE_CHANGE` | `0x4B02` | Client → Server | Request +1 / −1 on a stat |
| `CMSG_REQUEST_ATTRIBUTE_STATE` | `0x4B03` | Client → Server | Resync after `/reload` |

## Extension ideas

Some directions you could take this module further to learn more about TSWoW:

- **Points on level-up** - hook `events.Player.OnLevelChanged` and increment `pointsLeft` by 1 (or more) each time the player gains a level
- **Class/race-based bonuses** - grant different starting pools or per-level amounts depending on the player's class or race
- **Stat caps** - enforce a per-stat maximum (e.g. no more than 5 points in a single stat) so players can't hyper-specialise into one attribute
- **Respec cost** - charge gold or a custom currency when a player moves points from one stat to another and add a confirmation dialog on the client
- **Reset on talent reset** - integrate with the talent reset flow so that reassigning talents also refunds all attribute points
- **Persistence improvements** - store the total points ever earned separately from points spent so you can recalculate the free pool correctly if the grant formula changes in a future patch
- **Admin command** - add a `.attrib reset <player>` GM command that zeroes a player's stats and refunds all points for debugging or support purposes
