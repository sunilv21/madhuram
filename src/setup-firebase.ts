import { RequestFirebaseBackendTool } from "firebase-studio";

async function setup() {
  console.log("Configuring Firebase backend and enabling authentication providers...");
  try {
    const result = await RequestFirebaseBackendTool();
    console.log("Firebase setup successful:", result);
    console.log("\nGoogle Sign-In has been enabled. Please try signing in again.");
  } catch (error) {
    console.error("Firebase setup failed:", error);
  }
}

setup();
