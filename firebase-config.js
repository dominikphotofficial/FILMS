// ==========================================================================
// DP FILMS — Firebase Configuration & Central Data Store
// Synced with firebase-applet-config.json (including firestoreDatabaseId)
// ==========================================================================

export const firebaseConfig = {
  projectId: "tfp-form",
  appId: "1:542082314917:web:34889b7aa21c7eaed0d34c",
  apiKey: "AIzaSyBxhDy4I4HZnqOAvwWE3JyjYsuy_Tg86xE",
  authDomain: "tfp-form.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-films-b00f9360-b71a-4b64-b576-2d66f5a64921",
  storageBucket: "tfp-form.firebasestorage.app",
  messagingSenderId: "542082314917",
  measurementId: "G-DHC9C90YR2"
};

export const FIRESTORE_COLLECTION = "submissions";
export const STORAGE_FOLDER = "submissions";
export const CMS_STILLS_FOLDER = "cms_stills";
export const ADMIN_EMAIL = "dominikphotofficial.lt@gmail.com";
export const ADMIN_WORKSPACE_DOMAIN = "dominikphotofficial.lt";
export const NOTIFICATION_EMAIL = "info@dominikphotofficial.lt";
export const TRIGGER_EMAIL_FROM = "DP FILMS <films@dominikphotofficial.lt>";

export function isAuthorizedAdminEmail(email) {
  const clean = String(email || "").trim().toLowerCase();
  if (!clean) return false;
  return clean === ADMIN_EMAIL.toLowerCase() || clean.endsWith(`@${ADMIN_WORKSPACE_DOMAIN}`);
}

export const OperationType = {
  CREATE: "create",
  UPDATE: "update",
  DELETE: "delete",
  LIST: "list",
  GET: "get",
  WRITE: "write"
};

export function handleFirestoreError(auth, error, operationType, path) {
  const user = auth?.currentUser || null;
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid || null,
      email: user?.email || null,
      emailVerified: user?.emailVerified ?? null,
      isAnonymous: user?.isAnonymous ?? null,
      tenantId: user?.tenantId || null,
      providerInfo: (user?.providerData || []).map((p) => ({
        providerId: p.providerId || null,
        email: p.email || null
      }))
    },
    operationType,
    path
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
