module.exports = [
(()=>{"use strict";return[
"[project]/app/api/auth/me/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GET",
    ()=>GET
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$backend$2d$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server/backend-auth.ts [app-route] (ecmascript)");
;
async function GET(request) {
    const token = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$backend$2d$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sessionToken"])(request);
    if (!token) return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$backend$2d$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["authResponse"])({
        message: "Silakan masuk dengan akun sekolah."
    }, 401);
    try {
        const user = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$backend$2d$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["userFromBackend"])(await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$backend$2d$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["backendAuth"])("/me", {
            token
        }));
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$backend$2d$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["authResponse"])({
            user
        });
    } catch (error) {
        if (error instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$backend$2d$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["AuthError"] && error.status === 401) {
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$backend$2d$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["clearSession"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$backend$2d$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["authResponse"])({
                message: error.message,
                session_expired: true
            }, 401), request);
        }
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2f$backend$2d$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["authFailure"])(error);
    }
}
}),
"[project]/lib/auth.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "isApiUser",
    ()=>isApiUser,
    "loginDestination",
    ()=>loginDestination,
    "loginIdentifier",
    ()=>loginIdentifier,
    "toUserProfile",
    ()=>toUserProfile
]);
function loginIdentifier(value) {
    const identifier = value.trim();
    if (/^\d{10}$/.test(identifier)) return {
        nisn: identifier
    };
    if (identifier.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier)) {
        return {
            email: identifier
        };
    }
    return null;
}
function isApiUser(value) {
    if (!value || typeof value !== "object") return false;
    const user = value;
    return (typeof user.id === "number" || typeof user.id === "string") && typeof user.full_name === "string" && user.full_name.trim().length > 0 && (typeof user.email === "string" || user.email === null) && (user.account_active === undefined || typeof user.account_active === "boolean") && (user.school_provisioned === undefined || typeof user.school_provisioned === "boolean") && (user.password_change_recommended === undefined || typeof user.password_change_recommended === "boolean") && [
        "administrator",
        "siswa",
        "guru"
    ].includes(String(user.role)) && typeof user.email_verified === "boolean" && (user.school_staff === undefined || typeof user.school_staff === "boolean") && (user.school_role === undefined || user.school_role === null || typeof user.school_role === "string");
}
function toUserProfile(user) {
    return {
        id: String(user.id),
        name: user.full_name,
        email: user.email ?? "",
        avatar: "/images/avatar-placeholder.svg",
        role: user.role === "administrator" ? "admin" : user.role,
        backendRole: user.role,
        emailVerified: user.email_verified,
        accountActive: user.account_active ?? user.email_verified,
        schoolStaff: user.email_verified && (user.role === "administrator" || user.role === "guru" && user.school_staff === true),
        schoolRole: user.school_role ?? null,
        passwordChangeRecommended: user.password_change_recommended ?? false
    };
}
function loginDestination(user) {
    if (!user.emailVerified && !user.accountActive) return "/profile";
    if (user.schoolStaff) return "/admin/alumni-perguruan-tinggi";
    if (user.role === "siswa") return "/siswa/jejak-alumni";
    return "/profile";
}
}),
"[project]/lib/server/backend-auth.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "AuthError",
    ()=>AuthError,
    "SESSION_COOKIE",
    ()=>SESSION_COOKIE,
    "authFailure",
    ()=>authFailure,
    "authResponse",
    ()=>authResponse,
    "backendAuth",
    ()=>backendAuth,
    "checkMutation",
    ()=>checkMutation,
    "clearSession",
    ()=>clearSession,
    "cookieOptions",
    ()=>cookieOptions,
    "sessionToken",
    ()=>sessionToken,
    "userFromBackend",
    ()=>userFromBackend
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/auth.ts [app-route] (ecmascript)");
;
;
;
const SESSION_COOKIE = "eightracer_session";
class AuthError extends Error {
    status;
    errors;
    constructor(status, message, errors = {}){
        super(message), this.status = status, this.errors = errors;
    }
}
function sessionToken(request) {
    const header = request.headers.get("authorization");
    if (header !== null) {
        const match = /^Bearer ([^\s,]{1,8192})$/i.exec(header);
        return match?.[1];
    }
    return request.cookies.get(SESSION_COOKIE)?.value;
}
function authResponse(data, status = 200) {
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(data, {
        status,
        headers: {
            "Cache-Control": "no-store, private",
            Pragma: "no-cache",
            Vary: "Cookie, Authorization"
        }
    });
}
function cookieOptions(request) {
    const hostname = new URL(`${request.nextUrl.protocol}//${request.headers.get("host") ?? request.nextUrl.host}`).hostname;
    const local = [
        "localhost",
        "127.0.0.1",
        "[::1]"
    ].includes(hostname);
    return {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: request.nextUrl.protocol === "https:" || ("TURBOPACK compile-time value", "development") === "production" && !local
    };
}
function clearSession(response, request) {
    response.cookies.set(SESSION_COOKIE, "", {
        ...cookieOptions(request),
        maxAge: 0
    });
    return response;
}
function checkMutation(request) {
    const origin = request.headers.get("origin");
    // NextURL menormalkan 127.0.0.1 menjadi localhost; browser tetap mengirim Host aslinya.
    const host = request.headers.get("host") ?? request.nextUrl.host;
    const expectedOrigin = `${request.nextUrl.protocol}//${host}`;
    if (origin !== null && origin !== expectedOrigin || request.headers.get("sec-fetch-site") === "cross-site") {
        throw new AuthError(403, "Permintaan login harus berasal dari aplikasi ini.");
    }
    if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") {
        throw new AuthError(415, "Permintaan harus menggunakan JSON.");
    }
}
function userFromBackend(payload) {
    const outer = payload && typeof payload === "object" ? payload : {};
    const row = outer.user && typeof outer.user === "object" ? outer.user : outer;
    const profile = row.profil && typeof row.profil === "object" ? row.profil : {};
    const user = {
        ...row,
        full_name: row.full_name ?? row.nama_lengkap,
        email: row.email ?? profile.email ?? null,
        // Absence of a grant is not proof of permission or verification.
        email_verified: row.email_verified ?? false
    };
    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isApiUser"])(user)) throw new AuthError(502, "Informasi akun belum dapat dimuat. Silakan coba lagi.");
    // Hanya proyeksi akun yang diperlukan UI; jangan teruskan token atau data tambahan.
    return {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role,
        email_verified: user.email_verified,
        school_staff: user.school_staff,
        school_role: user.school_role,
        account_active: user.account_active,
        school_provisioned: user.school_provisioned,
        password_change_recommended: user.password_change_recommended
    };
}
async function backendAuth(path, options = {}) {
    const configured = process.env.API_BASE_URL || ("TURBOPACK compile-time value", "http://localhost:8000/api") || process.env.NEXT_PUBLIC_API_BASE_URL;
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    let base;
    try {
        base = new URL(configured);
    } catch  {
        throw new AuthError(503, "Layanan belum tersedia. Silakan coba beberapa saat lagi.");
    }
    if (![
        "http:",
        "https:"
    ].includes(base.protocol) || base.username || base.password || base.search || base.hash) {
        throw new AuthError(503, "Layanan belum tersedia. Silakan coba beberapa saat lagi.");
    }
    const headers = new Headers({
        Accept: "application/json"
    });
    if (options.token) headers.set("Authorization", `Bearer ${options.token}`);
    if (options.body !== undefined) headers.set("Content-Type", "application/json");
    let response;
    try {
        response = await fetch(`${base.href.replace(/\/+$/, "")}${path}`, {
            method: path === "/me" ? "GET" : "POST",
            headers,
            body: options.body === undefined ? undefined : JSON.stringify(options.body),
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(15_000)
        });
    } catch  {
        throw new AuthError(503, "Layanan belum dapat dihubungi. Silakan coba beberapa saat lagi.");
    }
    const payload = await response.json().catch(()=>null);
    if (response.ok && (payload === null || typeof payload !== "object" || Array.isArray(payload))) {
        throw new AuthError(502, "Layanan akun belum dapat memproses permintaan. Silakan coba lagi beberapa saat.");
    }
    if (!response.ok) {
        const object = payload && typeof payload === "object" ? payload : {};
        const errors = {};
        if (object.errors && typeof object.errors === "object") {
            for (const [field, value] of Object.entries(object.errors)){
                if ([
                    "email",
                    "nisn",
                    "password"
                ].includes(field) && Array.isArray(value)) {
                    errors[field] = value.filter((item)=>typeof item === "string");
                }
            }
        }
        const fallback = response.status === 429 ? "Terlalu banyak percobaan. Tunggu sebelum mencoba kembali." : response.status >= 500 ? "Layanan akun belum dapat memproses permintaan. Silakan coba lagi beberapa saat." : path === "/me" ? response.status === 401 ? "Sesi telah berakhir. Silakan masuk lagi." : "Akun belum dapat diverifikasi. Silakan coba lagi beberapa saat." : "Permintaan login tidak dapat diproses.";
        throw new AuthError(response.status >= 500 ? 503 : response.status, response.status < 500 && typeof object.message === "string" ? object.message : fallback, errors);
    }
    return payload;
}
function authFailure(error) {
    if (error instanceof AuthError) return authResponse({
        message: error.message,
        errors: error.errors
    }, error.status);
    return authResponse({
        message: "Permintaan autentikasi tidak dapat diproses. Silakan coba lagi."
    }, 500);
}
}),
]})(),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/node:stream [external] (node:stream, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__1l9flrvajb5qo._.js.map