import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const CONFIG_PATH = path.join(__dirname, 'config.json');
const OUTPUT_PATH = path.join(__dirname, 'data', 'github.json');

const QUERY = `
query ProfileStats($login: String!) {
  user(login: $login) {
    login
    name
    followers {
      totalCount
    }
    repositories(
      first: 100
      ownerAffiliations: OWNER
      privacy: PUBLIC
      isFork: false
      orderBy: { field: UPDATED_AT, direction: DESC }
    ) {
      totalCount
      nodes {
        name
        stargazerCount
        languages(first: 10, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node {
              name
              color
            }
          }
        }
      }
    }
    pullRequests {
      totalCount
    }
    issues {
      totalCount
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      restrictedContributionsCount
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            date
            contributionCount
            contributionLevel
            weekday
          }
        }
      }
    }
  }
}
`;

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4
};

function computeStreaks(days) {
  let longest = { length: 0, start: null, end: null };
  let run = 0;
  let runStart = null;

  for (const day of days) {
    if (day.count > 0) {
      if (run === 0) runStart = day.date;
      run += 1;
      if (run > longest.length) {
        longest = { length: run, start: runStart, end: day.date };
      }
    } else {
      run = 0;
      runStart = null;
    }
  }

  let current = { length: 0, start: null, end: null };
  if (days.length > 0) {
    let idx = days.length - 1;
    // Allow today to have 0 contributions if yesterday was active.
    if (days[idx].count === 0 && idx > 0 && days[idx - 1].count > 0) {
      idx -= 1;
    }
    if (days[idx].count > 0) {
      const end = days[idx].date;
      let start = end;
      let length = 0;
      while (idx >= 0 && days[idx].count > 0) {
        start = days[idx].date;
        length += 1;
        idx -= 1;
      }
      current = { length, start, end };
    }
  }

  return { current, longest };
}

async function main() {
  const token = process.env.GITHUB_TOKEN?.trim();
  if (!token) {
    console.log('GITHUB_TOKEN is not set; skipping live GitHub fetch and exiting cleanly.');
    return;
  }

  const config = JSON.parse(await fs.readFile(CONFIG_PATH, 'utf8'));
  const username = config.username;

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': `${username}-profile-cards`
    },
    body: JSON.stringify({
      query: QUERY,
      variables: { login: username }
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub GraphQL error ${response.status}: ${text}`);
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(`GitHub GraphQL returned errors: ${JSON.stringify(payload.errors)}`);
  }

  const user = payload.data?.user;
  if (!user) {
    throw new Error(`GitHub user "${username}" not found.`);
  }

  const calendar = user.contributionsCollection.contributionCalendar;
  const weeks = calendar.weeks.map((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVEL_MAP[day.contributionLevel] ?? 0,
      weekday: day.weekday
    }))
  );

  const flatDays = weeks
    .flat()
    .sort((a, b) => a.date.localeCompare(b.date));
  const streaks = computeStreaks(flatDays);

  const repos = user.repositories.nodes ?? [];
  const stars = repos.reduce((sum, repo) => sum + (repo.stargazerCount ?? 0), 0);

  const languageMap = new Map();
  for (const repo of repos) {
    for (const edge of repo.languages?.edges ?? []) {
      const name = edge.node.name;
      const prev = languageMap.get(name) ?? { name, color: edge.node.color || '#E1141A', size: 0 };
      prev.size += edge.size;
      languageMap.set(name, prev);
    }
  }

  const languages = [...languageMap.values()].sort((a, b) => b.size - a.size);
  const totalLangBytes = languages.reduce((sum, item) => sum + item.size, 0);

  const stats = {
    commits:
      (user.contributionsCollection.totalCommitContributions ?? 0) +
      (user.contributionsCollection.restrictedContributionsCount ?? 0),
    prs: Math.max(
      user.pullRequests?.totalCount ?? 0,
      user.contributionsCollection.totalPullRequestContributions ?? 0
    ),
    issues: Math.max(
      user.issues?.totalCount ?? 0,
      user.contributionsCollection.totalIssueContributions ?? 0
    ),
    stars,
    repos: user.repositories.totalCount ?? repos.length,
    followers: user.followers?.totalCount ?? 0
  };

  const result = {
    fetchedAt: new Date().toISOString(),
    username: user.login,
    stats,
    totalContributions: calendar.totalContributions,
    streaks,
    weeks,
    languages: languages.map((lang) => ({
      ...lang,
      percent: totalLangBytes > 0 ? (lang.size / totalLangBytes) * 100 : 0
    }))
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, JSON.stringify(result, null, 2) + '\n', 'utf8');
  console.log(`Saved GitHub data for ${user.login} to ${path.relative(ROOT, OUTPUT_PATH)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
