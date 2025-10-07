// src/firebase/error-emitter.ts
import { EventEmitter } from 'events';

// Use a global symbol to ensure the event emitter is a singleton
const EMITTER_GLOBAL_KEY = Symbol.for('firebase.error.emitter');

interface GlobalWithEmitter {
  [EMITTER_GLOBAL_KEY]?: EventEmitter;
}

const globalWithEmitter = global as GlobalWithEmitter;

if (!globalWithEmitter[EMITTER_GLOBAL_KEY]) {
  globalWithEmitter[EMITTER_GLOBAL_KEY] = new EventEmitter();
}

export const errorEmitter = globalWithEmitter[EMITTER_GLOBAL_KEY]!;
