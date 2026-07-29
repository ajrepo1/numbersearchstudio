import firebaseConfig from '../firebase-applet-config.json';

const PROJECT_ID = firebaseConfig.projectId;
const DATABASE_ID = (firebaseConfig as any).firestoreDatabaseId || '(default)';
const API_KEY = firebaseConfig.apiKey;

const BASE_URL = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/${DATABASE_ID}/documents`;

export function toFirestoreValue(val: any): any {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === 'boolean') return { booleanValue: val };
  if (typeof val === 'number') {
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === 'string') return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map(toFirestoreValue) } };
  }
  if (typeof val === 'object') {
    return { mapValue: { fields: toFirestoreFields(val) } };
  }
  return { stringValue: String(val) };
}

export function toFirestoreFields(obj: any): any {
  const fields: any = {};
  if (!obj) return fields;
  for (const key of Object.keys(obj)) {
    if (obj[key] !== undefined) {
      fields[key] = toFirestoreValue(obj[key]);
    }
  }
  return fields;
}

export function fromFirestoreValue(val: any): any {
  if (!val) return null;
  if ('stringValue' in val) return val.stringValue;
  if ('integerValue' in val) return parseInt(val.integerValue, 10);
  if ('doubleValue' in val) return parseFloat(val.doubleValue);
  if ('booleanValue' in val) return val.booleanValue;
  if ('nullValue' in val) return null;
  if ('timestampValue' in val) return val.timestampValue;
  if ('arrayValue' in val) return (val.arrayValue.values || []).map(fromFirestoreValue);
  if ('mapValue' in val) return fromFirestoreFields(val.mapValue.fields || {});
  return null;
}

export function fromFirestoreFields(fields: any): any {
  const result: any = {};
  if (!fields) return result;
  for (const key of Object.keys(fields)) {
    result[key] = fromFirestoreValue(fields[key]);
  }
  return result;
}

/**
 * Get a single document from Firestore REST API
 */
export async function getFirestoreDoc(collection: string, docId: string): Promise<{ exists: boolean; data?: any; id?: string }> {
  try {
    const res = await fetch(`${BASE_URL}/${collection}/${encodeURIComponent(docId)}?key=${API_KEY}`);
    if (res.status === 404) {
      return { exists: false };
    }
    if (!res.ok) {
      const err = await res.json();
      console.warn(`[firestoreRest] getFirestoreDoc ${collection}/${docId} error:`, err);
      return { exists: false };
    }
    const doc = await res.json();
    const data = fromFirestoreFields(doc.fields);
    return { exists: true, data, id: docId };
  } catch (err) {
    console.warn(`[firestoreRest] getFirestoreDoc ${collection}/${docId} fetch error:`, err);
    return { exists: false };
  }
}

/**
 * Set/update a document in Firestore REST API
 */
export async function setFirestoreDoc(collection: string, docId: string, data: Record<string, any>): Promise<boolean> {
  try {
    const fields = toFirestoreFields(data);
    const res = await fetch(`${BASE_URL}/${collection}/${encodeURIComponent(docId)}?key=${API_KEY}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields })
    });
    if (!res.ok) {
      const err = await res.json();
      console.warn(`[firestoreRest] setFirestoreDoc ${collection}/${docId} error:`, err);
      return false;
    }
    return true;
  } catch (err) {
    console.warn(`[firestoreRest] setFirestoreDoc ${collection}/${docId} fetch error:`, err);
    return false;
  }
}

/**
 * Add a document with auto-generated or specified ID
 */
export async function addFirestoreDoc(collection: string, data: Record<string, any>): Promise<{ success: boolean; id?: string }> {
  try {
    const fields = toFirestoreFields(data);
    const res = await fetch(`${BASE_URL}/${collection}?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields })
    });
    if (!res.ok) {
      const err = await res.json();
      console.warn(`[firestoreRest] addFirestoreDoc ${collection} error:`, err);
      return { success: false };
    }
    const doc = await res.json();
    const parts = doc.name ? doc.name.split('/') : [];
    const id = parts[parts.length - 1];
    return { success: true, id };
  } catch (err) {
    console.warn(`[firestoreRest] addFirestoreDoc ${collection} fetch error:`, err);
    return { success: false };
  }
}

/**
 * Query documents in a collection by field equality or condition
 */
export async function queryFirestoreDocs(collection: string, field: string, op: string = 'EQUAL', value: any): Promise<Array<{ id: string; data: any }>> {
  try {
    const queryBody = {
      structuredQuery: {
        from: [{ collectionId: collection }],
        where: {
          fieldFilter: {
            field: { fieldPath: field },
            op: op,
            value: toFirestoreValue(value)
          }
        }
      }
    };
    const res = await fetch(`${BASE_URL}:runQuery?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(queryBody)
    });
    if (!res.ok) {
      const err = await res.json();
      console.warn(`[firestoreRest] queryFirestoreDocs ${collection} error:`, err);
      return [];
    }
    const results = await res.json();
    const docs: Array<{ id: string; data: any }> = [];
    if (Array.isArray(results)) {
      for (const item of results) {
        if (item.document && item.document.fields) {
          const parts = item.document.name.split('/');
          const docId = parts[parts.length - 1];
          docs.push({
            id: docId,
            data: fromFirestoreFields(item.document.fields)
          });
        }
      }
    }
    return docs;
  } catch (err) {
    console.warn(`[firestoreRest] queryFirestoreDocs ${collection} fetch error:`, err);
    return [];
  }
}

/**
 * List documents in a collection
 */
export async function listFirestoreDocs(collection: string, pageSize: number = 100): Promise<Array<{ id: string; data: any }>> {
  try {
    const res = await fetch(`${BASE_URL}/${collection}?pageSize=${pageSize}&key=${API_KEY}`);
    if (!res.ok) {
      const err = await res.json();
      console.warn(`[firestoreRest] listFirestoreDocs ${collection} error:`, err);
      return [];
    }
    const data = await res.json();
    const docs: Array<{ id: string; data: any }> = [];
    if (Array.isArray(data.documents)) {
      for (const item of data.documents) {
        if (item.fields) {
          const parts = item.name.split('/');
          const docId = parts[parts.length - 1];
          docs.push({
            id: docId,
            data: fromFirestoreFields(item.fields)
          });
        }
      }
    }
    return docs;
  } catch (err) {
    console.warn(`[firestoreRest] listFirestoreDocs ${collection} fetch error:`, err);
    return [];
  }
}

/**
 * Delete a document
 */
export async function deleteFirestoreDoc(collection: string, docId: string): Promise<boolean> {
  try {
    const res = await fetch(`${BASE_URL}/${collection}/${encodeURIComponent(docId)}?key=${API_KEY}`, {
      method: 'DELETE'
    });
    return res.ok;
  } catch (err) {
    console.warn(`[firestoreRest] deleteFirestoreDoc ${collection}/${docId} fetch error:`, err);
    return false;
  }
}
