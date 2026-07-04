import { setupAttributeFrame, applyAttributeState, attachToCharacterFrame } from './frames/AttributeFrame';
import { SmsgAttributeState, CmsgRequestAttributeState } from '../shared/Packets';

// Build the UI and attach it to the character window
setupAttributeFrame();
attachToCharacterFrame();

// On every PLAYER_ENTERING_WORLD (login AND /reload) ask the server for our current attribute state
const reloadSyncFrame = CreateFrame("Frame", "KaevAttrReloadSync", UIParent);
reloadSyncFrame.RegisterEvent("PLAYER_ENTERING_WORLD");
reloadSyncFrame.SetScript("OnEvent", () => {
    new CmsgRequestAttributeState().write().Send();
});

// Incoming packet: full attribute state from the server
OnCustomPacket(SmsgAttributeState.Opcode, (packet: TSPacketRead) => {
    const state = new SmsgAttributeState();
    state.read(packet);
    applyAttributeState(
        state.pointsLeft,
        state.strength,
        state.agility,
        state.stamina,
        state.intellect,
        state.spirit
    );
});
