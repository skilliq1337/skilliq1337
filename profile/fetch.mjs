import fs from 'node:fs';
const cfg = JSON.parse(fs.readFileSync('profile/config.json'));
const token = process.env.GITHUB_TOKEN;
if (!token) { console.log('No GITHUB_TOKEN, skipping'); process.exit(0); }
const query = `query($u:String!){user(login:$u){name bio location avatarUrl(size:400) createdAt
followers{totalCount} pullRequests{totalCount} issues{totalCount}
contributionsCollection{totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC,orderBy:{field:PUSHED_AT,direction:DESC}){totalCount
nodes{name url description stargazerCount primaryLanguage{name color} languages(first:10){edges{size node{name color}}}}}}}`;
const res = await fetch('https://api.github.com/graphql', { method: 'POST',
  headers: { Authorization: `bearer ${token}` }, body: JSON.stringify({ query, variables: { u: cfg.username } }) });
const json = await res.json();
if (!json.data?.user) throw new Error(JSON.stringify(json.errors ?? json));
fs.mkdirSync('profile/data', { recursive: true });
fs.writeFileSync('profile/data/github.json', JSON.stringify(json.data.user));
