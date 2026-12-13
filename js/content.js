
import { round, score } from './score.js';

const dir = '/data';

/**
 * Fetch a list and all its levels.
 */
async function fetchListFrom(directory, indexName) {
    try {
        const response = await fetch(`${directory}/${indexName}`, {
            cache: 'no-store',
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${indexName}`);
        }

        const paths = await response.json();

        if (!Array.isArray(paths)) {
            throw new Error(`${indexName} must contain an array`);
        }

        return await Promise.all(
            paths.map(async (path, rank) => {
                try {
                    const response = await fetch(
                        `${directory}/${encodeURIComponent(path)}.json`,
                        { cache: 'no-store' }
                    );

                    if (!response.ok) {
                        throw new Error(`HTTP ${response.status}: ${path}`);
                    }

                    const level = await response.json();

                    return [{
                        ...level,
                        path,
                        records: (level.records || []).sort(
                            (a, b) => b.percent - a.percent
                        ),
                    }, null];

                } catch (error) {
                    console.error(
                        `Failed to load level #${rank + 1}: ${path}`,
                        error
                    );

                    return [null, path];
                }
            })
        );

    } catch (error) {
        console.error(`Failed to load ${indexName}`, error);
        return null;
    }
}

/**
 * Fetch the regular levels list.
 */
export async function fetchList() {
    return fetchListFrom(dir, '_list.json');
}

/**
 * Fetch the long levels list.
 */
export async function fetchLongList() {
    return fetchListFrom(
        `${dir}/longlist`,
        '_longlist.json'
    );
}

/**
 * Fetch list editors.
 */
export async function fetchEditors() {
    try {
        const response = await fetch(`${dir}/_editors.json`, {
            cache: 'no-store',
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        return await response.json();

    } catch (error) {
        console.error('Failed to load editors', error);
        return null;
    }
}

/**
 * Build the leaderboard using both lists.
 */
export async function fetchLeaderboard() {
    const [regularList, longList] = await Promise.all([
        fetchList(),
        fetchLongList(),
    ]);

    const scoreMap = {};
    const errs = [];

    /**
     * Get or create a player.
     * Player names are matched case-insensitively.
     */
    function getUser(user) {
        if (!user || typeof user !== 'string') {
            return null;
        }

        const existing = Object.keys(scoreMap).find(
            name => name.toLowerCase() === user.toLowerCase()
        );

        const name = existing || user;

        scoreMap[name] ??= {
            verified: [],
            completed: [],
            progressed: [],
            longVerified: [],
            longCompleted: [],
            longProgressed: [],
        };

        return scoreMap[name];
    }

    /**
     * Process one list.
     */
    function processList(list, isLongList = false) {
        if (!list) {
            errs.push(
                isLongList
                    ? 'Long Levels list failed to load'
                    : 'Regular Levels list failed to load'
            );
            return;
        }

        list.forEach(([level, err], index) => {
            if (err || !level) {
                errs.push(err || `Unknown level ${index + 1}`);
                return;
            }

            const rank = index + 1;

            const verifiedKey = isLongList
                ? 'longVerified'
                : 'verified';

            const completedKey = isLongList
                ? 'longCompleted'
                : 'completed';

            const progressedKey = isLongList
                ? 'longProgressed'
                : 'progressed';

            // Verified levels
            const verifier = getUser(level.verifier);

            if (verifier) {
                verifier[verifiedKey].push({
                    rank,
                    level: level.name,
                    score: score(
                        rank,
                        100,
                        level.percentToQualify
                    ),
                    link: level.verification,
                });
            }

            // Player records
            (level.records || []).forEach(record => {
                const user = getUser(record.user);

                if (!user) return;

                const recordScore = score(
                    rank,
                    record.percent,
                    level.percentToQualify
                );

                if (record.percent === 100) {
                    user[completedKey].push({
                        rank,
                        level: level.name,
                        score: recordScore,
                        link: record.link,
                    });
                } else {
                    user[progressedKey].push({
                        rank,
                        level: level.name,
                        percent: record.percent,
                        score: recordScore,
                        link: record.link,
                    });
                }
            });
        });
    }

    // Process both lists
    processList(regularList);
    processList(longList, true);

    // Calculate final player scores
    const result = Object.entries(scoreMap).map(
        ([user, scores]) => ({
            user,

            total: round(
                Object.values(scores)
                    .flat()
                    .reduce(
                        (sum, item) => sum + item.score,
                        0
                    )
            ),

            ...scores,
        })
    );

    // Sort by total points
    result.sort((a, b) => b.total - a.total);

    return [result, errs];
}
