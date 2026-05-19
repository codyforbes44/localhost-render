export interface StorageProfile {
  cookies: number;
  localStorageKeys: number;
  sessionStorageKeys: number;
  indexedDb: string;
}

export async function getStorageProfile(): Promise<StorageProfile> {
  const cookies = document.cookie ? document.cookie.split(";").filter((c) => c.trim()).length : 0;
  let local = 0;
  let session = 0;
  try { local = window.localStorage.length; } catch { /* ignore */ }
  try { session = window.sessionStorage.length; } catch { /* ignore */ }

  let idb = "Not enumerable";
  try {
    const anyIdb = indexedDB as IDBFactory & { databases?: () => Promise<{ name?: string }[]> };
    if (typeof anyIdb.databases === "function") {
      const dbs = await anyIdb.databases();
      idb = `${dbs.length} database(s)`;
    }
  } catch { /* ignore */ }

  return { cookies, localStorageKeys: local, sessionStorageKeys: session, indexedDb: idb };
}
