// src/breedCount.js
var breedCount = 50;

// src/boards.js
var categories = [
  [246, "\u5BAB\u6597\u5B85\u6597"],
  [747, "\u5973\u9891\u60AC\u7591"],
  [79, "\u5E74\u4EE3"],
  [267, "\u73B0\u8A00\u8111\u6D1E"],
  [253, "\u53E4\u8A00\u8111\u6D1E"],
  [23, "\u79CD\u7530"],
  [24, "\u5FEB\u7A7F"],
  [1139, "\u53E4\u98CE\u4E16\u60C5"],
  [749, "\u9752\u6625\u751C\u5BA0"],
  [750, "\u804C\u573A\u5A5A\u604B"],
  [748, "\u8C6A\u95E8\u603B\u88C1"],
  [1017, "\u6C11\u56FD\u8A00\u60C5"],
  [539, "\u60AC\u7591\u8111\u6D1E"],
  [248, "\u7384\u5E7B\u8A00\u60C5"],
  [745, "\u661F\u5149\u7480\u74A8"],
  [8, "\u79D1\u5E7B\u672B\u4E16"],
  [746, "\u6E38\u620F\u4F53\u80B2"],
  [1015, "\u5973\u9891\u884D\u751F"]
];
var tomatoCategories = Object.fromEntries(categories);
var categoryIds = categories.map(([id]) => id);

// src/fiction.js
var sources = { f: "\u756A\u8304\u5C0F\u8BF4", w: "\u5FAE\u4FE1\u8BFB\u4E66", j: "\u664B\u6C5F\u6587\u5B66\u57CE", q: "QQ \u9605\u8BFB", x: "\u6F47\u6E58\u4E66\u9662" };
var roots = {
  f: "https://fanqienovel.com/page/",
  w: "https://weread.qq.com/web/reader/",
  j: "https://www.jjwxc.net/onebook.php?novelid=",
  q: "https://book.qq.com/book-detail/",
  x: "https://www.xxsy.net/book/"
};
var bookURL = (id) => typeof id === "string" && /^(?:[fjqx]\d{3,23}|w[a-z0-9]{12,42})$/i.test(id) && roots[id[0]] ? roots[id[0]] + id.slice(1) : "";
var rules = {
  \u91CD\u751F: /重生|重活|死后重回|重回[一二三四五六七八九十零\d]|上辈子|前世|上一世|上[一]?辈子|重来一世|再活一世|重获新生回到|带着记忆重来/,
  \u9006\u88AD: /逆袭|翻盘|翻身|打脸|改命|逆天改命|逆风|逆转|逆天翻|发家致富|步步高升|逆改|人上人|一路开挂|逆转命运|暴富|逆袭人生|改写命运|改写结局|从零开始|绝地反击|逆天崛起/,
  \u5927\u5973\u4E3B: /大女主|女强|女帝|女将军|女战神|女王|女帅|女皇|女扮男装|女首富|女将|独美|事业型|事业批|搞事业|女性成长/,
  \u590D\u4EC7: /复仇|报仇|血债|复盘冤案|报血仇|雪恨|讨回公道|满门被|为.*?平反|沉冤/,
  \u5211\u4FA6: /刑侦|缉毒|刑警|公安|警察|女警|犯罪心理|重案组|专案组|警队|法医|凶案|警校|警探|警官|犯罪调查|卧底/,
  \u60AC\u7591: /悬疑|疑案|推理|案件|诡异|侦探|探案|谋杀|破案|凶手|连环杀|凶案|命案|谜团|怪谈|查案|解谜|真凶|失踪案/,
  \u519B\u65C5: /军旅|军人|军婚|军营|军官|军嫂|军医|军媳|特种兵|部队|战士|当兵|军校|团长|军区|战场|战地|战友|海军|空军|军阀/,
  \u6743\u8C0B: /权谋|夺嫡|帝王|朝堂|权臣|皇权|政敌|权倾朝野|朝野|辅政|摄政王/,
  \u5B85\u6597: /宫斗|宅斗|宫闱|侯府|后宫|嫡女|庶女|贵妃|深宅|嫡姐|嫡妹/,
  \u7A7F\u8D8A: /穿越|穿书|穿成|穿到|胎穿|魂穿|今穿古|古穿今|穿进|穿回来|穿来|穿去了|穿回|穿了/,
  \u5FEB\u7A7F: /快穿|穿梭于|各个世界|各个位面|小世界|攻略系统/,
  \u5E74\u4EE3: /年代|[五六七八九]零|知青|下乡|改革开放|民国/,
  \u79CD\u7530: /种田|农家|农女|农门|田园|开荒|农场|种地|经商|赶海|经营美食/,
  \u53E4\u8A00: /古代|古风|古言|古色古香|宅斗|架空历史|侯府|王爷|贵妃|公主|皇帝|殿下|首辅|世子|将军府|丞相/,
  \u73B0\u8A00: /现代言情|现言|近代现代|总裁|娱乐圈|都市情|都市婚|现代婚|豪门|霸总|职场婚恋/,
  \u751C\u5BA0: /甜宠|甜文|甜饼|甜甜|甜蜜|小甜|双向奔赴|双向暗恋|团宠|宠妻|宠文|独宠|宠上天|甜爽|娇宠/,
  \u6821\u56ED: /校园|高中|同桌|校草|高考|校花|大学|青春言情|高中生|学生时代|学霸|学长|学妹/,
  \u4ED9\u4FA0: /修仙|修真|仙侠|玄幻|魔尊|修士|灵根|宗门|师尊|仙尊|天界|渡劫|修炼/,
  \u6CBB\u6108: /治愈|温馨|疗愈|萌宠|治愈系|小狗|猫咪|日常文/,
  \u8F7B\u677E: /轻松|搞笑|沙雕|爆笑|日常欢乐|喜剧|吃瓜|欢喜冤家/
};
var topics = Object.keys(rules);

// cloud/records.js
var identifier = /^[0-9a-f]{32}$/;
var date = (d) => typeof d === "string" && /^(19|20|21)\d\d-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
var text = (s, n, required = false) => typeof s === "string" && s.length <= n && (!required || !!s.trim());
var number = (n) => Number.isInteger(n) && n >= 0 && n <= 999999;
var unique = (a, n) => Array.isArray(a) && a.length <= n && new Set(a).size === a.length;
function validate(r) {
  const { kind, title, date: day2 } = r;
  if (kind === "taste") {
    const validList = (values) => unique(values, topics.length) && values.every((t) => topics.includes(t));
    if (!validList(r.likes) || !validList(r.avoid) || r.likes.some((t) => r.avoid.includes(t))) return;
    if (!["first", "all", ...Object.keys(sources)].includes(r.source) || typeof r.finished !== "boolean") return;
    if (!unique(r.skip, 750) || !r.skip.every((id) => bookURL(id))) return;
    return { likes: r.likes, avoid: r.avoid, source: r.source, finished: r.finished, skip: r.skip };
  }
  if (kind === "prefs") {
    if (!text(r.name, 12, true) || !date(r.since) || r.since > new Date(Date.now() + 288e5).toISOString().slice(0, 10) || !text(r.letter, 1800, true)) return;
    if (!["white", "gold", "cat", "kitten"].includes(r.face)) return;
    if (!unique(r.likes, breedCount) || !r.likes.every((i) => number(i) && i < breedCount)) return;
    return { name: r.name, since: r.since, letter: r.letter, face: r.face, likes: r.likes, dateChosen: true, samples: false };
  }
  if (!date(day2)) return;
  if (kind === "entry") {
    if (!text(r.text, 5e3) || !text(r.location, 90) || !text(r.recipe, 500) || !["", "\u5F00\u5FC3", "\u5E73\u9759", "\u611F\u52A8", "\u75B2\u60EB", "\u96BE\u8FC7"].includes(r.mood)) return;
    if (!Array.isArray(r.photos) || !r.photos.every((p) => typeof p?.id === "string" && identifier.test(p.id)) || !unique(r.photos.map((p) => p.id), 9)) return;
    if (!r.text.trim() && !r.mood && !r.photos.length) return;
    return { date: day2, text: r.text, mood: r.mood, location: r.location, recipe: r.recipe, couple: r.couple === true, photos: r.photos.map((p) => ({ id: p.id, favorite: p.favorite === true })) };
  }
  if (!text(title, 90, true)) return;
  if (kind === "event" && ["\u751F\u65E5", "\u7EAA\u5FF5\u65E5", "\u76F8\u8BC6", "\u7EA6\u4F1A", "\u5176\u4ED6"].includes(r.category))
    return { date: day2, title, category: r.category, repeat: r.repeat === true, couple: r.couple === true };
  if (kind === "book") {
    if (!["\u5F71\u89C6", "\u7EFC\u827A", "\u5C0F\u8BF4", "\u6F2B\u5267"].includes(r.type) || !["\u60F3\u770B", "\u5728\u770B", "\u770B\u5B8C", "\u6401\u7F6E"].includes(r.state)) return;
    if (!number(r.value) || !number(r.total) || r.total && r.total < r.value || !number(r.score) || r.score > 5) return;
    if (!unique(r.tags, 10) || !r.tags.every((t) => text(t, 16, true)) || !text(r.role, 90) || !text(r.text, 5e3)) return;
    const data = { date: day2, title, type: r.type, state: r.state, score: r.score, total: r.total, value: r.value, tags: r.tags, role: r.role, text: r.text };
    if (r.type === "\u5C0F\u8BF4") {
      if (r.fictionId && !bookURL(r.fictionId)) return;
      if (r.author && !text(r.author, 60)) return;
      if (r.fictionId) data.fictionId = r.fictionId;
      if (r.author) data.author = r.author;
    }
    return data;
  }
}
function unpack(row, slot) {
  const result = { ...JSON.parse(row.data), id: row.id, kind: row.kind, rev: row.rev, updated: row.updated, owner: row.owner, readonly: row.owner !== slot };
  if (result.readonly && result.photos) for (const photo of result.photos) photo.favorite = false;
  return result;
}
async function records(path, method, slot, req, { q, fail: fail2, reply: reply2, headers: headers2, read, capsulePhoto: capsulePhoto2 }) {
  const picture = path.match(/^picture\/((?:cap)?[a-f0-9]{32})\/([a-f0-9]{32})$/);
  if (picture) {
    const [, parent, id] = picture;
    if (method === "GET") {
      const row = parent.startsWith("cap") ? await capsulePhoto2(q, slot, parent, id) : await q("SELECT p.photo FROM qy_pictures p JOIN qy_records r ON p.parent=r.id AND p.owner=r.owner WHERE p.id=? AND p.parent=? AND (r.owner=? OR r.shared=1) AND EXISTS (SELECT 1 FROM json_each(r.data,'$.photos') WHERE json_extract(value,'$.id')=p.id)", id, parent, slot).first();
      return row ? new Response(new Uint8Array(row.photo), { headers: { ...headers2, "Content-Type": "image/jpeg" } }) : fail2(404, "missing");
    }
    if (method === "PUT") {
      const size = Number(req.headers.get("Content-Length"));
      if (!Number.isInteger(size) || size < 5 || size > 14e5) return fail2(413, "large");
      if (req.headers.get("Content-Type") !== "image/jpeg") return fail2(415, "invalid");
      const buf = await req.arrayBuffer(), b = new Uint8Array(buf);
      if (b.length !== size || b[0] !== 255 || b[1] !== 216 || b[2] !== 255 || b[size - 2] !== 255 || b[size - 1] !== 217) return fail2(415, "invalid");
      await q("DELETE FROM qy_pictures WHERE staged=1 AND created<?", Date.now() - 864e5).run();
      await q("INSERT OR IGNORE INTO qy_pictures(id,parent,owner,photo,created) SELECT ?,?,?,?,? WHERE (SELECT COUNT(*) FROM qy_pictures WHERE owner=?)<160", id, parent, slot, buf, Date.now(), slot).run();
      return await q("SELECT id FROM qy_pictures WHERE id=? AND parent=? AND owner=?", id, parent, slot).first() ? reply2({ id }) : fail2(409, "photoLimit");
    }
  }
  if (path === "save" && method === "POST") {
    const r = await read();
    const data = validate(r);
    const { id, rev = 0, kind } = r;
    const singleton = kind === "prefs" || kind === "taste";
    if (!data || !number(rev) || typeof id !== "string" || (singleton ? id !== kind + slot : !identifier.test(id))) return fail2(400, "invalid");
    const json = JSON.stringify(data), changed = Date.now();
    const photos = data.photos || [];
    const check = "(SELECT COUNT(*) FROM qy_pictures WHERE owner=? AND parent=? AND id IN (SELECT json_extract(value,'$.id') FROM json_each(?,'$.photos')))=?";
    const args = [slot, id, json, photos.length];
    const returning = " RETURNING id,kind,owner,data,rev,updated";
    const write = rev ? q("UPDATE qy_records SET data=?,shared=?,updated=?,rev=rev+1 WHERE id=? AND owner=? AND rev=? AND kind=? AND " + check + returning, json, data.couple ? 1 : 0, changed, id, slot, rev, kind, ...args) : q("INSERT OR IGNORE INTO qy_records(id,owner,kind,data,shared,updated) SELECT ?,?,?,?,?,? WHERE " + check + returning, id, slot, kind, json, data.couple ? 1 : 0, changed, ...args);
    const row = await write.first();
    if (!row) return fail2(409, "conflict");
    return reply2(unpack(row, slot));
  }
  if (path === "remove" && method === "POST") {
    const { id, rev } = await read();
    if (typeof id !== "string" || !identifier.test(id) || !number(rev)) return fail2(400, "invalid");
    const ok = await q("DELETE FROM qy_records WHERE id=? AND owner=? AND rev=? RETURNING id", id, slot, rev).first();
    return ok ? reply2({ ok: true }) : fail2(409, "conflict");
  }
  if (path === "send" && method === "POST") {
    const { text: note, id } = await read();
    if (!text(note, 800, true) || typeof id !== "string" || !identifier.test(id)) return fail2(400, "invalid");
    await q("INSERT OR IGNORE INTO qy_letters(id,owner,message,created) VALUES (?,?,?,?)", id, slot, note.trim(), Date.now()).run();
    return reply2({ ok: true });
  }
  if (path === "read" && method === "POST") {
    const { ids } = await read();
    if (!unique(ids, 500) || !ids.every((id) => typeof id === "string" && identifier.test(id))) return fail2(400, "invalid");
    await q("UPDATE qy_letters SET opened=? WHERE owner<>? AND opened IS NULL AND id IN (SELECT value FROM json_each(?))", Date.now(), slot, JSON.stringify(ids)).run();
    return reply2({ ok: true });
  }
  if (path === "recall" && method === "POST") {
    const { id } = await read();
    if (typeof id !== "string" || !identifier.test(id)) return fail2(400, "invalid");
    await q("DELETE FROM qy_letters WHERE owner=? AND id=?", slot, id).run();
    return reply2({ ok: true });
  }
  return fail2(404, "missing");
}

// cloud/plans.js
var serverDay = () => new Date(Date.now() + 288e5).toISOString().slice(0, 10);
var day = (s) => typeof s === "string" && /^20\d\d-\d\d-\d\d$/.test(s) && Number.isFinite(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
var capId = /^cap[a-f0-9]{32}$/;
var text2 = (s, n) => typeof s === "string" && s.length <= n;
var categories2 = ["\u7EA6\u4F1A", "\u65C5\u884C", "\u7F8E\u98DF", "\u65E5\u5E38", "\u6210\u957F", "\u5176\u4ED6"];
async function initCapsules(db, q) {
  if (await q("SELECT name FROM sqlite_master WHERE type='table' AND name='qy_capsules'").first()) return;
  await db.batch([
    q("CREATE TABLE IF NOT EXISTS qy_capsules(id TEXT PRIMARY KEY,owner INTEGER NOT NULL,shared INTEGER NOT NULL,title TEXT NOT NULL,day TEXT NOT NULL,created INTEGER NOT NULL,contents TEXT NOT NULL,seen1 INTEGER,seen2 INTEGER)"),
    q("CREATE TRIGGER IF NOT EXISTS cap_create AFTER INSERT ON qy_capsules BEGIN UPDATE qy_pictures SET staged=0 WHERE parent=NEW.id AND owner=NEW.owner AND id IN (SELECT value FROM json_each(NEW.contents,'$.photos')); UPDATE qy_clock SET version=version+1 WHERE id=NEW.owner OR NEW.shared=1; END"),
    q("CREATE TRIGGER IF NOT EXISTS cap_erase AFTER DELETE ON qy_capsules BEGIN DELETE FROM qy_pictures WHERE parent=OLD.id AND owner=OLD.owner; UPDATE qy_clock SET version=version+1 WHERE id=OLD.owner OR OLD.shared=1; END"),
    ...[1, 2].map((n) => q("CREATE TRIGGER IF NOT EXISTS cap_read" + n + " AFTER UPDATE OF seen" + n + " ON qy_capsules BEGIN UPDATE qy_clock SET version=version+1 WHERE id=" + n + "; END"))
  ]);
}
var seen = (slot) => slot === 1 ? "seen1" : "seen2";
function capsules(q, slot, today, id) {
  const col = seen(slot);
  const sql = "SELECT id,owner,shared,title,day,created," + col + " AS opened,CASE WHEN day<=? AND " + col + " IS NOT NULL THEN contents END AS payload FROM qy_capsules WHERE (owner=? OR shared=1)";
  return id ? q(sql + " AND id=?", today, slot, id) : q(sql + " ORDER BY created DESC", today, slot);
}
function describe(r, slot, today) {
  const body = r.payload ? JSON.parse(r.payload) : null;
  return {
    kind: "capsule",
    id: r.id,
    title: r.title,
    date: r.day,
    created: r.created,
    owner: r.owner,
    couple: !!r.shared,
    readonly: r.owner !== slot,
    ready: r.day <= today,
    opened: body ? r.opened : null,
    ...body ? { text: body.text, photos: body.photos.map((id) => ({ id })) } : {}
  };
}
function capsulePhoto(q, slot, parent, id) {
  return q("SELECT p.photo FROM qy_pictures p JOIN qy_capsules c ON c.id=p.parent AND c.owner=p.owner WHERE p.id=? AND c.id=? AND (c.owner=? OR c.shared=1) AND c.day<=? AND c." + seen(slot) + " IS NOT NULL AND p.staged=0 AND p.id IN (SELECT value FROM json_each(c.contents,'$.photos'))", id, parent, slot, serverDay()).first();
}
async function plans(path, slot, { read, q, reply: reply2, fail: fail2 }) {
  const r = await read();
  const { id, rev = 0, title, date: date2 } = r;
  const today = serverDay(), now = Date.now();
  if (typeof id !== "string") return fail2(400, "invalid");
  if (path === "wish" || path === "fulfill") {
    if (!identifier.test(id) || !Number.isSafeInteger(rev) || rev < 0) return fail2(400, "invalid");
    const ret = " RETURNING id,owner,kind,rev,data,updated";
    let row;
    if (path === "fulfill") {
      if (typeof r.done !== "boolean") return fail2(400, "invalid");
      row = await q("UPDATE qy_records SET data=json_set(data,'$.doneOn',?,'$.by',?),updated=?,rev=rev+1 WHERE kind='wish' AND shared=1 AND id=? AND rev=?" + ret, r.done ? today : null, r.done ? slot : null, now, id, rev).first();
    } else {
      if (!text2(title, 60) || !title.trim() || !text2(r.text, 500) || !categories2.includes(r.category) || date2 !== "" && !day(date2)) return fail2(400, "invalid");
      const data = JSON.stringify({ title: title.trim(), category: r.category, text: r.text.trim(), date: date2, couple: true });
      row = rev ? await q("UPDATE qy_records SET data=json_patch(data,?),updated=?,rev=rev+1 WHERE kind='wish' AND id=? AND owner=? AND rev=?" + ret, data, now, id, slot, rev).first() : await q("INSERT OR IGNORE INTO qy_records(id,owner,kind,data,shared,updated) VALUES (?,?,'wish',?,1,?)" + ret, id, slot, data, now).first();
    }
    return row ? reply2(unpack(row, slot)) : fail2(409, "planConflict");
  }
  if (!capId.test(id)) return fail2(400, "invalid");
  if (path === "seal") {
    if (!day(date2) || date2 <= today) return fail2(400, "future");
    if (!text2(title, 60) || !title.trim() || !text2(r.text, 4e3) || !Array.isArray(r.photos) || r.photos.length > 3 || !r.text.trim() && !r.photos.length) return fail2(400, "invalid");
    const ids = r.photos.map((p) => p?.id);
    if (!ids.every((s) => typeof s === "string" && identifier.test(s)) || new Set(ids).size !== ids.length) return fail2(400, "invalid");
    const contents = JSON.stringify({ text: r.text.trim(), photos: ids });
    const result = await q(
      "INSERT OR IGNORE INTO qy_capsules(id,owner,shared,title,day,created,contents) SELECT ?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM qy_pictures WHERE parent=? AND owner=? AND staged=1 AND id IN (SELECT value FROM json_each(?,'$.photos')))=? RETURNING id",
      id,
      slot,
      r.couple === true ? 1 : 0,
      title.trim(),
      date2,
      now,
      contents,
      id,
      slot,
      contents,
      ids.length
    ).first();
    if (!result) return fail2(409, "planConflict");
  } else if (path === "unseal") {
    const col = seen(slot);
    const opened = await q("UPDATE qy_capsules SET " + col + "=? WHERE id=? AND (owner=? OR shared=1) AND day<=? AND " + col + " IS NULL RETURNING id", now, id, slot, today).first();
    if (!opened) {
      const old = await capsules(q, slot, today, id).first();
      if (!old) return fail2(404, "missingCapsule");
      if (!old.payload) return fail2(403, "early");
      return reply2(describe(old, slot, today));
    }
  } else if (path === "discard") {
    const result = await q("DELETE FROM qy_capsules WHERE id=? AND owner=? RETURNING id", id, slot).first();
    return result ? reply2({ ok: true }) : fail2(404, "missingCapsule");
  } else return fail2(404, "missing");
  const item = await capsules(q, slot, today, id).first();
  return item ? reply2(describe(item, slot, today)) : fail2(404, "missingCapsule");
}

// cloud/space.js
var cookie = (sid, age) => "__Host-qyspace=" + sid + "; Secure; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + age;
var digest = async (s) => Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s))), (v) => v.toString(16).padStart(2, "0")).join("");
async function init(db, q, token2) {
  if (await q("SELECT name FROM sqlite_master WHERE type='table' AND name='qy_members'").first()) return;
  await db.batch([
    q("CREATE TABLE IF NOT EXISTS qy_members(slot INTEGER PRIMARY KEY CHECK(slot IN (1,2)), invite TEXT, salt TEXT NOT NULL, verifier TEXT)"),
    q("INSERT OR IGNORE INTO qy_members(slot,invite,salt) VALUES (1,?,?),(2,?,?)", token2(), token2(), token2(), token2()),
    q("CREATE TABLE IF NOT EXISTS qy_logins(sid TEXT PRIMARY KEY,slot INTEGER NOT NULL,expires INTEGER NOT NULL)"),
    q("CREATE TABLE IF NOT EXISTS qy_attempts(key TEXT PRIMARY KEY,n INTEGER,until INTEGER)"),
    q("CREATE TABLE IF NOT EXISTS qy_records(id TEXT PRIMARY KEY,owner INTEGER NOT NULL,kind TEXT NOT NULL,data TEXT NOT NULL,shared INTEGER NOT NULL,updated INTEGER NOT NULL,rev INTEGER NOT NULL DEFAULT 1)"),
    q("CREATE TABLE IF NOT EXISTS qy_pictures(id TEXT PRIMARY KEY,parent TEXT NOT NULL,owner INTEGER NOT NULL,photo BLOB NOT NULL,created INTEGER NOT NULL,staged INTEGER NOT NULL DEFAULT 1)"),
    q("CREATE INDEX IF NOT EXISTS qy_picture_parent ON qy_pictures(parent,owner)"),
    q("CREATE TABLE IF NOT EXISTS qy_letters(id TEXT PRIMARY KEY,owner INTEGER NOT NULL,message TEXT NOT NULL,created INTEGER NOT NULL,opened INTEGER)"),
    q("CREATE TABLE IF NOT EXISTS qy_clock(id INTEGER PRIMARY KEY,version INTEGER NOT NULL)"),
    q("INSERT OR IGNORE INTO qy_clock VALUES (1,0),(2,0)"),
    q("CREATE TRIGGER IF NOT EXISTS qy_lock AFTER UPDATE OF verifier,salt ON qy_members BEGIN DELETE FROM qy_logins WHERE slot=NEW.slot; UPDATE qy_clock SET version=version+1; END"),
    q("CREATE TRIGGER IF NOT EXISTS qy_erase AFTER DELETE ON qy_records BEGIN DELETE FROM qy_pictures WHERE parent=OLD.id AND owner=OLD.owner; END"),
    ...["INSERT", "UPDATE"].map((op) => q("CREATE TRIGGER IF NOT EXISTS qy_attach_" + op + " AFTER " + op + " ON qy_records WHEN NEW.kind='entry' BEGIN DELETE FROM qy_pictures WHERE parent=NEW.id AND owner=NEW.owner AND staged=0 AND id NOT IN (SELECT json_extract(value,'$.id') FROM json_each(NEW.data,'$.photos')); UPDATE qy_pictures SET staged=0 WHERE parent=NEW.id AND owner=NEW.owner AND staged=1 AND id IN (SELECT json_extract(value,'$.id') FROM json_each(NEW.data,'$.photos')); END")),
    // A private edit must not even bump the other reader's refresh counter.
    ...["INSERT", "UPDATE", "DELETE"].map((op) => {
      const row = op === "DELETE" ? "OLD" : "NEW";
      const condition = "id=" + row + ".owner OR " + row + ".shared=1 OR " + row + ".kind='prefs'" + (op === "UPDATE" ? " OR OLD.shared=1" : "");
      return q("CREATE TRIGGER IF NOT EXISTS bump_records_" + op + " AFTER " + op + " ON qy_records BEGIN UPDATE qy_clock SET version=version+1 WHERE " + condition + "; END");
    }),
    ...["INSERT", "UPDATE", "DELETE"].map((op) => q("CREATE TRIGGER IF NOT EXISTS bump_letters_" + op + " AFTER " + op + " ON qy_letters BEGIN UPDATE qy_clock SET version=version+1; END"))
  ]);
}
async function enter({ req, q, token: token2, read, reply: reply2, fail: fail2, now, lifetime: lifetime2 }) {
  const { slot, proof, invite } = await read();
  if (![1, 2].includes(slot) || typeof proof !== "string" || !/^[a-f0-9]{64}$/.test(proof)) return fail2(400, "invalid");
  const key = await digest(slot + "|" + (req.headers.get("CF-Connecting-IP") || "local"));
  await q("DELETE FROM qy_attempts WHERE until<=?", now).run();
  const tries = await q("INSERT INTO qy_attempts VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET n=n+1 WHERE n<8 RETURNING n", key, now + 600).first();
  if (!tries) return fail2(429, "slow");
  const hash = await digest(proof);
  if (invite !== void 0) {
    if (typeof invite !== "string" || !identifier.test(invite)) return fail2(400, "invalid");
    const used = await q("UPDATE qy_members SET verifier=?,invite=NULL WHERE slot=? AND invite=? AND verifier IS NULL RETURNING slot", hash, slot, invite).first();
    if (!used) return fail2(401, "badInvite");
  }
  const sid = token2();
  const login = await q("INSERT INTO qy_logins SELECT ?,slot,? FROM qy_members WHERE slot=? AND verifier=? RETURNING slot", await digest(sid), now + lifetime2, slot, hash).first();
  if (!login) return fail2(401, "badPassword");
  await q("DELETE FROM qy_attempts WHERE key=?", key).run();
  await q("DELETE FROM qy_logins WHERE expires<=?", now).run();
  return reply2({ slot }, 200, cookie(sid, lifetime2));
}
async function space(req, db, path, helpers) {
  const { prepare: prepare2, reply: reply2, fail: fail2, token: token2 } = helpers;
  const q = (sql, ...args) => prepare2(db, sql, ...args);
  const now = Math.floor(Date.now() / 1e3);
  const { method } = req;
  const read = async () => {
    if (Number(req.headers.get("Content-Length")) > 48e3) return {};
    const body = await req.text();
    if (body.length > 48e3) return {};
    try {
      return JSON.parse(body) || {};
    } catch {
      return {};
    }
  };
  const context = { ...helpers, q, req, read, now, db };
  if (path === "status" || path === "enter") {
    await init(db, q, token2);
    await initCapsules(db, q);
  }
  const sid = req.headers.get("Cookie")?.match(/(?:^|;\s*)__Host-qyspace=([0-9a-f]{32})(?:;|$)/)?.[1];
  const key = sid && await digest(sid);
  const slot = key && (await q("SELECT slot FROM qy_logins WHERE sid=? AND expires>?", key, now).first())?.slot;
  if (path === "status" && method === "GET") {
    if (!slot) {
      const salts = (await q("SELECT salt FROM qy_members ORDER BY slot").all()).results.map((item) => item.salt);
      return reply2({ slot: 0, salts });
    }
    const clock = await q("SELECT version FROM qy_clock WHERE id=?", slot).first();
    const today = serverDay();
    const version = clock.version + "." + today;
    if (req.headers.get("X-Qy-Version") === slot + "-" + version) return reply2({ slot, version, unchanged: true });
    const [sealed, items, letters, people] = await db.batch([
      capsules(q, slot, today),
      q("SELECT id,kind,owner,data,rev,updated FROM qy_records WHERE owner=? OR shared=1 ORDER BY updated DESC", slot),
      q("SELECT id,owner,message,created,opened FROM qy_letters ORDER BY created DESC,id DESC"),
      q("SELECT m.slot, m.verifier IS NOT NULL AS active, json_extract(r.data,'$.name') AS name,json_extract(r.data,'$.face') AS face FROM qy_members m LEFT JOIN qy_records r ON r.id='prefs'||m.slot ORDER BY m.slot")
    ]);
    const visible = items.results.map((r) => unpack(r, slot));
    return reply2({ slot, version, today, people: people.results, items: visible.concat(sealed.results.map((r) => describe(r, slot, today))), letters: letters.results });
  }
  if (path === "enter" && method === "POST") return slot ? fail2(409, "changed") : enter(context);
  if (!slot) return fail2(401, "signedOut");
  if (method !== "GET" && req.headers.get("X-Qy-Slot") !== String(slot)) return fail2(409, "changed");
  if (path === "logout" && method === "POST") {
    await q("DELETE FROM qy_logins WHERE sid=?", key).run();
    return reply2({ ok: true }, 200, cookie("", 0));
  }
  if (method === "POST" && ["seal", "unseal", "discard", "wish", "fulfill"].includes(path)) return plans(path, slot, context);
  return records(path, method, slot, req, { ...context, capsulePhoto });
}

// cloud/music.js
var cloud = "https://music.163.com";
var audio = "https://api.audius.co/v1";
var number2 = /^[1-9]\d{0,12}$/;
var slug = /^[A-Za-z0-9]{4,16}$/;
var limited = (value, n = 90) => typeof value === "string" ? value.trim().slice(0, n) : "";
var length = (n) => Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
var clean = (list) => [...new Map(list.filter((t) => t.title && t.artist).map((t) => [t.id, t])).values()];
var compact = (s) => s.normalize("NFKC").toLowerCase().replace(/[\s·•\-–—]+/g, "");
function ranked(songs, query) {
  const q = compact(query), words = query.split(/\s+/).map(compact).filter(Boolean);
  function score(song) {
    const title = compact(song.title), artist = compact(song.artist);
    if (q === title || q === title + artist || q === artist + title) return 0;
    if (q === artist) return 1;
    if (words.length > 1 && words.every((w) => title.includes(w) || artist.includes(w))) return 2;
    return 3;
  }
  return songs.map((song) => ({ song, rank: score(song) })).sort((a, b) => a.rank - b.rank).map((item) => item.song);
}
async function metadata(url, signal) {
  const r = await fetch(url, { signal, redirect: "manual", headers: { Accept: "application/json, text/plain" } });
  if (!r.ok) {
    await r.body?.cancel();
    throw Error("catalog");
  }
  return r.json();
}
async function audius(query, signal) {
  const json = await metadata(audio + "/tracks/search?query=" + encodeURIComponent(query) + "&limit=14", signal);
  if (!Array.isArray(json.data)) throw Error("catalog");
  return clean(json.data.filter((t) => slug.test(t?.id) && t.is_streamable === true && t.is_available !== false && !t.is_stream_gated && !t.is_unlisted && !t.is_delete && t.access?.stream !== false).map((t) => ({
    id: "aud-" + t.id,
    title: limited(t.title),
    artist: limited(t.user?.name),
    duration: length(t.duration)
  })));
}
async function publicSong(id, signal) {
  const r = await fetch(cloud + "/song/media/outer/url?id=" + id + ".mp3", { method: "HEAD", redirect: "manual", signal });
  if (![301, 302, 303, 307, 308].includes(r.status)) return null;
  const url = new URL(r.headers.get("Location"), cloud);
  if (!/^https?:$/.test(url.protocol) || url.port || url.username || url.password || !/^[a-z0-9-]+\.music\.126\.net$/.test(url.hostname) || !url.pathname.endsWith(".mp3")) return null;
  url.protocol = "https:";
  return url.href;
}
async function netease(query, signal) {
  const data = await metadata("https://music.163.com/api/search/get?s=" + encodeURIComponent(query) + "&type=1&limit=20", signal);
  const list = data?.result?.songs;
  if (!Array.isArray(list)) {
    if (data?.result?.songCount === 0) return [];
    throw Error("catalog");
  }
  const songs = clean(list.filter((t) => number2.test(t?.id) && [0, 8].includes(t.fee) && !(t.status < 0)).map((t) => ({
    id: "net-" + t.id,
    title: limited(t.name),
    artist: limited(t.artists?.map((a) => a.name).join(" / ")),
    duration: length(t.duration / 1e3)
  }))).slice(0, 12);
  const ok = await Promise.allSettled(songs.map((t) => publicSong(t.id.slice(4), signal)));
  if (songs.length && ok.every((r) => r.status === "rejected")) throw Error("catalog");
  return songs.filter((_, i) => ok[i].status === "fulfilled" && ok[i].value);
}
var privateHeaders = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" };
async function stream(id, req, fail2) {
  const range = req.headers.get("Range");
  if (range && !/^bytes=(?:\d{1,12}-\d{0,12}|-\d{1,12})$/.test(range)) return fail2(416, "range");
  const r = await fetch(audio + "/tracks/" + id + "/stream", { headers: range ? { Range: range } : {}, method: req.method, redirect: "follow" });
  const type = r.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();
  if (![200, 206].includes(r.status) || !["audio/mpeg", "audio/mp3", "audio/mp4", "audio/aac", "audio/ogg", "audio/x-m4a"].includes(type)) {
    await r.body?.cancel();
    return fail2(r.status === 416 ? 416 : 404, "noTrack");
  }
  const headers2 = new Headers({ ...privateHeaders, "Content-Type": type, "Cross-Origin-Resource-Policy": "same-origin" });
  for (const name of ["Content-Range", "Accept-Ranges", "Content-Length"]) {
    if (r.headers.has(name)) headers2.set(name, r.headers.get(name));
  }
  return new Response(r.body, { status: r.status, headers: headers2 });
}
async function music(req, path, reply2, fail2) {
  if (path === "music/find" && req.method === "POST") {
    if (Number(req.headers.get("Content-Length")) > 512) return fail2(400, "query");
    const q = (await req.text()).trim();
    if (!q || q.length > 72 || /[\u0000-\u001f]/.test(q)) return fail2(400, "query");
    const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 6500);
    try {
      const results = await Promise.allSettled([netease(q, ctrl.signal), audius(q, ctrl.signal)]);
      if (results.every((r) => r.status === "rejected")) return fail2(503, "catalog");
      const songs = ranked(results.flatMap((r) => r.value || []), q);
      return reply2({ songs, partial: results.some((r) => r.status === "rejected") });
    } finally {
      clearTimeout(timer);
    }
  }
  const match = path.match(/^music\/(net|aud)-([A-Za-z0-9]+)$/);
  if (!match || !["GET", "HEAD"].includes(req.method)) return fail2(404, "noTrack");
  const [, source, id] = match;
  if (source === "aud" && slug.test(id)) return stream(id, req, fail2);
  if (source === "net" && number2.test(id)) {
    const href = await publicSong(id, req.signal);
    if (href) return new Response(null, { status: 302, headers: { ...privateHeaders, Location: href } });
  }
  return fail2(404, "noTrack");
}

// cloud/tomato.js
var root = "https://fanqienovel.com";
var rankURL = (id, fresh) => root + "/rank/0_" + (fresh ? 1 : 2) + "_" + id;
var pageURL = (id) => root + "/page/" + id;
function plain(value) {
  return String(value ?? "").replace(/<[^>]{0,240}>/g, " ").replace(/&(?:nbsp|amp|quot|lt|gt|#39);/g, (t) => ({ "&nbsp;": " ", "&amp;": "&", "&quot;": '"', "&lt;": "<", "&gt;": ">", "&#39;": "'" })[t]).replace(/[\u200b-\u200f\ufeff]/g, "").replace(/\s+/g, " ").trim();
}
function excerpt(value) {
  const s = plain(value).replace(/(?:QQ群|读者群|书友群|加群|粉丝群)[：: ]*[\d\s]+.*/g, "").trim();
  if (s.length <= 118) return s;
  const part = Array.from(s).slice(0, 115).join("");
  const end = Math.max(...["\u3002", "\uFF01", "\uFF1F"].map((mark) => part.lastIndexOf(mark)));
  return end >= 65 ? part.slice(0, end + 1) + "\u2026" : part + "\u2026";
}
function state(html) {
  const raw = html.split("window.__INITIAL_STATE__=")[1]?.split("</script>")[0];
  if (!raw) throw Error("Missing public book data");
  return JSON.parse(raw.slice(0, raw.indexOf("};") + 1).replace(/:undefined(?=[,}])/g, ":null"));
}
function rankIds(html) {
  return state(html).rank.book_list.filter((x) => /^\d{15,21}$/.test(x.bookId)).slice(0, 10);
}
function tomatoBook(html, row, category, fresh, day2) {
  const b = state(html).page;
  if (!b.bookName || !b.author || !b.abstract || b.bookId !== row.bookId) return;
  const labels = JSON.parse(b.categoryV2 || "[]");
  const tags = labels.map((t) => t.Name).filter((t) => t && t.length < 16);
  const title = plain(b.bookName), author = plain(b.author), intro = excerpt(b.abstract);
  if (!title || title.length > 90 || !author || author.length > 60 || !intro || /[\ue000-\uf8ff]/.test(title + author + intro)) return;
  const writer = /^\d{3,23}$/.test(b.authorId) ? String(b.authorId) : void 0;
  const item = {
    id: "f" + b.bookId,
    title,
    author,
    intro,
    writer,
    style: tags.slice(0, 9).join(" "),
    day: day2,
    done: b.creationStatus == null ? void 0 : Number(b.creationStatus) === 0,
    words: Number(b.wordNumber) || void 0,
    readers: Number(row.read_count ?? b.readCount) > 0 ? Number(row.read_count ?? b.readCount) : void 0
  };
  if (row.writer) {
    if (writer !== row.writer || !tags.length) return;
    const category2 = labels.find((t) => t.MainCategory)?.Name || tags[0];
    return { ...item, category: category2 };
  }
  if (!Number.isInteger(+row.currentPos) || +row.currentPos < 1) return;
  return { ...item, category: tomatoCategories[category], board: String(category), fresh, rank: Number(row.currentPos) };
}
async function publicHTML(url, signal) {
  const r = await fetch(url, { redirect: "manual", signal, headers: { Accept: "text/html" }, cf: { cacheTtlByStatus: { "200-299": 21600, "400-599": 0 } } });
  if (!r.ok) {
    await r.body?.cancel();
    throw Error("Source unavailable");
  }
  return r.text();
}
async function tomatoFeed(req, path, reply2, fail2, ctx) {
  const match = path.match(/^tomato\/([12])_(\d{1,4})$/);
  if (!match || req.method !== "GET") return fail2(404, "missing");
  const fresh = match[1] === "1", category = Number(match[2]);
  if (!categoryIds.includes(category)) return fail2(404, "missing");
  const cache = globalThis.caches?.default;
  const key = new Request(new URL(req.url).origin + "/wall/tomato/" + match[1] + "_" + category);
  const hit = await cache?.match(key);
  if (hit) return hit;
  const ctrl = new AbortController(), timer = setTimeout(() => ctrl.abort(), 12500);
  try {
    const day2 = new Date(Date.now() + 288e5).toISOString().slice(0, 10);
    const ids = rankIds(await publicHTML(rankURL(category, fresh), ctrl.signal));
    const books = [];
    for (let i = 0; i < ids.length && !ctrl.signal.aborted; i += 4) {
      const group = await Promise.allSettled(ids.slice(i, i + 4).map(async (row) => tomatoBook(await publicHTML(pageURL(row.bookId), ctrl.signal), row, category, fresh, day2)));
      for (const result of group) if (result.value) books.push(result.value);
    }
    if (!books.length) return fail2(503, "source");
    const response = reply2({ books, day: day2, partial: books.length < ids.length });
    response.headers.set("Cache-Control", "public, max-age=900, s-maxage=" + (books.length === ids.length ? 21600 : 1800));
    if (cache && ctx) ctx.waitUntil(cache.put(key, response.clone()).catch(() => {
    }));
    return response;
  } catch {
    return fail2(503, "source");
  } finally {
    clearTimeout(timer);
  }
}

// cloud/wall.js
var lifetime = 30 * 86400;
var maxBytes = 14e5;
var cap = 300;
var token = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (n) => n.toString(16).padStart(2, "0")).join("");
var headers = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'"
};
function reply(data, status = 200, cookie2) {
  return Response.json(data, { status, headers: cookie2 ? { ...headers, "Set-Cookie": cookie2 } : headers });
}
var sessionCookie = (value, age) => "__Host-qywall=" + value + "; Secure; Path=/; HttpOnly; SameSite=Strict; Max-Age=" + age;
var fail = (status, error) => reply({ error }, status);
var prepare = (db, sql, ...args) => args.length ? db.prepare(sql).bind(...args) : db.prepare(sql);
var keyShape = /^[a-f0-9]{32}$/;
async function initialize(db) {
  await db.batch([
    prepare(db, "CREATE TABLE IF NOT EXISTS qy_access (id INTEGER PRIMARY KEY CHECK(id=1), code TEXT NOT NULL)"),
    prepare(db, "INSERT OR IGNORE INTO qy_access(id,code) VALUES(1,?)", token()),
    prepare(db, "CREATE TABLE IF NOT EXISTS qy_sessions (id TEXT PRIMARY KEY, expires INTEGER NOT NULL)"),
    prepare(db, "CREATE TABLE IF NOT EXISTS qy_wall (id TEXT PRIMARY KEY, created INTEGER NOT NULL, photo BLOB NOT NULL)"),
    prepare(db, "CREATE TRIGGER IF NOT EXISTS qy_disconnect AFTER UPDATE OF code ON qy_access BEGIN DELETE FROM qy_sessions; END")
  ]);
}
async function handle(req, db, url, ctx) {
  const path = url.pathname.slice("/wall/".length);
  const { method } = req;
  const origin = req.headers.get("Origin");
  if (origin && origin !== url.origin || req.headers.get("Sec-Fetch-Site") === "cross-site") return fail(403, "origin");
  if (method !== "GET" && !(method === "HEAD" && path.startsWith("music/")) && (origin !== url.origin || req.headers.get("X-Qingyu") !== "wall")) return fail(403, "origin");
  if (path.startsWith("music/")) return music(req, path, reply, fail);
  if (path.startsWith("tomato/")) return tomatoFeed(req, path, reply, fail, ctx);
  if (!db) return path === "status" && method === "GET" ? reply({ configured: false, connected: false }) : fail(503, "unbound");
  if (path.startsWith("space/")) return space(req, db, path.slice(6), { prepare, token, headers, reply, fail, lifetime });
  const now = Math.floor(Date.now() / 1e3);
  const session = req.headers.get("Cookie")?.match(/(?:^|;\s*)__Host-qywall=([0-9a-f]{32})(?:;|$)/)?.[1];
  if (path === "logout" && method === "POST") {
    if (session) await prepare(db, "DELETE FROM qy_sessions WHERE id=?", session).run();
    return reply({ ok: true }, 200, sessionCookie("", 0));
  }
  if (path === "status" || path === "login") {
    const exists = await prepare(db, "SELECT name FROM sqlite_master WHERE type='table' AND name='qy_wall'").first();
    if (!exists) await initialize(db);
  }
  if (path === "login" && method === "POST") {
    const size = Number(req.headers.get("Content-Length"));
    if (size !== 32) return fail(401, "denied");
    const code = await req.text();
    if (!keyShape.test(code) || !await prepare(db, "SELECT id FROM qy_access WHERE id=1 AND code=?", code).first()) return fail(401, "denied");
    const sid = token();
    await db.batch([
      prepare(db, "DELETE FROM qy_sessions WHERE expires<=?", now),
      prepare(db, "INSERT INTO qy_sessions(id,expires) SELECT ?,? FROM qy_access WHERE id=1 AND code=?", sid, now + lifetime, code)
    ]);
    return reply({ ok: true }, 200, sessionCookie(sid, lifetime));
  }
  const granted = !!session && !!await prepare(db, "SELECT id FROM qy_sessions WHERE id=? AND expires>?", session, now).first();
  if (path === "status" && method === "GET") return reply({ configured: true, connected: granted });
  if (!granted) return fail(401, "denied");
  if (path === "photos" && method === "GET") {
    const rows = await prepare(db, "SELECT id,created FROM qy_wall ORDER BY created DESC,id DESC").all();
    return reply({ items: rows.results });
  }
  const id = path.match(/^photos\/([0-9a-f]{32})$/)?.[1];
  if (!id) return fail(404, "missing");
  if (method === "GET") {
    const row = await prepare(db, "SELECT photo FROM qy_wall WHERE id=?", id).first();
    if (!row) return fail(404, "missing");
    return new Response(new Uint8Array(row.photo), { headers: { ...headers, "Content-Type": "image/jpeg" } });
  }
  if (method === "PUT") {
    const size = Number(req.headers.get("Content-Length"));
    if (!Number.isInteger(size) || size < 4 || size > maxBytes) return fail(413, "large");
    if (req.headers.get("Content-Type") !== "image/jpeg") return fail(415, "invalid");
    const bytes = await req.arrayBuffer();
    const b = new Uint8Array(bytes);
    if (b.length !== size || b[0] !== 255 || b[1] !== 216 || b[2] !== 255 || b[b.length - 2] !== 255 || b[b.length - 1] !== 217) return fail(415, "invalid");
    await prepare(db, "INSERT OR IGNORE INTO qy_wall(id,created,photo) SELECT ?,?,? WHERE (SELECT COUNT(*) FROM qy_wall)<?", id, Date.now(), bytes, cap).run();
    const photo = await prepare(db, "SELECT id,created FROM qy_wall WHERE id=?", id).first();
    return photo ? reply(photo) : fail(409, "full");
  }
  if (method === "DELETE") {
    await prepare(db, "DELETE FROM qy_wall WHERE id=?", id).run();
    return reply({ ok: true });
  }
  return fail(405, "method");
}
var wall_default = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/wall/")) return env.ASSETS.fetch(request);
    try {
      return await handle(request, env.QY_ALBUM, url, ctx);
    } catch {
      return fail(503, "unavailable");
    }
  }
};
export {
  wall_default as default
};
