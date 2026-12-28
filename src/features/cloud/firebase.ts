// Firebase's public Web API key identifies the project. Only a verified ID
// token and Firestore rules authorize a read/write. No persistent SDK cache.
const emulator =
  import.meta.env.MODE === "emulator" && location.hostname === "127.0.0.1";
const project = emulator
  ? "demo-bioroots"
  : import.meta.env.VITE_FIREBASE_PROJECT_ID || "";
const key = emulator ? "demo-key" : import.meta.env.VITE_FIREBASE_API_KEY || "";
export const available =
  emulator ||
  (import.meta.env.MODE !== "portable" &&
    /^[a-z][a-z0-9-]{4,28}[a-z0-9]$/.test(project) &&
    /^AIza[\w-]{35}$/.test(key) &&
    location.protocol === "https:");
const authURL = emulator
  ? "http://127.0.0.1:9099/identitytoolkit.googleapis.com"
  : "https://identitytoolkit.googleapis.com";
const dbURL = emulator
  ? "http://127.0.0.1:8180"
  : "https://firestore.googleapis.com";
const database = "projects/" + project + "/databases/(default)/documents";
const offline = "Chưa kết nối được dịch vụ. Hãy kiểm tra mạng rồi thử lại.";

export class Failure extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}
async function request(
  url: string,
  data: unknown,
  token?: string,
  stop?: AbortSignal,
) {
  if (!available) throw Error("Đồng bộ chưa được bật trên bản này.");
  const ctrl = new AbortController();
  const timeout = setTimeout(() => ctrl.abort(), 15000);
  const cancel = () => ctrl.abort();
  stop?.addEventListener("abort", cancel);
  try {
    if (stop?.aborted) throw new Error();
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token
          ? { Authorization: "Bearer " + token }
          : { "X-Firebase-Locale": "vi" }),
      },
      body: JSON.stringify(data),
      cache: "no-store",
      credentials: "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      signal: ctrl.signal,
    });
    const value = await response.json();
    if (!response.ok) {
      const reason = token
        ? value.error?.status
        : value.error?.message?.split(" ")[0];
      throw new Failure(
        response.status === 429 ? "LIMIT" : reason || "UNAVAILABLE",
      );
    }
    return value;
  } catch (e) {
    if (e instanceof Failure) throw e;
    throw Error(offline);
  } finally {
    clearTimeout(timeout);
    stop?.removeEventListener("abort", cancel);
  }
}
function auth(action: string, data: unknown, stop?: AbortSignal) {
  return request(
    authURL + "/v1/accounts:" + action + "?key=" + key,
    data,
    undefined,
    stop,
  );
}
export async function resetPassword(email: string) {
  try {
    await auth("sendOobCode", { email, requestType: "PASSWORD_RESET" });
  } catch (e) {
    if (e instanceof Failure && e.code === "EMAIL_NOT_FOUND") return;
    throw Error("Chưa gửi được yêu cầu. Kiểm tra kết nối hoặc thử lại sau.");
  }
}
type Ticket = { idToken: string; localId: string };
export async function credentials(
  email: string,
  password: string,
  signup: boolean,
) {
  try {
    const result: Ticket = await auth(
      signup ? "signUp" : "signInWithPassword",
      { email, password, returnSecureToken: true },
    );
    if (!result.idToken || !/^[\w-]{1,128}$/.test(result.localId))
      throw new Failure("INVALID");
    return { localId: result.localId, idToken: result.idToken };
  } catch (e) {
    if (!(e instanceof Failure)) throw e;
    if (["LIMIT", "TOO_MANY_ATTEMPTS_TRY_LATER"].includes(e.code))
      throw Error("Quá nhiều yêu cầu. Vui lòng thử lại sau.");
    throw Error(
      signup
        ? "Chưa tạo được tài khoản. Hãy dùng mật khẩu mạnh, thử đăng nhập hoặc chọn Quên mật khẩu."
        : "Không đăng nhập được. Kiểm tra email và mật khẩu hoặc chọn Quên mật khẩu.",
    );
  }
}
export async function verifyEmail(idToken: string) {
  try {
    await auth("sendOobCode", { requestType: "VERIFY_EMAIL", idToken });
  } catch {
    throw Error(
      "Chưa gửi được thư. Hãy thử gửi lại sau bằng email và mật khẩu đã đăng ký.",
    );
  }
}
export async function identity(token: string, stop?: AbortSignal) {
  const info = await auth("lookup", { idToken: token }, stop);
  const user = info.users?.[0];
  if (!user || user.disabled) throw new Failure("USER_DISABLED");
  return {
    verified: !!user.emailVerified,
    since: user.validSince as string,
    email: user.email as string,
  };
}
export type Part = "profiles" | "reading";
type Field =
  | { stringValue: string }
  | { arrayValue: { values?: { stringValue: string }[] } };
type Fields = Record<string, Field>;
type Document = { name: string; updateTime: string; fields: Fields };
type RecordResult = { found?: Document; missing?: string };
export function repository(ticket: Ticket, stop: AbortSignal) {
  const path = (part: Part) => database + "/" + part + "/" + ticket.localId;
  const send = (op: string, body: unknown) =>
    request(dbURL + "/v1/" + database + ":" + op, body, ticket.idToken, stop);
  return {
    async load(part: Part) {
      const result: RecordResult[] = await send("batchGet", {
        documents: [path(part)],
      });
      if (result[0]?.missing === path(part)) return;
      if (result[0]?.found?.name !== path(part))
        throw Error("Không đọc được dữ liệu đồng bộ.");
      return result[0].found;
    },
    async put(part: Part, fields: Fields, version?: string) {
      const result = await send("commit", {
        writes: [
          {
            update: { name: path(part), fields },
            currentDocument: version
              ? { updateTime: version }
              : { exists: false },
          },
        ],
      });
      return result.writeResults[0].updateTime as string;
    },
    async erase() {
      await send("commit", {
        writes: [{ delete: path("profiles") }, { delete: path("reading") }],
      });
      await auth("delete", { idToken: ticket.idToken }, stop);
    },
  };
}
