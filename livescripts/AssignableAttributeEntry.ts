@CharactersTable
export class AssignableAttributeEntry extends DBEntry {
    constructor(player: TSGUID) {
        super();
        this.player = player;
    }

    @DBPrimaryKey
    player: TSGUID = CreateGUID(0, 0);

    @DBField
    pointsLeft: uint8 = 5;

    @DBField
    strength: uint8 = 0;

    @DBField
    agility: uint8 = 0;

    @DBField
    stamina: uint8 = 0;

    @DBField
    intellect: uint8 = 0;

    @DBField
    spirit: uint8 = 0;

    static Get(player: TSPlayer): AssignableAttributeEntry {
        return player.GetObject('AssignableAttributeEntry', LoadDBEntry(new AssignableAttributeEntry(player.GetGUID())));
    }

    static Save(player: TSPlayer) {
        AssignableAttributeEntry.Get(player).Save();
    }

    static Delete(playerGuid: TSNumber<uint64>) {
        const low = playerGuid & 0xFFFFFFFF;
        const high = playerGuid >>> 32;
        const guid = CreateGUID(high, low);
        LoadDBEntry(new AssignableAttributeEntry(guid)).Delete();
    }
}
