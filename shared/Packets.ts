import { SMSG_ATTRIBUTE_STATE, CMSG_ATTRIBUTE_CHANGE, CMSG_REQUEST_ATTRIBUTE_STATE } from './Opcodes';

// SMSG_ATTRIBUTE_STATE - Server → Client
// Sent on login and after every successful attribute change
export class SmsgAttributeState {
    static readonly Opcode: uint16 = SMSG_ATTRIBUTE_STATE;

    pointsLeft: uint8 = 0;
    strength:  uint8 = 0;
    agility:   uint8 = 0;
    stamina:   uint8 = 0;
    intellect: uint8 = 0;
    spirit:    uint8 = 0;

    read(packet: TSPacketRead): void {
        this.pointsLeft = packet.ReadUInt8();
        this.strength   = packet.ReadUInt8();
        this.agility    = packet.ReadUInt8();
        this.stamina    = packet.ReadUInt8();
        this.intellect  = packet.ReadUInt8();
        this.spirit     = packet.ReadUInt8();
    }

    write(): TSPacketWrite {
        return CreateCustomPacket(SmsgAttributeState.Opcode, 6)
            .WriteUInt8(this.pointsLeft)
            .WriteUInt8(this.strength)
            .WriteUInt8(this.agility)
            .WriteUInt8(this.stamina)
            .WriteUInt8(this.intellect)
            .WriteUInt8(this.spirit);
    }
}

// CMSG_ATTRIBUTE_CHANGE - Client → Server
// Sent when the player clicks a + or − button
export class CmsgAttributeChange {
    static readonly Opcode: uint16 = CMSG_ATTRIBUTE_CHANGE;

    /**
     * Which stat to modify:
     *   0 = Strength | 1 = Agility | 2 = Stamina | 3 = Intellect | 4 = Spirit
     */
    statId: uint8 = 0;

    /**
     * Direction of the change.
     *   +1 = spend a point on this stat
     *   -1 = reclaim a point from this stat
     *
     * Any value other than ±1 is rejected by the server as invalid.
     */
    delta: int8 = 0;

    read(packet: TSPacketRead): void {
        this.statId = packet.ReadUInt8();
        this.delta  = packet.ReadInt8();
    }

    write(): TSPacketWrite {
        return CreateCustomPacket(CmsgAttributeChange.Opcode, 2)
            .WriteUInt8(this.statId)
            .WriteInt8(this.delta);
    }
}

// CMSG_REQUEST_ATTRIBUTE_STATE - Client → Server
// Sent on PLAYER_ENTERING_WORLD to resync after a UI reload.
export class CmsgRequestAttributeState {
    static readonly Opcode: uint16 = CMSG_REQUEST_ATTRIBUTE_STATE;

    write(): TSPacketWrite {
        return CreateCustomPacket(CmsgRequestAttributeState.Opcode, 1).WriteInt8(0); // dummy byte to avoid zero-length packet
    }
}
