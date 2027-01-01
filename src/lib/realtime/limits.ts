/** Samme grense som MAX_PLAYERS i spillmotoren. */
export const MAX_PLAYERS_ONLINE = 60;
/** TV-en sender status minst så ofte. */
export const STATUS_EVERY = 15_000;
/** Korteste tid mellom to statusmeldinger på samme kanal. */
export const STATUS_GAP = 300;
/** Så lenge kan TV-en være stille før mobilen spør. */
export const QUIET_AFTER = 20_000;
/** Så lenge kan TV-en være stille før mobilen sier at kontakten er borte. */
export const LOST_AFTER = 32_000;
/** Så lenge leter mobilen etter et rom før den sier at det ikke finnes. */
export const NOT_FOUND_AFTER = 6_000;
