import { randomBytes } from "crypto";
import pg from "pg";

const { Pool } = pg;

const models = {};
let pool = null;
let schemaPromise = null;
const connectionState = { readyState: 0 };

function poolConfig(connectionString) {
  const config = {
    connectionString,
    max: 5,
    idleTimeoutMillis: 10000,
  };
  if (/sslmode=(require|verify-full|verify-ca)/.test(connectionString)) {
    config.ssl = { rejectUnauthorized: false };
  }
  return config;
}

export async function ensureSchema(activePool) {
  await activePool.query(`
    CREATE TABLE IF NOT EXISTS app_documents (
      collection TEXT NOT NULL,
      id TEXT NOT NULL,
      doc JSONB NOT NULL,
      PRIMARY KEY (collection, id)
    );
    CREATE TABLE IF NOT EXISTS app_files (
      bucket TEXT NOT NULL,
      object_name TEXT NOT NULL,
      content_type TEXT,
      data BYTEA NOT NULL,
      PRIMARY KEY (bucket, object_name)
    );
  `);
}

export async function getPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }
  if (!pool) {
    pool = new Pool(poolConfig(process.env.DATABASE_URL));
  }
  if (!schemaPromise) {
    schemaPromise = ensureSchema(pool);
  }
  await schemaPromise;
  connectionState.readyState = 1;
  return pool;
}

class ObjectId {
  constructor(id) {
    if (id instanceof ObjectId) {
      this.id = id.id;
    } else if (id) {
      this.id = String(id);
    } else {
      this.id = randomBytes(12).toString("hex");
    }
  }

  toString() {
    return this.id;
  }

  toHexString() {
    return this.id;
  }

  equals(other) {
    return idOf(other) === this.id;
  }

  static isValid(id) {
    if (id instanceof ObjectId) return true;
    return typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id);
  }
}

function idOf(value) {
  if (value == null) return "";
  if (value instanceof ObjectId) return value.id;
  if (typeof value === "object" && typeof value.toHexString === "function") {
    return value.toHexString();
  }
  return String(value);
}

function sameId(a, b) {
  return idOf(a) !== "" && idOf(a) === idOf(b);
}

function looksLikeDate(value) {
  return (
    value instanceof Date ||
    (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value))
  );
}

function toTime(value) {
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number" && Number.isFinite(value) && Math.abs(value) > 1e11) {
    return value;
  }
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}T/.test(value)) {
    const time = Date.parse(value);
    return Number.isNaN(time) ? null : time;
  }
  if (typeof value === "string" && /^\d{12,}$/.test(value)) {
    const time = Number(value);
    return Number.isFinite(time) ? time : null;
  }
  return null;
}

function compare(a, b) {
  if (a == null && b == null) return 0;
  if (a == null) return -1;
  if (b == null) return 1;
  const ta = toTime(a);
  const tb = toTime(b);
  if (ta != null && tb != null) return ta - tb;
  if (typeof a === "number" && typeof b === "number") return a - b;
  const na = Number(a);
  const nb = Number(b);
  if (typeof a !== "object" && typeof b !== "object" && !Number.isNaN(na) && !Number.isNaN(nb) && String(a).trim() !== "" && String(b).trim() !== "") {
    return na - nb;
  }
  return String(a).localeCompare(String(b));
}

function equals(a, b) {
  if (a === b) return true;
  if (a == null || b == null) return false;
  if (looksLikeDate(a) || looksLikeDate(b)) {
    const ta = toTime(a);
    const tb = toTime(b);
    if (ta != null && tb != null) return ta === tb;
  }
  if (typeof a === "object" || typeof b === "object") {
    return idOf(a) === idOf(b);
  }
  return String(a) === String(b);
}

function isOperator(value) {
  return (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date) &&
    !(value instanceof ObjectId) &&
    Object.keys(value).some((key) => key.startsWith("$"))
  );
}

function valuesAt(doc, path) {
  const parts = String(path).split(".");
  let current = [doc];
  for (const part of parts) {
    const next = [];
    for (const item of current) {
      if (Array.isArray(item)) {
        for (const entry of item) {
          if (entry != null && typeof entry === "object") next.push(entry[part]);
        }
      } else if (item != null && typeof item === "object") {
        next.push(item[part]);
      }
    }
    current = next;
  }
  return current;
}

function matchExpected(values, expected) {
  if (!isOperator(expected)) {
    return values.some((value) => equals(value, expected));
  }
  let ok = true;
  if (expected.$exists === false) {
    ok = values.every((value) => value === undefined || value === null);
  }
  if (expected.$exists === true) {
    ok = ok && values.some((value) => value !== undefined && value !== null);
  }
  if (Object.prototype.hasOwnProperty.call(expected, "$ne")) {
    ok = ok && values.every((value) => !equals(value, expected.$ne));
  }
  if (expected.$in) {
    ok = ok && values.some((value) => expected.$in.some((item) => equals(value, item)));
  }
  if (Object.prototype.hasOwnProperty.call(expected, "$gt")) {
    ok = ok && values.some((value) => compare(value, expected.$gt) > 0);
  }
  if (Object.prototype.hasOwnProperty.call(expected, "$gte")) {
    ok = ok && values.some((value) => compare(value, expected.$gte) >= 0);
  }
  if (Object.prototype.hasOwnProperty.call(expected, "$lt")) {
    ok = ok && values.some((value) => compare(value, expected.$lt) < 0);
  }
  if (Object.prototype.hasOwnProperty.call(expected, "$lte")) {
    ok = ok && values.some((value) => compare(value, expected.$lte) <= 0);
  }
  if (expected.$regex != null) {
    const re = new RegExp(expected.$regex, expected.$options || "");
    ok = ok && values.some((value) => value != null && re.test(String(value)));
  }
  return ok;
}

function matches(doc, filter) {
  if (!filter || Object.keys(filter).length === 0) return true;
  for (const [key, expected] of Object.entries(filter)) {
    if (key === "$or") {
      if (!expected.some((item) => matches(doc, item))) return false;
      continue;
    }
    if (key === "$and") {
      if (!expected.every((item) => matches(doc, item))) return false;
      continue;
    }
    if (!matchExpected(valuesAt(doc, key), expected)) return false;
  }
  return true;
}

function tagArray(array) {
  const tagged = Array.isArray(array) ? array : [];
  Object.defineProperty(tagged, "id", {
    value(id) {
      return tagged.find((item) => item && sameId(item._id, id)) || null;
    },
    enumerable: false,
    configurable: true,
  });
  return tagged;
}

function tagArrays(value) {
  if (Array.isArray(value)) {
    const tagged = tagArray(value.map((item) => tagArrays(item)));
    return tagged;
  }
  if (value && typeof value === "object" && !(value instanceof Date)) {
    const out = {};
    for (const [key, child] of Object.entries(value)) {
      out[key] = tagArrays(child);
    }
    return out;
  }
  return value;
}

function assignSubIds(value) {
  if (Array.isArray(value)) {
    for (const item of value) {
      if (item && typeof item === "object" && !Array.isArray(item) && !(item instanceof Date)) {
        if (!item._id) item._id = new ObjectId().toString();
        assignSubIds(item);
      }
    }
    return;
  }
  if (value && typeof value === "object" && !(value instanceof Date)) {
    for (const child of Object.values(value)) assignSubIds(child);
  }
}

function cloneDefault(value) {
  if (typeof value === "function") return value();
  if (value && typeof value === "object") return structuredClone(value);
  return value;
}

class Schema {
  constructor(definition = {}, options = {}) {
    this.def = definition;
    this.options = options;
    this._hooks = { save: [] };
  }

  pre(name, fn) {
    if (!this._hooks[name]) this._hooks[name] = [];
    this._hooks[name].push(fn);
    return this;
  }
}

Schema.Types = {
  ObjectId,
  String,
  Number,
  Boolean,
  Date,
  Mixed: Object,
};

function applyField(field, value) {
  if (Array.isArray(field)) {
    return applyField({ type: field }, value);
  }
  if (field instanceof Schema) {
    return applyDef(field, value == null ? {} : value);
  }
  if (field && typeof field === "object" && Object.prototype.hasOwnProperty.call(field, "type")) {
    const type = field.type;
    if (Array.isArray(type)) {
      const sub = type[0];
      const source = Array.isArray(value) ? value : [];
      if (sub === String || sub === Number || sub === Boolean || sub === Date) {
        return tagArray(source.slice());
      }
      return tagArray(source.map((item) => applyField(sub, item ?? {})));
    }
    if (value === undefined && Object.prototype.hasOwnProperty.call(field, "default")) {
      value = cloneDefault(field.default);
    }
    if (type instanceof Schema) return applyField(type, value ?? {});
    return value;
  }
  if (field && typeof field === "object" && !Array.isArray(field)) {
    const source = value && typeof value === "object" && !Array.isArray(value) ? value : {};
    const out = {};
    for (const [key, sub] of Object.entries(field)) {
      const applied = applyField(sub, source[key]);
      if (applied !== undefined) out[key] = applied;
    }
    return out;
  }
  return value;
}

function applyDef(schema, data) {
  const definition = schema.def || schema;
  const options = schema.options || {};
  const source = data && typeof data === "object" ? data : {};
  const out = {};
  for (const [key, field] of Object.entries(definition)) {
    const applied = applyField(field, source[key]);
    if (applied !== undefined) out[key] = applied;
  }
  for (const [key, child] of Object.entries(source)) {
    if (!(key in out)) out[key] = child;
  }
  if (!out._id) out._id = new ObjectId().toString();
  else out._id = idOf(out._id);
  if (options.timestamps) {
    if (!out.createdAt) out.createdAt = new Date();
    if (!out.updatedAt) out.updatedAt = out.createdAt;
  }
  assignSubIds(out);
  return out;
}

function collectionName(modelName) {
  let name = modelName;
  if (/[^aeiou]y$/i.test(name)) name = name.slice(0, -1) + "ies";
  else if (!/s$/i.test(name)) name = `${name}s`;
  return name.toLowerCase();
}

async function loadCollection(name) {
  const activePool = await getPool();
  const result = await activePool.query(
    "SELECT doc FROM app_documents WHERE collection = $1",
    [name]
  );
  return result.rows.map((row) => row.doc);
}

async function upsert(collection, id, doc) {
  const activePool = await getPool();
  await activePool.query(
    `INSERT INTO app_documents (collection, id, doc)
     VALUES ($1, $2, $3::jsonb)
     ON CONFLICT (collection, id)
     DO UPDATE SET doc = EXCLUDED.doc`,
    [collection, String(id), JSON.stringify(doc)]
  );
}

function serialize(value, seen = new WeakSet()) {
  if (value == null || typeof value !== "object") return value;
  if (value instanceof Date) return value.toISOString();
  if (seen.has(value)) return null;
  seen.add(value);
  if (Array.isArray(value)) return value.map((item) => serialize(item, seen));
  const out = {};
  for (const [key, child] of Object.entries(value)) {
    if (typeof child === "function") continue;
    out[key] = serialize(child, seen);
  }
  return out;
}

async function runHooks(doc) {
  const hooks = doc.$model?.schema?._hooks?.save || [];
  for (const hook of hooks) {
    await new Promise((resolve, reject) => {
      let settled = false;
      const next = (err) => {
        if (settled) return;
        settled = true;
        if (err) reject(err);
        else resolve();
      };
      try {
        const result = hook.call(doc, next);
        if (result && typeof result.then === "function") {
          result.then(() => next(), reject);
        }
      } catch (error) {
        reject(error);
      }
    });
  }
}

function attachDoc(data, Model, isNew) {
  Object.defineProperty(data, "$model", {
    value: Model,
    enumerable: false,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(data, "isNew", {
    value: isNew,
    enumerable: false,
    writable: true,
    configurable: true,
  });
  Object.defineProperty(data, "save", {
    enumerable: false,
    configurable: true,
    writable: true,
    value: async function save() {
      await runHooks(data);
      if (data.$model?.schema?.options?.timestamps) {
        data.updatedAt = new Date();
        if (!data.createdAt) data.createdAt = data.updatedAt;
      }
      const stored = serialize(data);
      await upsert(data.$model.collection, stored._id, stored);
      data.isNew = false;
      return data;
    },
  });
  const toPlain = () => serialize(data);
  Object.defineProperty(data, "toObject", {
    enumerable: false,
    configurable: true,
    value: toPlain,
  });
  Object.defineProperty(data, "toJSON", {
    enumerable: false,
    configurable: true,
    value: toPlain,
  });
  return data;
}

function plain(doc) {
  return serialize(doc);
}

function applyPositional(doc, filter, projection) {
  if (!projection || !Object.prototype.hasOwnProperty.call(projection, "rooms.$")) {
    return doc;
  }
  const roomId = filter?.["rooms._id"];
  const copy = plain(doc);
  copy.rooms = (copy.rooms || []).filter((room) => sameId(room._id, roomId));
  return tagArrays(copy);
}

function projectFields(doc, select) {
  if (!select) return doc;
  const fields = String(select).split(/\s+/).filter(Boolean);
  const include = fields.filter((field) => !field.startsWith("-"));
  const exclude = fields.filter((field) => field.startsWith("-")).map((field) => field.slice(1));
  if (include.length === 0) {
    const out = structuredClone(doc);
    for (const field of exclude) unsetPath(out, field);
    return out;
  }
  const out = {};
  if (doc._id !== undefined && !fields.includes("-_id")) out._id = doc._id;
  for (const field of include) {
    if (field === "_id") continue;
    const value = getDirect(doc, field);
    if (value !== undefined) setPath(out, field, value);
  }
  return out;
}

function getDirect(obj, path) {
  let current = obj;
  for (const part of String(path).replace(/^\$/, "").split(".")) {
    if (current == null) return undefined;
    current = current[part];
  }
  return current;
}

function setPath(obj, path, value) {
  const parts = String(path).split(".");
  let current = obj;
  for (let i = 0; i < parts.length - 1; i += 1) {
    if (current[parts[i]] == null || typeof current[parts[i]] !== "object") {
      current[parts[i]] = {};
    }
    current = current[parts[i]];
  }
  current[parts[parts.length - 1]] = value;
}

function unsetPath(obj, path) {
  const parts = String(path).split(".");
  let current = obj;
  for (let i = 0; i < parts.length - 1; i += 1) {
    if (current == null || typeof current !== "object") return;
    current = current[parts[i]];
  }
  if (current && typeof current === "object") delete current[parts[parts.length - 1]];
}

function getAggValue(doc, path) {
  const parts = String(path).split(".");
  let current = doc;
  for (let i = 0; i < parts.length; i += 1) {
    if (current == null) return null;
    if (Array.isArray(current)) {
      return current.map((item) => getAggValue(item, parts.slice(i).join(".")));
    }
    current = current[parts[i]];
  }
  return current;
}

function evalExpr(doc, expr) {
  if (typeof expr === "string" && expr.startsWith("$")) {
    return getAggValue(doc, expr.slice(1));
  }
  if (Array.isArray(expr)) return expr.map((item) => evalExpr(doc, item));
  if (expr && typeof expr === "object" && !(expr instanceof Date)) {
    const keys = Object.keys(expr);
    if (keys.length === 1 && keys[0].startsWith("$")) {
      const op = keys[0];
      const arg = expr[op];
      if (op === "$slice") {
        const arr = evalExpr(doc, arg[0]);
        const count = arg[1];
        if (!Array.isArray(arr)) return [];
        return count < 0 ? arr.slice(count) : arr.slice(0, count);
      }
      if (op === "$ifNull") {
        const value = evalExpr(doc, arg[0]);
        return value == null ? evalExpr(doc, arg[1]) : value;
      }
      if (op === "$sum") {
        const value = evalExpr(doc, arg);
        const list = Array.isArray(value) ? value.flat(Infinity) : [value];
        return list.reduce((sum, item) => sum + (Number(item) || 0), 0);
      }
      if (op === "$literal") return arg;
    }
    const out = {};
    for (const [key, value] of Object.entries(expr)) out[key] = evalExpr(doc, value);
    return out;
  }
  return expr;
}

function findArrayFilter(filters, ident) {
  return (filters || []).find((filter) =>
    Object.keys(filter).some((key) => key === ident || key.startsWith(`${ident}.`))
  );
}

function elementMatches(element, ident, filter) {
  if (!filter) return true;
  for (const [key, expected] of Object.entries(filter)) {
    let rest = null;
    if (key === ident) rest = "";
    else if (key.startsWith(`${ident}.`)) rest = key.slice(ident.length + 1);
    else continue;
    if (rest === "") {
      if (!equals(element, expected)) return false;
    } else if (!matchExpected(valuesAt(element, rest), expected)) {
      return false;
    }
  }
  return true;
}

function collectTargets(root, path, arrayFilters) {
  const parts = path.split(".");
  let nodes = [root];
  for (let i = 0; i < parts.length - 1; i += 1) {
    const part = parts[i];
    const filtered = part.match(/^\$\[(.+)\]$/);
    const next = [];
    for (const node of nodes) {
      if (filtered) {
        if (!Array.isArray(node)) continue;
        const ident = filtered[1];
        const filter = findArrayFilter(arrayFilters, ident);
        for (const element of node) {
          if (elementMatches(element, ident, filter)) next.push(element);
        }
      } else if (node && typeof node === "object") {
        if (node[part] == null) node[part] = {};
        next.push(node[part]);
      }
    }
    nodes = next;
  }
  const key = parts[parts.length - 1];
  return nodes.filter((parent) => parent && typeof parent === "object").map((parent) => ({ parent, key }));
}

function normalizeUpdate(update) {
  const keys = Object.keys(update || {});
  if (keys.some((key) => key.startsWith("$"))) return update;
  return { $set: update };
}

function applyUpdate(doc, update, arrayFilters) {
  const normalized = normalizeUpdate(update);
  for (const [op, spec] of Object.entries(normalized)) {
    if (op === "$set" || op === "$inc" || op === "$push" || op === "$pull") {
      for (const [path, value] of Object.entries(spec)) {
        if (path.includes("$[")) {
          const targets = collectTargets(doc, path, arrayFilters);
          for (const { parent, key } of targets) {
            if (op === "$set") parent[key] = value;
            if (op === "$inc") parent[key] = Number(parent[key] || 0) + Number(value);
            if (op === "$push") {
              if (!Array.isArray(parent[key])) parent[key] = [];
              parent[key].push(value);
              parent[key] = tagArray(parent[key]);
            }
            if (op === "$pull") {
              const list = Array.isArray(parent[key]) ? parent[key] : [];
              parent[key] = tagArray(list.filter((item) => !matches(item, value)));
            }
          }
        } else if (op === "$set") {
          setPath(doc, path, value);
        } else if (op === "$inc") {
          const current = Number(getDirect(doc, path) || 0);
          setPath(doc, path, current + Number(value));
        } else if (op === "$push") {
          const current = getDirect(doc, path);
          const list = Array.isArray(current) ? current : [];
          list.push(value);
          setPath(doc, path, tagArray(list));
        } else if (op === "$pull") {
          const current = getDirect(doc, path);
          const list = Array.isArray(current) ? current : [];
          setPath(
            doc,
            path,
            tagArray(list.filter((item) => !matches(item, value)))
          );
        }
      }
    }
  }
}

async function populateDocs(docs, path, select) {
  const users = await loadCollection("users");
  const byId = new Map(users.map((user) => [idOf(user._id), user]));
  const fields = String(select || "name").split(/\s+/).filter(Boolean);
  const parts = path.split(".");

  function walk(node, index) {
    if (node == null) return;
    if (index === parts.length - 1) {
      if (Array.isArray(node)) {
        node.forEach((item) => walk(item, index));
        return;
      }
      const key = parts[index];
      const user = byId.get(idOf(node[key]));
      if (!user) return;
      const picked = { _id: user._id };
      for (const field of fields) picked[field] = user[field];
      node[key] = picked;
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((item) => walk(item, index));
      return;
    }
    walk(node[parts[index]], index + 1);
  }

  for (const doc of docs) walk(doc, 0);
}

class Query {
  constructor(model, filter, projection, mode) {
    this.model = model;
    this.filter = filter || {};
    this.projection = projection;
    this.mode = mode;
    this._sort = null;
    this._limit = null;
    this._skip = 0;
    this._lean = false;
    this._select = null;
    this._populate = null;
  }

  sort(spec) {
    this._sort = spec;
    return this;
  }

  limit(count) {
    this._limit = count;
    return this;
  }

  skip(count) {
    this._skip = Number(count) || 0;
    return this;
  }

  select(fields) {
    this._select = fields;
    return this;
  }

  lean() {
    this._lean = true;
    return this;
  }

  populate(path, select) {
    this._populate = { path, select };
    return this;
  }

  async exec() {
    const rows = await loadCollection(this.model.collection);
    let docs = rows.filter((row) => matches(row, this.filter));
    if (this._sort) {
      const spec = this._sort;
      docs.sort((a, b) => {
        for (const [key, direction] of Object.entries(spec)) {
          const result = compare(getDirect(a, key), getDirect(b, key));
          if (result !== 0) return result * (direction < 0 ? -1 : 1);
        }
        return 0;
      });
    }
    if (this._skip) docs = docs.slice(this._skip);
    if (this.mode === "one") docs = docs.slice(0, 1);
    else if (this._limit != null) docs = docs.slice(0, this._limit);

    docs = docs.map((row) => applyPositional(structuredClone(row), this.filter, this.projection));
    if (this._populate) {
      await populateDocs(docs, this._populate.path, this._populate.select);
    }
    docs = docs.map((doc) => projectFields(doc, this._select));
    if (!this._lean) {
      docs = docs.map((doc) => attachDoc(tagArrays(doc), this.model, false));
    }
    return this.mode === "one" ? docs[0] || null : docs;
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }
}

class UpdateQuery {
  constructor(modelRef, filter, update, options = {}) {
    this.model = modelRef;
    this.filter = filter || {};
    this.update = update;
    this.options = options;
    this._select = null;
  }

  select(fields) {
    this._select = fields;
    return this;
  }

  async exec() {
    const rows = await loadCollection(this.model.collection);
    const match = rows.find((row) => matches(row, this.filter));
    if (!match) return null;
    const before = structuredClone(match);
    const doc = attachDoc(tagArrays(structuredClone(match)), this.model, false);
    applyUpdate(doc, this.update, this.options.arrayFilters);
    await doc.save();
    const chosen = this.options.new
      ? doc
      : attachDoc(tagArrays(before), this.model, false);
    if (!this._select) return chosen;
    return projectFields(serialize(chosen), this._select);
  }

  then(resolve, reject) {
    return this.exec().then(resolve, reject);
  }
}

function model(name, schema) {
  if (models[name]) return models[name];

  function Model(data = {}) {
    const shaped = tagArrays(applyDef(schema, data));
    return attachDoc(shaped, Model, true);
  }

  Model.modelName = name;
  Model.collection = collectionName(name);
  Model.schema = schema;
  Model.find = (filter, projection) => new Query(Model, filter, projection, "many");
  Model.findOne = (filter, projection) => new Query(Model, filter, projection, "one");
  Model.findById = (id) => new Query(Model, { _id: id }, null, "one");
  Model.countDocuments = async (filter = {}) => {
    const rows = await loadCollection(Model.collection);
    return rows.filter((row) => matches(row, filter)).length;
  };
  Model.create = async (data) => {
    const doc = new Model(data);
    await doc.save();
    return doc;
  };
  Model.deleteOne = async (filter) => {
    const activePool = await getPool();
    const rows = await loadCollection(Model.collection);
    const match = rows.find((row) => matches(row, filter));
    if (!match) return { deletedCount: 0 };
    await activePool.query(
      "DELETE FROM app_documents WHERE collection = $1 AND id = $2",
      [Model.collection, idOf(match._id)]
    );
    return { deletedCount: 1 };
  };
  Model.deleteMany = async (filter = {}) => {
    const activePool = await getPool();
    const rows = await loadCollection(Model.collection);
    const matched = rows.filter((row) => matches(row, filter));
    for (const row of matched) {
      await activePool.query(
        "DELETE FROM app_documents WHERE collection = $1 AND id = $2",
        [Model.collection, idOf(row._id)]
      );
    }
    return { deletedCount: matched.length };
  };
  Model.findByIdAndDelete = async (id) => {
    const existing = await Model.findById(id);
    if (!existing) return null;
    await Model.deleteOne({ _id: id });
    return existing;
  };
  Model.findOneAndUpdate = (filter, update, options = {}) =>
    new UpdateQuery(Model, filter, update, options);
  Model.findByIdAndUpdate = (id, update, options) =>
    Model.findOneAndUpdate({ _id: id }, update, options);
  Model.updateOne = async (filter, update, options = {}) => {
    const updated = await Model.findOneAndUpdate(filter, update, options);
    return { matchedCount: updated ? 1 : 0, modifiedCount: updated ? 1 : 0 };
  };
  Model.aggregate = async (pipeline) => {
    let docs = (await loadCollection(Model.collection)).map((row) => structuredClone(row));
    for (const stage of pipeline || []) {
      if (!stage || Object.keys(stage).length === 0) continue;
      if (stage.$match) {
        docs = docs.filter((doc) => matches(doc, stage.$match));
      } else if (stage.$unwind) {
        const spec = stage.$unwind;
        const path = typeof spec === "string" ? spec : spec.path;
        const preserve = typeof spec === "object" && spec.preserveNullAndEmptyArrays;
        const field = path.replace(/^\$/, "");
        const unwound = [];
        for (const doc of docs) {
          const value = getDirect(doc, field);
          const list = Array.isArray(value) ? value : value == null ? [] : [value];
          if (list.length === 0) {
            if (preserve) {
              const copy = structuredClone(doc);
              setPath(copy, field, null);
              unwound.push(copy);
            }
            continue;
          }
          for (const item of list) {
            const copy = structuredClone(doc);
            setPath(copy, field, item);
            unwound.push(copy);
          }
        }
        docs = unwound;
      } else if (stage.$project) {
        docs = docs.map((doc) => evalExpr(doc, stage.$project));
      } else if (stage.$addFields) {
        docs = docs.map((doc) => {
          const copy = structuredClone(doc);
          for (const [path, expr] of Object.entries(stage.$addFields)) {
            setPath(copy, path, evalExpr(doc, expr));
          }
          return copy;
        });
      } else if (stage.$lookup) {
        const foreign = await loadCollection(stage.$lookup.from);
        docs = docs.map((doc) => {
          const local = getAggValue(doc, stage.$lookup.localField);
          const locals = (Array.isArray(local) ? local.flat(Infinity) : [local]).filter(
            (item) => item != null
          );
          const matched = foreign.filter((row) =>
            locals.some((item) => equals(getDirect(row, stage.$lookup.foreignField), item))
          );
          return { ...doc, [stage.$lookup.as]: matched.map((row) => structuredClone(row)) };
        });
      } else if (stage.$sort) {
        const spec = stage.$sort;
        docs.sort((a, b) => {
          for (const [key, direction] of Object.entries(spec)) {
            const result = compare(getDirect(a, key), getDirect(b, key));
            if (result !== 0) return result * (direction < 0 ? -1 : 1);
          }
          return 0;
        });
      } else if (stage.$skip) {
        docs = docs.slice(stage.$skip);
      } else if (stage.$limit) {
        docs = docs.slice(0, stage.$limit);
      }
    }
    return docs;
  };

  models[name] = Model;
  return Model;
}

const mongoose = {
  Schema,
  model,
  models,
  Types: { ObjectId },
  isValidObjectId: (id) => ObjectId.isValid(idOf(id)) && ObjectId.isValid(String(id instanceof ObjectId ? id.id : id)),
  connect: async () => {
    await getPool();
    return mongoose;
  },
  connection: connectionState,
  connections: [connectionState],
};

mongoose.isValidObjectId = (id) => {
  if (id instanceof ObjectId) return ObjectId.isValid(id.id);
  return ObjectId.isValid(id);
};

export default mongoose;
