import { Room, Coordinates } from "../../types";
import { coordRange } from "../../utils";

export const GraveRoom: Room = {
        id: "grave",
        group: "gikopoi",
        scale: 1,
        size: { x: 10, y: 9 },
        originCoordinates: { x: -1, y: 323 },
        spawnPoint: "spawn",
        backgroundImageUrl: "rooms/grave/background.png",
        objects: [
            { x: 9, y: 3, offset: { x: 459, y: 433 }, url: "../arrow-right.svg" }, // to the gym
        ],
        sit: [],
        blocked: [
            { x:  0, y:  4},
	    { x:  1, y:  4},
	    { x:  2, y:  4},
	    { x:  6, y:  4},
	    { x:  7, y:  4},
	    { x:  8, y:  4},
	    { x:  9, y:  4},
	    { x:  9, y:  5},
	    { x:  9, y:  6},
	    { x:  9, y:  7},
	    { x:  9, y:  8},
        ],
        forbiddenMovements: [],
        doors: {
            spawn: { x: 4, y: 0, direction: "down", target: { roomId: "hell", doorId: "spawn"} },
            gym: { x: 9, y: 2, direction: "left", target: { roomId: "gym", doorId: "bottom"} },
         },
        streamSlotCount: 2,
    };
