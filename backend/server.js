import "dotenv/config";
import app from "./src/app.js";
import { connectDatabase } from "./src/config/db.js";

const port = Number(process.env.PORT) || 5000;

try {
  await connectDatabase();
  app.listen(port, () => console.log(`API listening on port ${port}.`));
} catch (error) {
  console.error("Failed to start API:", error);
  process.exitCode = 1;
}
