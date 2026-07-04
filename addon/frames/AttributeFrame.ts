import { createStatRow, StatRowHandles } from './StatRow';
import { CmsgAttributeChange } from '../../shared/Packets';

let mainFrame: WoWAPI.Frame | null = null;
let pointsLeftText: WoWAPI.FontString | null = null;
const statRows: StatRowHandles[] = [];

interface StatDef {
    key: string;
    label: string;
}

const STAT_DEFS: StatDef[] = [
    { key: "Strength",  label: "Strength"  },
    { key: "Agility",   label: "Agility"   },
    { key: "Stamina",   label: "Stamina"   },
    { key: "Intellect", label: "Intellect" },
    { key: "Spirit",    label: "Spirit"    },
];

// Send a CMSG_ATTRIBUTE_CHANGE packet to the server when the user clicks + or −
function sendChange(statId: number, delta: number): void {
    const pkt = new CmsgAttributeChange();
    pkt.statId = statId;
    pkt.delta = delta;
    pkt.write().Send();
}

// Build the frame and all child widgets.
// The frame starts hidden; call attachToCharacterFrame() to bind its
// lifetime to the character window.
export function setupAttributeFrame(): void {
    mainFrame = CreateFrame("Frame", "KaevAttributesFrame", UIParent);
    mainFrame.SetSize(200, 220);
    mainFrame.EnableMouse(true);
    mainFrame.SetPoint("CENTER");  // temporary; overwritten by attachToCharacterFrame
    mainFrame.SetBackdrop({
        bgFile: "Interface/AchievementFrame/UI-Achievement-Parchment-Horizontal",
        edgeFile: "Interface/DialogFrame/UI-DialogBox-Border",
        edgeSize: 20,
        insets: { left: 5, right: 5, top: 5, bottom: 5 },
    });
    mainFrame.Hide();

    const titleText = mainFrame.CreateFontString("KaevAttr_Title", "OVERLAY");
    titleText.SetFont("Fonts\\FRIZQT__.TTF", 13);
    titleText.SetPoint("TOP", 0, -12);
    titleText.SetText("|cFF000000Attribute Points|r");

    const availLabel = mainFrame.CreateFontString("KaevAttr_AvailLabel", "OVERLAY");
    availLabel.SetFont("Fonts\\FRIZQT__.TTF", 12);
    availLabel.SetPoint("TOPLEFT", 12, -35);
    availLabel.SetText("|cFF000000Available Points:|r");

    pointsLeftText = mainFrame.CreateFontString("KaevAttr_AvailValue", "OVERLAY");
    pointsLeftText.SetFont("Fonts\\FRIZQT__.TTF", 13);
    pointsLeftText.SetSize(30, 16);
    pointsLeftText.SetPoint("TOPLEFT", 148, -35);
    pointsLeftText.SetText("|cFF0000000|r");

    const divider = mainFrame.CreateTexture("KaevAttr_Divider", "ARTWORK");
    divider.SetTexture("Interface/PVPFrame/UI-PVP-HordeText");
    divider.SetSize(170, 2);
    divider.SetPoint("TOP", 0, -54);
    divider.SetVertexColor(0.4, 0.3, 0.1, 0.6);

    // Create a stat row for each of the 5 stats. The rows contain a label, a value display, and +/− buttons
    STAT_DEFS.forEach((def, index) => {
        const row = createStatRow({
            parent:     mainFrame,
            nameKey:    def.key,
            label:      def.label,
            yOffset:    -62 - index * 28,
            statId:     index,
            onIncrease: (id) => sendChange(id, 1),
            onDecrease: (id) => sendChange(id, -1),
        });
        statRows[index] = row;
    });
}

// Apply a state received from the server.
export function applyAttributeState(
    pointsLeft: uint8,
    strength:   uint8,
    agility:    uint8,
    stamina:    uint8,
    intellect:  uint8,
    spirit:     uint8
): void {
    if (!mainFrame) 
        return;

    if (pointsLeftText) {
        pointsLeftText.SetText(`|cFF000000${pointsLeft}|r`);
    }

    const values = [strength, agility, stamina, intellect, spirit];
    for (let i = 0; i < 5; i++) {
        const row = statRows[i];
        if (row) {
            row.valueText.SetText(`|cFF000000${values[i]}|r`);
        }
    }
}

/**
 * Anchors the panel to the right of CharacterFrame and ties its
 * visibility to the character window's open / close lifecycle
 */
export function attachToCharacterFrame(): void {
    if (!mainFrame) return;

    const charFrame = (_G as any)["CharacterFrame"] as WoWAPI.Frame;
    if (!charFrame) return;

    // Snap the panel flush against the character window's right edge.
    mainFrame.ClearAllPoints();
    mainFrame.SetPoint("TOPLEFT", charFrame, "TOPRIGHT", 4, 0);

    // Mirror CharacterFrame's open / close without replacing its scripts.
    charFrame.HookScript("OnShow", () => { mainFrame!.Show(); });
    charFrame.HookScript("OnHide", () => { mainFrame!.Hide(); });
}
