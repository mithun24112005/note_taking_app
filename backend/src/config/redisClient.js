import "dotenv/config";
import { createClient } from "redis";

const redisHost = process.env.REDIS_HOST || process.env.REDIS_LINK;
const inferredPort = redisHost?.match(/^redis-(\d+)\./)?.[1];
const redisPort = Number(process.env.REDIS_PORT || inferredPort || 6379);

const redisUrl =
  process.env.REDIS_URL ||
  (redisHost && process.env.REDIS_PASSWORD
    ? `redis://default:${encodeURIComponent(
        process.env.REDIS_PASSWORD,
      )}@${redisHost}:${redisPort}`
    : null);

let client = null;

if (redisUrl) {
  client = createClient({
    url: redisUrl,
    socket: {
      connectTimeout: Number(process.env.REDIS_CONNECT_TIMEOUT_MS || 5000),
      reconnectStrategy: (retries) => {
        if (retries > 5) return false;
        return Math.min(retries * 200, 1500);
      },
    },
  });
}

// Event listeners for connection status
client?.on("error", (err) => {
  console.log("Redis Client Error:", err);
});

client?.on("connect", () => {
  console.log("Connecting to Redis...");
});

client?.on("ready", () => {
  console.log("Redis connected successfully!");
});

// Connect to Redis when the application starts
if (client) {
  client.connect().catch((err) => {
    console.error("Failed to connect to Redis:", err);
  });
} else {
  console.warn(
    "Redis is not configured. Falling back to in-memory rate limiting.",
  );
}

export default client;
