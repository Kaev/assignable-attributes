import { SmsgAttributeState, CmsgAttributeChange } from '../shared/Packets';
import { AssignableAttributeEntry } from './AssignableAttributeEntry';

enum AssignableAttributesStat {
    Strength,
    Agility,
    Stamina,
    Intellect,
    Spirit,
    Count
}

enum AssignableAttributesStatAura {
    Strength = 7464,
    Agility  = 7471,
    Stamina  = 7477,
    Intellect= 7468,
    Spirit   = 7474
}

// We store the players attribute state in memory
const playerData: { [guid: number]: AssignableAttributeEntry } = {};

// Returns the aura ID for a given stat, or 0 if the statId is invalid
function getAuraId(stat: AssignableAttributesStat): uint32 {
    switch (stat) {
        case AssignableAttributesStat.Strength:  return AssignableAttributesStatAura.Strength;
        case AssignableAttributesStat.Agility:   return AssignableAttributesStatAura.Agility;
        case AssignableAttributesStat.Stamina:   return AssignableAttributesStatAura.Stamina;
        case AssignableAttributesStat.Intellect: return AssignableAttributesStatAura.Intellect;
        case AssignableAttributesStat.Spirit:    return AssignableAttributesStatAura.Spirit;
        default:                                 return 0;
    }
}

// Get the current value of a stat from the players data
function getStatValue(data: AssignableAttributeEntry, stat: AssignableAttributesStat): uint8 {
    switch (stat) {
        case AssignableAttributesStat.Strength:  return data.strength;
        case AssignableAttributesStat.Agility:   return data.agility;
        case AssignableAttributesStat.Stamina:   return data.stamina;
        case AssignableAttributesStat.Intellect: return data.intellect;
        case AssignableAttributesStat.Spirit:    return data.spirit;
        default:                                 return 0;
    }
}

// Set the value of a stat in the players data
function setStatValue(data: AssignableAttributeEntry, stat: AssignableAttributesStat, value: uint8): void {
    switch (stat) {
        case AssignableAttributesStat.Strength:  
            data.strength  = value;
            break;
        case AssignableAttributesStat.Agility:   
            data.agility   = value;
            break;
        case AssignableAttributesStat.Stamina:   
            data.stamina   = value;
            break;
        case AssignableAttributesStat.Intellect: 
            data.intellect = value;
            break;
        case AssignableAttributesStat.Spirit:    
            data.spirit    = value;
            break;
    }
}

// Sync the players aura stacks to match the current stat value
function syncAura(player: TSPlayer, stat: AssignableAttributesStat, stacks: uint8): void {
    const auraId = getAuraId(stat);

    if (auraId === 0) 
        return;

    if (stacks === 0) {
        player.RemoveAura(auraId);
        return;
    }

    const aura = player.GetAura(auraId);
    if (aura) {
        aura.SetStackAmount(stacks);
        return;
    }

    const freshAura = player.AddAura(auraId, player);
    if (freshAura && stacks > 1) {
        freshAura.SetStackAmount(stacks);
    }
}

// Load attribute data once on startup
export function onServerStartup(): void {
    const entries = QueryDBEntry(AssignableAttributeEntry, "");
    entries.forEach((entry) => {
        playerData[entry.player.GetCounter()] = entry;
    });
}

// Send the current attribute state to the player
export function sendAttributeState(player: TSPlayer): void {
    const data = playerData[player.GetGUIDLow()];
    if (!data) 
        return;

    const pkt = new SmsgAttributeState();
    pkt.pointsLeft = data.pointsLeft;
    pkt.strength   = data.strength;
    pkt.agility    = data.agility;
    pkt.stamina    = data.stamina;
    pkt.intellect  = data.intellect;
    pkt.spirit     = data.spirit;

    pkt.write().SendToPlayer(player);
}

// Re-apply all stacking auras that reflect the players spent stat points
// Must be called on login because auras do not persist between sessions
function restoreAuras(player: TSPlayer): void {
    const data = playerData[player.GetGUIDLow()];
    if (!data) 
        return;
    for (let stat: AssignableAttributesStat = 0; stat < AssignableAttributesStat.Count; stat++) {
        syncAura(player, stat, getStatValue(data, stat));
    }
}

// Sent the attribute state to the player on login
export function onPlayerLogin(player: TSPlayer): void {
    playerData[player.GetGUIDLow()] = AssignableAttributeEntry.Get(player);
    restoreAuras(player);
    sendAttributeState(player);
}

// Save the players attribute state to the database on periodic save ticks
export function onPlayerSave(player: TSPlayer): void {
    AssignableAttributeEntry.Save(player);
}

// Remove the attribute data from the database when a character is permanently deleted
export function onPlayerDelete(guid: TSNumber<uint64>): void {
    delete playerData[guid & 0xFFFFFFFF];
    AssignableAttributeEntry.Delete(guid);
}

// Create a default DB entry on character creation
export function onPlayerCreate(player: TSPlayer): void {
    const entry = new AssignableAttributeEntry(player.GetGUID());
    playerData[player.GetGUIDLow()] = entry;
    entry.Save();
}

// Handle an attribute change request from the client
export function handleAttributeChange(packet: TSPacketRead, player: TSPlayer): void {
    if (player.IsInCombat()) {
        player.SendBroadcastMessage("You cannot reassign attribute points during combat.");
        return;
    }

    const msg = new CmsgAttributeChange();
    msg.read(packet);

    if (msg.statId >= AssignableAttributesStat.Count)
        return;

    // Don't allow changing more than one point at a time
    if (msg.delta !== 1 && msg.delta !== -1) 
        return;

    const guid = player.GetGUIDLow();
    const data = playerData[guid];
    if (!data) 
        return;

    const current = getStatValue(data, msg.statId);

    if (msg.delta === 1) {
        if (data.pointsLeft <= 0) {
            player.SendBroadcastMessage("You have no attribute points left to assign.");
            return;
        }
        data.pointsLeft--;
        setStatValue(data, msg.statId, current + 1);
    } else {
        if (current <= 0) {
            player.SendBroadcastMessage("No points are assigned to this attribute.");
            return;
        }
        data.pointsLeft++;
        setStatValue(data, msg.statId, current - 1);
    }

    syncAura(player, msg.statId, getStatValue(data, msg.statId));
    sendAttributeState(player);
}
