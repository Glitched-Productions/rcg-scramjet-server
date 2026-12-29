// The only domains this server connects to. Subdomains are included.
// Add more without editing code: ALLOWED_HOSTS="example.com, example.net"
const GAME_SITES = [
	"y8.com",
	"crazygames.com",
	"silvergames.com",
	"snokido.com",
	"kbhgames.com",
	"newgrounds.com",
	"1001games.com",
	"scratch.mit.edu",
];

// Domains those sites load their own files from.
const GAME_FILES = ["admeen.org", "ngfiles.com", "ungrounded.net"];

export function buildAllowlist(extra = "") {
	const added = extra
		.split(",")
		.map((host) => host.trim().toLowerCase())
		.filter((host) => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host));
	return [...GAME_SITES, ...GAME_FILES, ...added].map(
		(host) => new RegExp(`(^|\\.)${host.replaceAll(".", "\\.")}$`, "i")
	);
}

// "/go/www.y8.com/games?x=1" -> "www.y8.com"
export function hostFromPath(rawUrl) {
	const target = rawUrl.replace(/^\/go\//, "").replace(/^https?:\/+/i, "");
	return target.split(/[/?#]/)[0].toLowerCase();
}

export const isAllowed = (list, host) => list.some((entry) => entry.test(host));
