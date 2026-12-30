// Browsers keep files for 10 minutes, even after Ctrl+F5 for screens that load later.
// So check every file for a newer version first (unchanged ones are not downloaded again), then start.
import { FILES } from './files.js';

const check = (f) => fetch(f, { cache: 'no-cache' }).then(r => r.arrayBuffer()).catch(() => {});   // offline: use what is stored
const slow = new Promise(r => setTimeout(r, 4000));
Promise.race([Promise.all(FILES.map(check)), slow]).then(() => import('./main.js'));
