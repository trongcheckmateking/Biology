import { identity, credentials, Failure, repository } from "./firebase.ts";
import { active, signOut } from "./state.ts";
import { bloodGroups, type Profile } from "../personal/vault.ts";
import domains from "../../../content/encyclopedia/domains.json";

const allowed = new Set(domains.flatMap((g) => g.topics));
const conflict = (e: unknown) =>
  e instanceof Failure &&
  ["ALREADY_EXISTS", "FAILED_PRECONDITION", "ABORTED", "NOT_FOUND"].includes(
    e.code,
  );
const invalid = "Dữ liệu tài khoản không hợp lệ.";
const retry =
  "Chưa xác nhận được thay đổi. Hãy tải lại dữ liệu trước khi thử tiếp.";
export type Reader = Awaited<ReturnType<typeof openReader>>;
export async function openReader(ticket: { localId: string; idToken: string }) {
  const stop = new AbortController();
  const db = repository(ticket, stop.signal);
  const user = await identity(ticket.idToken);
  if (!user.verified)
    throw Error(
      "Hãy xác minh email rồi đăng nhập lại. Bạn có thể chọn Gửi lại thư xác minh.",
    );
  let profile: Profile = { name: "", blood: "", photo: "", entries: [] };
  let ids: string[] = [];
  let profileVersion: string | undefined, shelfVersion: string | undefined;
  let error = "";
  let inFlight: Promise<void> | undefined;
  function check() {
    if (stop.signal.aborted) throw Error("Phiên đã kết thúc.");
  }
  function report(e: unknown) {
    if (stop.signal.aborted) return;
    if (
      e instanceof Failure &&
      [
        "PERMISSION_DENIED",
        "UNAUTHENTICATED",
        "USER_NOT_FOUND",
        "USER_DISABLED",
        "INVALID_ID_TOKEN",
        "TOKEN_EXPIRED",
      ].includes(e.code)
    ) {
      if (active === reader) signOut();
      return;
    }
    error =
      e instanceof Error &&
      e.constructor === Error &&
      e.message.includes("thay đổi")
        ? e.message
        : "Đồng bộ bị gián đoạn. Kiểm tra mạng và thử lại.";
  }
  async function loadProfile() {
    const data = await db.load("profiles");
    check();
    if (data?.updateTime === profileVersion) return;
    function value(k: string, optional = false) {
      const f = data?.fields[k];
      if (!data || (optional && !f)) return "";
      if (!f || !("stringValue" in f) || typeof f.stringValue !== "string")
        throw Error(invalid);
      return f.stringValue;
    }
    const name = value("name"),
      blood = value("blood"),
      photo = value("photo"),
      phone = value("phone", true),
      contactEmail = value("contactEmail", true),
      height = value("height", true);
    if (
      name.length > 120 ||
      phone.length > 24 ||
      contactEmail.length > 254 ||
      height.length > 6 ||
      (blood && !bloodGroups.includes(blood)) ||
      (photo &&
        (photo.length > 180000 ||
          !/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(photo)))
    )
      throw Error(invalid);
    profile = { name, blood, photo, phone, contactEmail, height, entries: [] };
    profileVersion = data?.updateTime;
  }
  async function loadIds() {
    const data = await db.load("reading");
    check();
    const f = data?.fields.ids;
    if (data && (!f || !("arrayValue" in f))) throw Error(invalid);
    ids = [
      ...new Set(
        f && "arrayValue" in f
          ? f.arrayValue.values
              ?.map((v) => v.stringValue)
              .filter((id) => allowed.has(id))
          : [],
      ),
    ];
    shelfVersion = data?.updateTime;
  }
  function notify() {
    if (active === reader) document.dispatchEvent(new Event("readerdata"));
  }
  async function execute(action: () => Promise<void>) {
    check();
    const before = [profileVersion, shelfVersion, error];
    try {
      // Recheck revocation on wake-up and before every change, including a write
      // from a tab kept open while another device resets the password.
      const fresh = await identity(ticket.idToken, stop.signal);
      if (!fresh.verified || fresh.since !== user.since)
        throw new Failure("TOKEN_EXPIRED");
      await action();
      check();
      error = "";
    } catch (e) {
      report(e);
      throw e instanceof Failure ? Error(retry) : e;
    } finally {
      if (
        profileVersion !== before[0] ||
        shelfVersion !== before[1] ||
        error !== before[2]
      )
        notify();
    }
  }
  function run(action: () => Promise<void>) {
    // Serialize edits behind an automatic refresh instead of dropping a click.
    const task = (inFlight || Promise.resolve()).then(() => execute(action));
    const done = () => {
      if (inFlight === tail) inFlight = undefined;
    };
    const tail = task.then(done, done);
    inFlight = tail;
    return task;
  }
  const reader = {
    get email() {
      return user.email;
    },
    get data() {
      return profile;
    },
    get version() {
      return profileVersion;
    },
    get ids() {
      return ids;
    },
    get warning() {
      return error;
    },
    close() {
      stop.abort();
      profile = { name: "", blood: "", photo: "", entries: [] };
      ids = [];
    },
    async refresh() {
      if (stop.signal.aborted) return;
      if (inFlight) return inFlight;
      try {
        await run(async () => {
          const results = await Promise.allSettled([loadProfile(), loadIds()]);
          for (const result of results)
            if (result.status === "rejected") throw result.reason;
        });
      } catch {
        /* The status and lock state are published by run(). */
      }
    },
    save(next: Profile, version?: string) {
      return run(async () => {
        const {
          name,
          blood,
          photo,
          phone = "",
          contactEmail = "",
          height = "",
        } = next;
        if (version !== profileVersion)
          throw Error("Hồ sơ đã thay đổi. Hãy nạp bản mới trước khi lưu.");
        try {
          const rev = await db.put(
            "profiles",
            {
              name: { stringValue: name },
              blood: { stringValue: blood },
              photo: { stringValue: photo },
              phone: { stringValue: phone },
              contactEmail: { stringValue: contactEmail },
              height: { stringValue: height },
            },
            version,
          );
          check();
          profileVersion = rev;
          profile = {
            name,
            blood,
            photo,
            phone,
            contactEmail,
            height,
            entries: [],
          };
        } catch (e) {
          if (!conflict(e)) throw e;
          await loadProfile();
          throw Error(
            "Hồ sơ đã thay đổi trên thiết bị khác. Hãy nạp bản mới trước khi lưu.",
          );
        }
      });
    },
    change(add: string[], remove: string[], clear = false) {
      const confirmed = shelfVersion;
      return run(async () => {
        if (clear && confirmed !== shelfVersion)
          throw Error("Danh sách đã thay đổi. Kiểm tra lại trước khi xóa.");
        // Replay the user's intent against the latest shelf, never a stale snapshot.
        for (let attempt = 0; attempt < 3; attempt++) {
          const next = clear
            ? []
            : [...new Set([...add, ...ids])].filter(
                (id) => allowed.has(id) && !remove.includes(id),
              );
          try {
            const version = await db.put(
              "reading",
              {
                ids: {
                  arrayValue: {
                    values: next.map((stringValue) => ({ stringValue })),
                  },
                },
              },
              shelfVersion,
            );
            check();
            ids = next;
            shelfVersion = version;
            return;
          } catch (e) {
            if (!conflict(e)) throw e;
            await loadIds();
            if (clear)
              throw Error("Danh sách đã thay đổi. Kiểm tra lại trước khi xóa.");
          }
        }
        throw Error(retry);
      });
    },
    remove(password: string) {
      return run(async () => {
        const auth = await credentials(user.email, password, false);
        check();
        if (auth.localId !== ticket.localId) throw Error("Hãy đăng nhập lại.");
        await repository(auth, stop.signal).erase();
      });
    },
  };
  await Promise.all([loadProfile(), loadIds()]);
  return reader;
}
