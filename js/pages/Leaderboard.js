
import { fetchLeaderboard } from '../content.js';
import { localize } from '../util.js';

import Spinner from '../components/Spinner.js';

export default {
    components: {
        Spinner,
    },

    data: () => ({
        leaderboard: [],
        loading: true,
        selected: 0,
        err: [],
    }),

    template: `
        <main v-if="loading">
            <Spinner></Spinner>
        </main>

        <main v-else class="page-leaderboard-container">
            <div class="page-leaderboard">
                <div class="error-container">
                    <p class="error" v-if="err.length > 0">
                        Leaderboard may be incorrect. Failed to load:
                        {{ err.join(', ') }}
                    </p>
                </div>

                <div class="board-container">
                    <table class="board">
                        <tr v-for="(ientry, i) in leaderboard" :key="ientry.user">
                            <td class="rank">
                                <p class="type-label-lg">#{{ i + 1 }}</p>
                            </td>

                            <td class="total">
                                <p class="type-label-lg">{{ localize(ientry.total) }}</p>
                            </td>

                            <td class="user" :class="{ 'active': selected == i }">
                                <button @click="selected = i">
                                    <span class="type-label-lg">{{ ientry.user }}</span>
                                </button>
                            </td>
                        </tr>
                    </table>
                </div>

                <div class="player-container" v-if="entry">
                    <div class="player">
                        <h1>#{{ selected + 1 }} {{ entry.user }}</h1>
                        <h3>{{ localize(entry.total) }}</h3>

                        <h2 v-if="entry.verified.length">
                            Regular Levels - Verified ({{ entry.verified.length }})
                        </h2>
                        <table class="table">
                            <tr v-for="(item, i) in entry.verified" :key="i">
                                <td class="rank"><p>#{{ item.rank }}</p></td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="item.link">{{ item.level }}</a>
                                </td>
                                <td class="score"><p>+{{ localize(item.score) }}</p></td>
                            </tr>
                        </table>

                        <h2 v-if="entry.completed.length">
                            Regular Levels - Completed ({{ entry.completed.length }})
                        </h2>
                        <table class="table">
                            <tr v-for="(item, i) in entry.completed" :key="i">
                                <td class="rank"><p>#{{ item.rank }}</p></td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="item.link">{{ item.level }}</a>
                                </td>
                                <td class="score"><p>+{{ localize(item.score) }}</p></td>
                            </tr>
                        </table>

                        <h2 v-if="entry.progressed.length">
                            Regular Levels - Progressed ({{ entry.progressed.length }})
                        </h2>
                        <table class="table">
                            <tr v-for="(item, i) in entry.progressed" :key="i">
                                <td class="rank"><p>#{{ item.rank }}</p></td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="item.link">{{ item.percent }}% {{ item.level }}</a>
                                </td>
                                <td class="score"><p>+{{ localize(item.score) }}</p></td>
                            </tr>
                        </table>

                        <h2 v-if="entry.longVerified.length">
                            Long Levels - Verified ({{ entry.longVerified.length }})
                        </h2>
                        <table class="table">
                            <tr v-for="(item, i) in entry.longVerified" :key="i">
                                <td class="rank"><p>#{{ item.rank }}</p></td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="item.link">{{ item.level }}</a>
                                </td>
                                <td class="score"><p>+{{ localize(item.score) }}</p></td>
                            </tr>
                        </table>

                        <h2 v-if="entry.longCompleted.length">
                            Long Levels - Completed ({{ entry.longCompleted.length }})
                        </h2>
                        <table class="table">
                            <tr v-for="(item, i) in entry.longCompleted" :key="i">
                                <td class="rank"><p>#{{ item.rank }}</p></td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="item.link">{{ item.level }}</a>
                                </td>
                                <td class="score"><p>+{{ localize(item.score) }}</p></td>
                            </tr>
                        </table>

                        <h2 v-if="entry.longProgressed.length">
                            Long Levels - Progressed ({{ entry.longProgressed.length }})
                        </h2>
                        <table class="table">
                            <tr v-for="(item, i) in entry.longProgressed" :key="i">
                                <td class="rank"><p>#{{ item.rank }}</p></td>
                                <td class="level">
                                    <a class="type-label-lg" target="_blank" :href="item.link">{{ item.percent }}% {{ item.level }}</a>
                                </td>
                                <td class="score"><p>+{{ localize(item.score) }}</p></td>
                            </tr>
                        </table>
                    </div>
                </div>
            </div>
        </main>
    `,

    computed: {
        entry() {
            return this.leaderboard[this.selected];
        },
    },

    async mounted() {
        const [leaderboard, err] = await fetchLeaderboard();

        this.leaderboard = leaderboard || [];
        this.err = err || [];
        this.loading = false;
    },

    methods: {
        localize,
    },
};
