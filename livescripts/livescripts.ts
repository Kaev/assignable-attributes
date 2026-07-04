import { CmsgAttributeChange, CmsgRequestAttributeState } from '../shared/Packets';
import { onPlayerLogin, onPlayerSave, onPlayerDelete, onPlayerCreate, onServerStartup, handleAttributeChange, sendAttributeState } from './AttributeManager';

export function Main(events: TSEvents) {
    // Load all player attribute data from the DB once at server start
    events.World.OnStartup(() => {
        onServerStartup();
    });

    // Push state to the client on login
    events.Player.OnLogin((player: TSPlayer) => {
        onPlayerLogin(player);
    });

    // Create a default DB entry immediately on character creation
    events.Player.OnCreate((player: TSPlayer) => {
        onPlayerCreate(player);
    });

    // Periodic save tick
    events.Player.OnSave((player: TSPlayer) => {
        onPlayerSave(player);
    });

    // Clean up on character deletion
    events.Player.OnDelete((guid: TSNumber<uint64>) => {
        onPlayerDelete(guid);
    });

    // Receive attribute change requests from the client
    events.CustomPacket.OnReceive(
        CmsgAttributeChange.Opcode,
        (_opcode: TSNumber<uint32>, packet: TSPacketRead, player: TSPlayer) => {
            handleAttributeChange(packet, player);
        }
    );

    // Receive attribute state request sent by the client after a UI reload
    events.CustomPacket.OnReceive(
        CmsgRequestAttributeState.Opcode,
        (_opcode: TSNumber<uint32>, _packet: TSPacketRead, player: TSPlayer) => {
            sendAttributeState(player);
        }
    );
}
