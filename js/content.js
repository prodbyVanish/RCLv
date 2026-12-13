
import { round, score } from './score.js';

const dir = '/data';

async function fetchListFrom(directory, indexName) {
    try {
        const response = await fetch(`${directory}/${indexName}`, {
    cache: 'no-store',
});

if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${indexName}`);
}

const paths = await response.json();

        return await Promise.all(
            paths.map(async (path, rank) => {
                try {
                    const response = await fetch(`${directory}/${path}.json`);
                    const level = await response.json();

                    return [{
                        ...level,
                        path,
                        records: (level.records || []).sort(
                            (a, b) => b.percent - a.percent
                        ),
                    }, null];
                } catch {
                    console.error(`Failed to load level #${rank + 1}: ${path}`);
                    return [null, path];
                }
            })
        );
    } catch {
        console.error(`Failed to load ${indexName}`);
        return null;
    }
}

export async function fetchList() {
    return fetchListFrom(dir, '_list.json');
}

export async function fetchLongList() {
    return fetchListFrom(`${dir}/longlist`, '_longlist.json');
}

export async function fetchEditors() {
    try {
        const response = await fetch(`${dir}/_editors.json`);
        return await response.json();
    } catch {
        return null;
    }
}

export async function fetchLeaderboard() {
    const [regularList, longList] = await Promise.all([
        fetchList(),
        fetchLongList(),
    ]);

    const scoreMap = {};
    const errs = [];

    function getUser(user) {
        const existing = Object.keys(scoreMap).find(
            u => u.toLowerCase() === user.toLowerCase()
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

    function processList(list, isLongList = false) {
        if (!list) {
            errs.push(isLongList ? 'Longs Levels list' : 'Regular list');
            return;
        }

        list.forEach(([level, err], index) => {
            if (err || !level) {
                errs.push(err || `Unknown level ${index + 1}`);
                return;
            }

            const rank = index + 1;
            const verifiedKey = isLongList ? 'longVerified' : 'verified';
            const completedKey = isLongList ? 'longCompleted' : 'completed';
            const progressedKey = isLongList ? 'longProgressed' : 'progressed';

            getUser(level.verifier)[verifiedKey].push({
                rank,
                level: level.name,
                score: score(rank, 100, level.percentToQualify),
                link: level.verification,
            });

            level.records.forEach(record => {
                const user = getUser(record.user);

                if (record.percent === 100) {
                    user[completedKey].push({
                        rank,
                        level: level.name,
                        score: score(rank, 100, level.percentToQualify),
                        link: record.link,
                    });
                } else {
                    user[progressedKey].push({
                        rank,
                        level: level.name,
                        percent: record.percent,
                        score: score(rank, record.percent, level.percentToQualify),
                        link: record.link,
                    });
                }
            });
        });
    }

    processList(regularList);
    processList(longList, true);

    const result = Object.entries(scoreMap).map(([user, scores]) => ({
        user,
        total: round(
            Object.values(scores)
                .flat()
                .reduce((sum, item) => sum + item.score, 0)
        ),
        ...scores,
    }));

    return [result.sort((a, b) => b.total - a.total), errs];
}
