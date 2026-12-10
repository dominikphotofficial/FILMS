// ==========================================================================
// DP FILMS — Firebase Configuration & Central Data Store
// ==========================================================================

export const firebaseConfig = {
  apiKey: "AIzaSyAVQrRsnfshJRzvvvIpWvbq5xMaa9PNCcw",
  authDomain: "dominikphotofficial-films.firebaseapp.com",
  projectId: "dominikphotofficial-films",
  storageBucket: "dominikphotofficial-films.firebasestorage.app",
  messagingSenderId: "636850576344",
  appId: "1:636850576344:web:d35487f55d61aeedbdb0ad",
  measurementId: "G-C9VWR6ZEM8",
  firestoreDatabaseId: "(default)"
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
