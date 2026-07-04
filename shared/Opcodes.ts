// Server sends the player's full attribute state (on login and after every change)
export const SMSG_ATTRIBUTE_STATE: uint16 = 0x4B01;

// Client requests a stat increase or decrease
export const CMSG_ATTRIBUTE_CHANGE: uint16 = 0x4B02;

// Client requests a full state resync (sent on PLAYER_ENTERING_WORLD to recover after /reload)
export const CMSG_REQUEST_ATTRIBUTE_STATE: uint16 = 0x4B03;
