import List from './pages/List.js';
import Leaderboard from './pages/Leaderboard.js';
import Roulette from './pages/Roulette.js';

export default [
    { path: '/', component: List },
    { path: '/longs-levels', component: List, props: { longList: true } },
    { path: '/leaderboard', component: Leaderboard },
    { path: '/roulette', component: Roulette },
];
