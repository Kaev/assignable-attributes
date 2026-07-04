export interface StatRowConfig {
    // The parent frame
    parent: WoWAPI.Frame | null;
    // Name key used to generate unique frame names
    nameKey: string;
    // Label text displayed to the left of the value
    label: string;
    // Y-offset relative to the parent's TOPLEFT anchor
    yOffset: number;
    // Stat index
    statId: number;
    // Called when the user clicks "+"
    onIncrease: (statId: number) => void;
    // Called when the user clicks "−"
    onDecrease: (statId: number) => void;
}

export interface StatRowHandles {
    // FontString whose text is updated when the server sends new state
    valueText: WoWAPI.FontString;
}

export function createStatRow(cfg: StatRowConfig): StatRowHandles {
    const { parent, nameKey, label, yOffset, statId, onIncrease, onDecrease } = cfg;

    if (parent === null) {
        throw new Error("Parent frame is null");
    }

    const labelText = parent.CreateFontString(`KaevAttr_${nameKey}_Label`, "OVERLAY") as WoWAPI.FontString;
    labelText.SetFont("Fonts\\FRIZQT__.TTF", 13);
    labelText.SetSize(100, 18);
    labelText.SetPoint("TOPLEFT", 12, yOffset);
    labelText.SetText(`|cFF000000${label}|r`);

    const valueText = parent.CreateFontString(`KaevAttr_${nameKey}_Value`, "OVERLAY") as WoWAPI.FontString;
    valueText.SetFont("Fonts\\FRIZQT__.TTF", 13);
    valueText.SetSize(28, 18);
    valueText.SetPoint("TOPLEFT", 118, yOffset);
    valueText.SetText("|cFF0000000|r");

    const btnDec = CreateFrame("Button", `KaevAttr_${nameKey}_Dec`, parent) as WoWAPI.Button;
    btnDec.SetSize(18, 18);
    btnDec.SetPoint("TOPLEFT", 145, yOffset + 1);
    btnDec.EnableMouse(true);
    btnDec.SetNormalTexture("Interface/BUTTONS/UI-SpellbookIcon-PrevPage-Up");
    btnDec.SetHighlightTexture("Interface/BUTTONS/UI-Panel-MinimizeButton-Highlight");
    btnDec.SetPushedTexture("Interface/BUTTONS/UI-SpellbookIcon-PrevPage-Down");
    btnDec.SetScript("OnClick", () => onDecrease(statId));

    const btnInc = CreateFrame("Button", `KaevAttr_${nameKey}_Inc`, parent) as WoWAPI.Button;
    btnInc.SetSize(18, 18);
    btnInc.SetPoint("TOPLEFT", 167, yOffset + 1);
    btnInc.EnableMouse(true);
    btnInc.SetNormalTexture("Interface/BUTTONS/UI-SpellbookIcon-NextPage-Up");
    btnInc.SetHighlightTexture("Interface/BUTTONS/UI-Panel-MinimizeButton-Highlight");
    btnInc.SetPushedTexture("Interface/BUTTONS/UI-SpellbookIcon-NextPage-Down");
    btnInc.SetScript("OnClick", () => onIncrease(statId));

    return { valueText };
}
