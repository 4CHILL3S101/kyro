import { createApiClient } from "@mrt_dev/kyro-core";

const client = createApiClient({
  baseURL: "https://jsonplaceholder.typicode.com",
});

async function run() {
  const res = await client.get("/posts/1");
  console.log("RESULT:", res);
}

run();