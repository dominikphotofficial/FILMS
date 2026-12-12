// ==========================================================================
// DP FILMS — Firebase Configuration & Central Data Store
// Single Production Project: dominikphotofficial-films ((default) database)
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
export const CMS_BRAND_FOLDER = "cms_brand";
export const SITE_CONTENT_DOCS = ["about", "brand", "contacts", "awards"];
export const ADMIN_EMAIL = "dominikphotofficial.lt@gmail.com";
// Optional hard UID pin; once pinned in Firestore (/adminConfig/owner), both Firestore Rules and Admin UI verify UID match.
export const PINNED_OWNER_UID = "";
export const NOTIFICATION_EMAIL = "info@dominikphotofficial.lt";
export const TRIGGER_EMAIL_FROM = "DP FILMS <films@dominikphotofficial.lt>";

export function isAuthorizedAdminEmail(email) {
  const clean = String(email || "").trim().toLowerCase();
  if (!clean) return false;
  return clean === ADMIN_EMAIL.toLowerCase();
}

export function isAuthorizedAdminUser(user) {
  if (!user || !user.emailVerified) return false;
  if (!isAuthorizedAdminEmail(user.email)) return false;
  if (PINNED_OWNER_UID && user.uid !== PINNED_OWNER_UID) return false;
  return true;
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
