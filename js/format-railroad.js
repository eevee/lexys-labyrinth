// Format used by Railroad, the TWS-like repository of Steam replays: https://glander.club/railroad/
// All replays can be downloaded as a JSON via e.g.: https://glander.club/railroad/packs/cc1
import { INPUT_BITS } from './defs.js';
import * as format_base from './format-base.js';

export function parse_solutions(bytes) {
    let str = new TextDecoder('utf-8').decode(bytes);
    let data = JSON.parse(str);

    let ret = {
        ruleset: 'steam-strict',
        levels: [],  // array of Replay
    };

    for (let [i, leveldata] of data.entries()) {
        // XXX this format supports more than one replay per level, but other stuff in LL expects
        // only one at the moment, so we're taking the first one
        // XXX these also give rulesets per-replay which is probably a good idea
        for (let routedata of leveldata.routes) {
            let inputs = [];
            for (let c = 0; c < routedata.moves.Moves.length; c++) {
                let input = 0;
                let ch = routedata.moves.Moves.charAt(c);
                // These guys always function as prefixes
                while (ch === 'p' || ch === 'c' || ch === 's') {
                    if (ch === 'p') {
                        input |= INPUT_BITS.drop;
                    }
                    else if (ch === 'c') {
                        input |= INPUT_BITS.cycle;
                    }
                    else if (ch === 's') {
                        input |= INPUT_BITS.swap;
                    }
                    c += 1;
                    ch = routedata.moves.Moves.charAt(c);
                }

                if (ch === 'u' || ch === '↖' || ch === '↗') {
                    input |= INPUT_BITS.up;
                }
                if (ch === 'd' || ch === '↙' || ch === '↘') {
                    input |= INPUT_BITS.down;
                }
                if (ch === 'l' || ch === '↖' || ch === '↙') {
                    input |= INPUT_BITS.left;
                }
                if (ch === 'r' || ch === '↗' || ch === '↘') {
                    input |= INPUT_BITS.right;
                }
                inputs.push(input);
            }

            // XXX is this the right order??
            let initial_rff = ['north', 'east', 'south', 'west'][routedata.moves['Initial Slide']];
            ret.levels[i] = new format_base.Replay(initial_rff, routedata.moves.Blobmod, inputs);
            break;
        }
    }

    return ret;
}
