(()=>{"use strict";(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/components/admin/b-4/AlumniCollegePage.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>AlumniCollegePage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$context$2f$UserContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/context/UserContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$eightracer$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/eightracer-api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$alumni$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/b4-alumni-api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$progress$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/b4-progress.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-down.mjs [app-client] (ecmascript) <export default as ChevronDown>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/search.mjs [app-client] (ecmascript) <export default as Search>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.mjs [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$B4Shell$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/b4/B4Shell.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$NumberPagination$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/b4/NumberPagination.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/display-copy.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
;
;
;
const PAGE_SIZE = 8;
function FilterSelect({ label, value, options, onChange }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
        className: "b4-selectField",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                className: "b4-srOnly",
                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(label)
            }, void 0, false, {
                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                lineNumber: 24,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                value: value,
                onChange: (event)=>onChange(event.target.value),
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                        value: "",
                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(label)
                    }, void 0, false, {
                        fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                        lineNumber: 26,
                        columnNumber: 9
                    }, this),
                    options.map((option)=>typeof option === "string" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                            value: option,
                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(option)
                        }, option, false, {
                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                            lineNumber: 27,
                            columnNumber: 63
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                            value: option.value,
                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(option.label)
                        }, option.value, false, {
                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                            lineNumber: 27,
                            columnNumber: 133
                        }, this))
                ]
            }, void 0, true, {
                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                lineNumber: 25,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__["ChevronDown"], {
                size: 18,
                "aria-hidden": "true"
            }, void 0, false, {
                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                lineNumber: 29,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
        lineNumber: 23,
        columnNumber: 5
    }, this);
}
_c = FilterSelect;
function AlumniCollegePage() {
    _s();
    const [query, setQuery] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [university, setUniversity] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [program, setProgram] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [admission, setAdmission] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [page, setPage] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(1);
    const { authStatus, authMessage, currentUser, refreshSession } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$context$2f$UserContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUser"])();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const allowed = authStatus === "authenticated" && currentUser.schoolStaff === true;
    const [retry, setRetry] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const [result, setResult] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [options, setOptions] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])({
        universities: [],
        studyPrograms: [],
        admissionPaths: []
    });
    const errorDialog = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const key = JSON.stringify([
        query,
        university,
        program,
        admission,
        page,
        retry
    ]);
    const current = allowed && result?.key === key ? result : null;
    const data = current?.page;
    const visibleRows = data?.data ?? [];
    const total = data?.total ?? 0;
    const pageCount = data?.lastPage ?? 1;
    const currentPage = data?.currentPage ?? page;
    const start = (currentPage - 1) * PAGE_SIZE;
    const universities = options.universities, studyPrograms = options.studyPrograms, admissionPaths = options.admissionPaths;
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "AlumniCollegePage.useEffect": ()=>{
            if (!allowed) return;
            const controller = new AbortController();
            const deadline = setTimeout({
                "AlumniCollegePage.useEffect.deadline": ()=>{
                    controller.abort();
                    setResult({
                        key,
                        error: "Data alumni terlalu lama dimuat. Periksa koneksi layanan lalu coba lagi."
                    });
                }
            }["AlumniCollegePage.useEffect.deadline"], 30_000);
            const timer = setTimeout({
                "AlumniCollegePage.useEffect.timer": async ()=>{
                    try {
                        const pageData = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$alumni$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getAlumniPage"])(query, university, program, admission, page, controller.signal);
                        if (!controller.signal.aborted) {
                            setResult({
                                key,
                                page: pageData
                            });
                            setOptions(pageData.filters);
                        }
                    } catch (error) {
                        if (controller.signal.aborted) return;
                        if (error instanceof __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$eightracer$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiError"] && error.status === 401) {
                            void refreshSession();
                            router.replace("/login");
                        }
                        setResult({
                            key,
                            error: error instanceof Error ? error.message : "Data alumni belum dapat dimuat."
                        });
                    } finally{
                        clearTimeout(deadline);
                    }
                }
            }["AlumniCollegePage.useEffect.timer"], 300);
            return ({
                "AlumniCollegePage.useEffect": ()=>{
                    clearTimeout(timer);
                    clearTimeout(deadline);
                    controller.abort();
                }
            })["AlumniCollegePage.useEffect"];
        }
    }["AlumniCollegePage.useEffect"], [
        allowed,
        query,
        university,
        program,
        admission,
        page,
        key,
        refreshSession,
        router
    ]);
    const hasFilters = Boolean(query || university || program || admission);
    const changeFilter = (setter)=>(value)=>{
            setter(value);
            setPage(1);
        };
    const resetFilters = ()=>{
        setQuery("");
        setUniversity("");
        setProgram("");
        setAdmission("");
        setPage(1);
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$B4Shell$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
        title: "Alumni di Perguruan Tinggi",
        active: "alumni",
        description: "Kelola progres alumni selama menempuh pendidikan di Perguruan Tinggi berdasarkan periode.",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
            className: "b4-directory",
            "aria-label": "Daftar alumni di perguruan tinggi",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "b4-filters",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                            className: "b4-searchField",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$search$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Search$3e$__["Search"], {
                                    size: 22,
                                    "aria-hidden": "true"
                                }, void 0, false, {
                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                    lineNumber: 92,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                    className: "b4-srOnly",
                                    children: "Cari nama alumni"
                                }, void 0, false, {
                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                    lineNumber: 93,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                    type: "search",
                                    value: query,
                                    placeholder: "Cari nama alumni",
                                    onChange: (event)=>changeFilter(setQuery)(event.target.value)
                                }, void 0, false, {
                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                    lineNumber: 94,
                                    columnNumber: 11
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                            lineNumber: 91,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilterSelect, {
                            label: "Perguruan Tinggi",
                            value: university,
                            options: universities,
                            onChange: changeFilter(setUniversity)
                        }, void 0, false, {
                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                            lineNumber: 96,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilterSelect, {
                            label: "Program Studi",
                            value: program,
                            options: studyPrograms,
                            onChange: changeFilter(setProgram)
                        }, void 0, false, {
                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                            lineNumber: 97,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(FilterSelect, {
                            label: "Jalur Masuk",
                            value: admission,
                            options: admissionPaths,
                            onChange: changeFilter(setAdmission)
                        }, void 0, false, {
                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                            lineNumber: 98,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                    lineNumber: 90,
                    columnNumber: 7
                }, this),
                hasFilters && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                    type: "button",
                    className: "b4-resetFilters",
                    onClick: resetFilters,
                    children: [
                        "Reset Pencarian dan Filter ",
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                            size: 14,
                            "aria-hidden": "true"
                        }, void 0, false, {
                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                            lineNumber: 100,
                            columnNumber: 124
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                    lineNumber: 100,
                    columnNumber: 22
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "b4-tableFrame",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "b4-tableScroll",
                            tabIndex: 0,
                            role: "region",
                            "aria-label": "Tabel alumni, geser ke samping pada layar kecil",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("table", {
                                className: "b4-table",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("caption", {
                                        className: "b4-srOnly",
                                        children: "Data penerimaan alumni dari sekolah"
                                    }, void 0, false, {
                                        fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                        lineNumber: 105,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("thead", {
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    children: "Nama Alumni"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                    lineNumber: 107,
                                                    columnNumber: 15
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    children: "Perguruan Tinggi"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                    lineNumber: 107,
                                                    columnNumber: 47
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    children: "Program Studi"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                    lineNumber: 108,
                                                    columnNumber: 15
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    children: "Jalur Masuk"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                    lineNumber: 108,
                                                    columnNumber: 49
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    children: "Status Terakhir"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                    lineNumber: 109,
                                                    columnNumber: 15
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("th", {
                                                    scope: "col",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "b4-srOnly",
                                                        children: "Aksi"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                        lineNumber: 109,
                                                        columnNumber: 67
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                    lineNumber: 109,
                                                    columnNumber: 51
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                            lineNumber: 106,
                                            columnNumber: 20
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                        lineNumber: 106,
                                        columnNumber: 13
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tbody", {
                                        children: [
                                            visibleRows.map((alumni)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(alumni.name)
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                            lineNumber: 114,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(alumni.university)
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                            lineNumber: 114,
                                                            columnNumber: 55
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(alumni.studyProgram)
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                            lineNumber: 114,
                                                            columnNumber: 97
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(alumni.admissionPath ?? "-")
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                            lineNumber: 115,
                                                            columnNumber: 19
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$progress$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["educationStatus"])(alumni.latestStatus)
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                            lineNumber: 115,
                                                            columnNumber: 71
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                                href: `/admin/alumni-perguruan-tinggi/informasi-detail?id=${encodeURIComponent(String(alumni.id))}`,
                                                                className: "b4-detailButton",
                                                                "aria-label": `Lihat detail ${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(alumni.name)}`,
                                                                children: "Lihat Detail"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                                lineNumber: 116,
                                                                columnNumber: 23
                                                            }, this)
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                            lineNumber: 116,
                                                            columnNumber: 19
                                                        }, this)
                                                    ]
                                                }, alumni.id, true, {
                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                    lineNumber: 113,
                                                    columnNumber: 17
                                                }, this)),
                                            !allowed ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    colSpan: 6,
                                                    className: "b4-emptyState",
                                                    children: authStatus === "loading" ? "Memeriksa sesi akun…" : authStatus === "unavailable" ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                role: "alert",
                                                                children: authMessage || "Sesi akun belum dapat diperiksa. Periksa koneksi layanan."
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                                lineNumber: 120,
                                                                columnNumber: 159
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                type: "button",
                                                                onClick: ()=>void refreshSession(),
                                                                children: "Periksa Sesi Lagi"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                                lineNumber: 120,
                                                                columnNumber: 255
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                        lineNumber: 120,
                                                        columnNumber: 157
                                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                        children: [
                                                            "Data alumni sekolah hanya tersedia untuk admin atau Guru BK yang berwenang. ",
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                                href: "/login",
                                                                children: "Masuk"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                                lineNumber: 120,
                                                                columnNumber: 425
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                        lineNumber: 120,
                                                        columnNumber: 347
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                    lineNumber: 120,
                                                    columnNumber: 31
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                lineNumber: 120,
                                                columnNumber: 27
                                            }, this) : !current ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    colSpan: 6,
                                                    className: "b4-emptyState",
                                                    role: "status",
                                                    children: "Memuat data alumni sekolah…"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                    lineNumber: 121,
                                                    columnNumber: 34
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                lineNumber: 121,
                                                columnNumber: 30
                                            }, this) : current.error ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    colSpan: 6,
                                                    className: "b4-emptyState",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            role: "alert",
                                                            children: current.error
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                            lineNumber: 122,
                                                            columnNumber: 81
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "bc4-feedbackActions",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                    type: "button",
                                                                    className: "bc4-button",
                                                                    onClick: ()=>setRetry((value)=>value + 1),
                                                                    children: "Coba Lagi"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                                    lineNumber: 122,
                                                                    columnNumber: 153
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                                    type: "button",
                                                                    className: "bc4-button",
                                                                    onClick: ()=>errorDialog.current?.showModal(),
                                                                    children: "Lihat Penjelasan"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                                    lineNumber: 122,
                                                                    columnNumber: 263
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                            lineNumber: 122,
                                                            columnNumber: 116
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                    lineNumber: 122,
                                                    columnNumber: 39
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                lineNumber: 122,
                                                columnNumber: 35
                                            }, this) : visibleRows.length === 0 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("tr", {
                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("td", {
                                                    colSpan: 6,
                                                    className: "b4-emptyState",
                                                    children: [
                                                        "Tidak ada data penerimaan yang cocok dengan pencarian dan filter.",
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                            type: "button",
                                                            onClick: resetFilters,
                                                            children: "Reset Filter"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                            lineNumber: 123,
                                                            columnNumber: 158
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                    lineNumber: 123,
                                                    columnNumber: 51
                                                }, this)
                                            }, void 0, false, {
                                                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                                lineNumber: 123,
                                                columnNumber: 47
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                        lineNumber: 111,
                                        columnNumber: 13
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                lineNumber: 104,
                                columnNumber: 11
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                            lineNumber: 103,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "b4-tableFooter",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    role: "status",
                                    children: [
                                        "Menampilkan ",
                                        visibleRows.length ? start + 1 : 0,
                                        " - ",
                                        visibleRows.length ? start + visibleRows.length : 0,
                                        " dari ",
                                        total,
                                        " catatan penerimaan alumni"
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                    lineNumber: 128,
                                    columnNumber: 11
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$NumberPagination$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                    current: currentPage,
                                    last: pageCount,
                                    onChange: setPage
                                }, void 0, false, {
                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                    lineNumber: 129,
                                    columnNumber: 11
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                            lineNumber: 127,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                    lineNumber: 102,
                    columnNumber: 7
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("dialog", {
                    ref: errorDialog,
                    className: "bc4-dialog",
                    "aria-labelledby": "b4-alumni-error-title",
                    "aria-describedby": "b4-alumni-error-description",
                    onClick: (event)=>{
                        if (event.target === event.currentTarget) errorDialog.current?.close();
                    },
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bc4-dialogTitle",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h2", {
                                id: "b4-alumni-error-title",
                                children: "Data Alumni Belum Dapat Ditampilkan"
                            }, void 0, false, {
                                fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                lineNumber: 133,
                                columnNumber: 42
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                            lineNumber: 133,
                            columnNumber: 9
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bc4-dialogBody",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    id: "b4-alumni-error-description",
                                    children: current?.error || "Daftar alumni belum dapat dimuat."
                                }, void 0, false, {
                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                    lineNumber: 134,
                                    columnNumber: 41
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: "Silakan coba lagi beberapa saat. Jika sesi Anda berakhir, masuk kembali untuk melanjutkan."
                                }, void 0, false, {
                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                    lineNumber: 134,
                                    columnNumber: 136
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                    children: "Data belum berubah dan tidak dihapus."
                                }, void 0, false, {
                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                    lineNumber: 134,
                                    columnNumber: 233
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "bc4-feedbackActions",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            className: "bc4-button",
                                            onClick: ()=>errorDialog.current?.close(),
                                            children: "Tutup"
                                        }, void 0, false, {
                                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                            lineNumber: 134,
                                            columnNumber: 314
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                            type: "button",
                                            className: "bc4-button bc4-primary",
                                            onClick: ()=>{
                                                errorDialog.current?.close();
                                                setRetry((value)=>value + 1);
                                            },
                                            children: "Coba Lagi"
                                        }, void 0, false, {
                                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                            lineNumber: 134,
                                            columnNumber: 418
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                                    lineNumber: 134,
                                    columnNumber: 277
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                            lineNumber: 134,
                            columnNumber: 9
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
                    lineNumber: 132,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
            lineNumber: 89,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/admin/b-4/AlumniCollegePage.tsx",
        lineNumber: 88,
        columnNumber: 10
    }, this);
}
_s(AlumniCollegePage, "QB/S3jlva+dBVu1nJy68bqN3xA4=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$context$2f$UserContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUser"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c1 = AlumniCollegePage;
var _c, _c1;
__turbopack_context__.k.register(_c, "FilterSelect");
__turbopack_context__.k.register(_c1, "AlumniCollegePage");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/admin/b-4/B4Tabs.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>B4Tabs
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/display-copy.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$FigmaIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/b4/FigmaIcon.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const tabs = [
    {
        label: "Alumni di PT",
        href: "/admin/alumni-perguruan-tinggi"
    },
    {
        label: "Ringkasan Pola",
        href: "/admin/ringkasan-pola"
    },
    {
        label: "Analitik Beasiswa",
        href: "/admin/analitik-beasiswa"
    },
    {
        label: "Basis Data Beasiswa",
        href: "/admin/basis-data-beasiswa"
    },
    {
        label: "Rekomendasi Beasiswa",
        href: "/admin/rekomendasi-beasiswa"
    }
];
function B4Tabs({ active, query }) {
    _s();
    const navRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "B4Tabs.useEffect": ()=>{
            const nav = navRef.current;
            if (!nav) return;
            const revealActiveTab = {
                "B4Tabs.useEffect.revealActiveTab": ()=>{
                    const link = nav.querySelector('[aria-current="page"]');
                    if (!link || nav.scrollWidth <= nav.clientWidth) return;
                    const navBounds = nav.getBoundingClientRect();
                    const linkBounds = link.getBoundingClientRect();
                    nav.scrollLeft += linkBounds.left - navBounds.left - (nav.clientWidth - linkBounds.width) / 2;
                }
            }["B4Tabs.useEffect.revealActiveTab"];
            revealActiveTab();
            const observer = new ResizeObserver(revealActiveTab);
            observer.observe(nav);
            return ({
                "B4Tabs.useEffect": ()=>observer.disconnect()
            })["B4Tabs.useEffect"];
        }
    }["B4Tabs.useEffect"], [
        active
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
        ref: navRef,
        className: "b4-tabs",
        "aria-label": "Layanan Alumni dan Beasiswa",
        children: tabs.map((tab)=>tab.href ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                href: `${tab.href}${query && [
                    "Analitik Beasiswa",
                    "Ringkasan Pola"
                ].includes(tab.label) ? `?${query}` : ""}`,
                className: active === tab.label ? "b4-activeTab" : undefined,
                "aria-current": active === tab.label ? "page" : undefined,
                children: [
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(tab.label),
                    tab.label === "Rekomendasi Beasiswa" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$FigmaIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                        name: "sparkle",
                        size: 20
                    }, void 0, false, {
                        fileName: "[project]/components/admin/b-4/B4Tabs.tsx",
                        lineNumber: 39,
                        columnNumber: 134
                    }, this)
                ]
            }, tab.label, true, {
                fileName: "[project]/components/admin/b-4/B4Tabs.tsx",
                lineNumber: 38,
                columnNumber: 9
            }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                disabled: true,
                title: "Halaman ini belum tersedia",
                children: [
                    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(tab.label),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "b4-srOnly",
                        children: " (belum tersedia)"
                    }, void 0, false, {
                        fileName: "[project]/components/admin/b-4/B4Tabs.tsx",
                        lineNumber: 42,
                        columnNumber: 36
                    }, this)
                ]
            }, tab.label, true, {
                fileName: "[project]/components/admin/b-4/B4Tabs.tsx",
                lineNumber: 41,
                columnNumber: 9
            }, this))
    }, void 0, false, {
        fileName: "[project]/components/admin/b-4/B4Tabs.tsx",
        lineNumber: 36,
        columnNumber: 5
    }, this);
}
_s(B4Tabs, "l2YKUqvRExugKPVC9+ozlbWlYzs=");
_c = B4Tabs;
var _c;
__turbopack_context__.k.register(_c, "B4Tabs");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/admin/b-4/scholarshipData.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "SCHOLARSHIPS",
    ()=>SCHOLARSHIPS
]);
const examples = [
    {
        name: "Beasiswa Unggulan",
        level: "Kuliah",
        duration: "8 Semester",
        applyPeriod: "Juli - Agustus",
        archived: false
    },
    {
        name: "Beasiswa Unggulan",
        level: "Kuliah",
        duration: "8 Semester",
        applyPeriod: "Juli - Agustus",
        archived: false
    },
    {
        name: "Tanoto Scholars",
        level: "Kuliah",
        duration: "8 Semester",
        applyPeriod: "Juli - Agustus",
        archived: false
    },
    {
        name: "Beasiswa Prestasi Siswa",
        level: "SMA",
        duration: "1 tahun",
        applyPeriod: "Juli - Agustus",
        archived: false
    },
    {
        name: "Beasiswa Unggulan",
        level: "Kuliah",
        duration: "8 Semester",
        applyPeriod: "Juli - Agustus",
        archived: false
    },
    {
        name: "Djarum Beasiswa Plus",
        level: "Kuliah",
        duration: "8 Semester",
        applyPeriod: "Juli - Agustus",
        archived: false
    },
    {
        name: "KIP-Kuliah Merdeka",
        level: "Kuliah",
        duration: "8 Semester",
        applyPeriod: "Juli - Agustus",
        archived: false
    },
    {
        name: "Beasiswa Pendidikan Lama",
        level: "Kuliah & SMA",
        duration: "2 tahun",
        applyPeriod: "Tidak Tersedia",
        archived: true
    }
];
const SCHOLARSHIPS = Array.from({
    length: 30
}, (_, index)=>({
        ...examples[index % examples.length],
        id: `b4-scholarship-${index + 1}`
    }));
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/b4/B4Shell.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "Avatar",
    ()=>Avatar,
    "StudentTabs",
    ()=>StudentTabs,
    "default",
    ()=>B4Shell
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$user$2d$round$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__UserRound$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/user-round.mjs [app-client] (ecmascript) <export default as UserRound>");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$FigmaIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/b4/FigmaIcon.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$admin$2f$b$2d$4$2f$B4Tabs$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/admin/b-4/B4Tabs.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$demoStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/b4/demoStore.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/display-copy.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
;
;
;
;
;
;
function Avatar({ name, small = false, example = true }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
        className: `bc4-avatar ${small ? "bc4-avatarSmall" : ""}`,
        "aria-label": `${example ? "Profil contoh" : "Profil"} ${name}`,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$user$2d$round$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__UserRound$3e$__["UserRound"], {
            size: small ? 30 : 48,
            "aria-hidden": "true"
        }, void 0, false, {
            fileName: "[project]/components/b4/B4Shell.tsx",
            lineNumber: 19,
            columnNumber: 138
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/b4/B4Shell.tsx",
        lineNumber: 19,
        columnNumber: 10
    }, this);
}
_c = Avatar;
function StudentTabs({ active }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
        className: "b4-tabs bc4-studentTabs",
        "aria-label": "Layanan B4 siswa",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                href: "/siswa/jejak-alumni",
                className: active === "alumni" ? "b4-activeTab" : "",
                "aria-current": active === "alumni" ? "page" : undefined,
                children: "Jejak Alumni"
            }, void 0, false, {
                fileName: "[project]/components/b4/B4Shell.tsx",
                lineNumber: 22,
                columnNumber: 81
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                href: "/siswa/rekomendasi-beasiswa",
                className: active === "recommendations" ? "b4-activeTab" : "",
                "aria-current": active === "recommendations" ? "page" : undefined,
                children: "Rekomendasi Beasiswa"
            }, void 0, false, {
                fileName: "[project]/components/b4/B4Shell.tsx",
                lineNumber: 22,
                columnNumber: 243
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/b4/B4Shell.tsx",
        lineNumber: 22,
        columnNumber: 10
    }, this);
}
_c1 = StudentTabs;
function B4Shell({ title, description, student = false, active = "recommendations", children, parent, dataNote, showDemoProfile = true, tabQuery }) {
    _s();
    const data = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$demoStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDemoData"])();
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: `b4-page bc4-page${student ? "" : " bc4-adminShell"}`,
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("main", {
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("section", {
                    className: "b4-hero",
                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "b4-container",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                                className: "b4-breadcrumb",
                                "aria-label": "Breadcrumb",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                        href: "/#layanan",
                                        children: "Layanan"
                                    }, void 0, false, {
                                        fileName: "[project]/components/b4/B4Shell.tsx",
                                        lineNumber: 29,
                                        columnNumber: 125
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$FigmaIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                        name: "breadcrumb",
                                        size: 24
                                    }, void 0, false, {
                                        fileName: "[project]/components/b4/B4Shell.tsx",
                                        lineNumber: 29,
                                        columnNumber: 162
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        children: "Alumni dan Beasiswa"
                                    }, void 0, false, {
                                        fileName: "[project]/components/b4/B4Shell.tsx",
                                        lineNumber: 29,
                                        columnNumber: 203
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$FigmaIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                        name: "breadcrumb",
                                        size: 24
                                    }, void 0, false, {
                                        fileName: "[project]/components/b4/B4Shell.tsx",
                                        lineNumber: 29,
                                        columnNumber: 235
                                    }, this),
                                    parent && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                href: parent.href,
                                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(parent.label)
                                            }, void 0, false, {
                                                fileName: "[project]/components/b4/B4Shell.tsx",
                                                lineNumber: 29,
                                                columnNumber: 289
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$FigmaIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                name: "breadcrumb",
                                                size: 24
                                            }, void 0, false, {
                                                fileName: "[project]/components/b4/B4Shell.tsx",
                                                lineNumber: 29,
                                                columnNumber: 349
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/b4/B4Shell.tsx",
                                        lineNumber: 29,
                                        columnNumber: 287
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        "aria-current": "page",
                                        children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(title)
                                    }, void 0, false, {
                                        fileName: "[project]/components/b4/B4Shell.tsx",
                                        lineNumber: 29,
                                        columnNumber: 394
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/b4/B4Shell.tsx",
                                lineNumber: 29,
                                columnNumber: 70
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(title)
                            }, void 0, false, {
                                fileName: "[project]/components/b4/B4Shell.tsx",
                                lineNumber: 29,
                                columnNumber: 454
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                children: description
                            }, void 0, false, {
                                fileName: "[project]/components/b4/B4Shell.tsx",
                                lineNumber: 29,
                                columnNumber: 484
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/b4/B4Shell.tsx",
                        lineNumber: 29,
                        columnNumber: 40
                    }, this)
                }, void 0, false, {
                    fileName: "[project]/components/b4/B4Shell.tsx",
                    lineNumber: 29,
                    columnNumber: 11
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "b4-container",
                    children: [
                        student ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(StudentTabs, {
                            active: active === "alumni" ? "alumni" : "recommendations"
                        }, void 0, false, {
                            fileName: "[project]/components/b4/B4Shell.tsx",
                            lineNumber: 31,
                            columnNumber: 48
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$admin$2f$b$2d$4$2f$B4Tabs$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            query: tabQuery,
                            active: active === "database" ? "Basis Data Beasiswa" : active === "alumni" ? "Alumni di PT" : active === "timeline" ? "Timeline individu" : active === "summary" ? "Ringkasan Pola" : active === "analytics" ? "Analitik Beasiswa" : "Rekomendasi Beasiswa"
                        }, void 0, false, {
                            fileName: "[project]/components/b4/B4Shell.tsx",
                            lineNumber: 31,
                            columnNumber: 126
                        }, this),
                        student && showDemoProfile && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bc4-viewer",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                children: [
                                    "Profil Siswa Contoh ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                        "aria-label": "Profil siswa contoh",
                                        value: data.viewerId,
                                        onChange: (event)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$demoStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["updateDemo"])((current)=>({
                                                    ...current,
                                                    viewerId: event.target.value
                                                })),
                                        children: __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$demoStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["STUDENTS"].map((item)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                value: item.id,
                                                children: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$display$2d$copy$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["displayTitle"])(item.name)
                                            }, item.id, false, {
                                                fileName: "[project]/components/b4/B4Shell.tsx",
                                                lineNumber: 32,
                                                columnNumber: 276
                                            }, this))
                                    }, void 0, false, {
                                        fileName: "[project]/components/b4/B4Shell.tsx",
                                        lineNumber: 32,
                                        columnNumber: 95
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/b4/B4Shell.tsx",
                                lineNumber: 32,
                                columnNumber: 68
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/b4/B4Shell.tsx",
                            lineNumber: 32,
                            columnNumber: 40
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "bc4-content",
                            children: children
                        }, void 0, false, {
                            fileName: "[project]/components/b4/B4Shell.tsx",
                            lineNumber: 33,
                            columnNumber: 9
                        }, this),
                        dataNote && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                            className: "bc4-demoNote",
                            children: dataNote
                        }, void 0, false, {
                            fileName: "[project]/components/b4/B4Shell.tsx",
                            lineNumber: 33,
                            columnNumber: 67
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/b4/B4Shell.tsx",
                    lineNumber: 31,
                    columnNumber: 7
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/b4/B4Shell.tsx",
            lineNumber: 29,
            columnNumber: 5
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/b4/B4Shell.tsx",
        lineNumber: 28,
        columnNumber: 10
    }, this);
}
_s(B4Shell, "TcB+AjZLgrSFTWhQvEEFXjyqcIw=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$demoStore$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useDemoData"]
    ];
});
_c2 = B4Shell;
var _c, _c1, _c2;
__turbopack_context__.k.register(_c, "Avatar");
__turbopack_context__.k.register(_c1, "StudentTabs");
__turbopack_context__.k.register(_c2, "B4Shell");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/b4/FigmaIcon.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>FigmaIcon
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/image-component.js [app-client] (ecmascript) <export Image as default>");
;
;
const assets = {
    sparkle: "5a516.svg",
    search: "f6e43.svg",
    caret: "39fb5.svg",
    account: "4d0db.svg",
    previous: "59d19.svg",
    next: "f9a6b.svg",
    school: "96e41.svg",
    graduate: "76309.svg",
    university: "ff7f3.svg",
    bot: "0a933.svg",
    botAvatar: "8f122.svg",
    send: "647ce.svg",
    scholarship: "5cb6c.svg",
    shield: "a94e6.svg",
    discover: "cb9d4.svg",
    breadcrumb: "breadcrumb-caret.svg",
    accountCaret: "account-caret.svg"
};
function FigmaIcon({ name, size = 24, className }) {
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__["default"], {
        src: `/images/b4/figma/${assets[name]}`,
        alt: "",
        width: size,
        height: size,
        className: className,
        style: {
            objectFit: "contain"
        },
        unoptimized: true,
        "aria-hidden": "true"
    }, void 0, false, {
        fileName: "[project]/components/b4/FigmaIcon.tsx",
        lineNumber: 14,
        columnNumber: 10
    }, this);
}
_c = FigmaIcon;
var _c;
__turbopack_context__.k.register(_c, "FigmaIcon");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/b4/NumberPagination.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>NumberPagination
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$FigmaIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/b4/FigmaIcon.tsx [app-client] (ecmascript)");
"use client";
;
;
function NumberPagination({ current, last, onChange, label = "Halaman daftar alumni" }) {
    const pages = last <= 5 ? Array.from({
        length: last
    }, (_, index)=>index + 1) : [
        ...new Set([
            1,
            current,
            last
        ])
    ].sort((a, b)=>a - b);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
        className: "b4-pagination",
        "aria-label": label,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                "aria-label": "Halaman sebelumnya",
                disabled: current <= 1,
                onClick: ()=>onChange(current - 1),
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$FigmaIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    name: "previous",
                    size: 20
                }, void 0, false, {
                    fileName: "[project]/components/b4/NumberPagination.tsx",
                    lineNumber: 8,
                    columnNumber: 121
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/b4/NumberPagination.tsx",
                lineNumber: 8,
                columnNumber: 5
            }, this),
            pages.map((page, index)=>/*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                    className: "bc4-paginationItem",
                    children: [
                        index > 0 && page > pages[index - 1] + 1 && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                            className: "bc4-paginationEllipsis",
                            "aria-hidden": "true",
                            children: "..."
                        }, void 0, false, {
                            fileName: "[project]/components/b4/NumberPagination.tsx",
                            lineNumber: 9,
                            columnNumber: 126
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                            type: "button",
                            "aria-label": `Halaman ${page}`,
                            "aria-current": current === page ? "page" : undefined,
                            onClick: ()=>onChange(page),
                            children: page
                        }, void 0, false, {
                            fileName: "[project]/components/b4/NumberPagination.tsx",
                            lineNumber: 9,
                            columnNumber: 197
                        }, this)
                    ]
                }, page, true, {
                    fileName: "[project]/components/b4/NumberPagination.tsx",
                    lineNumber: 9,
                    columnNumber: 33
                }, this)),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                "aria-label": "Halaman selanjutnya",
                disabled: current >= last,
                onClick: ()=>onChange(current + 1),
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$b4$2f$FigmaIcon$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                    name: "next",
                    size: 20
                }, void 0, false, {
                    fileName: "[project]/components/b4/NumberPagination.tsx",
                    lineNumber: 10,
                    columnNumber: 125
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/b4/NumberPagination.tsx",
                lineNumber: 10,
                columnNumber: 5
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/b4/NumberPagination.tsx",
        lineNumber: 7,
        columnNumber: 10
    }, this);
}
_c = NumberPagination;
var _c;
__turbopack_context__.k.register(_c, "NumberPagination");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/b4/demoStore.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ALUMNI",
    ()=>ALUMNI,
    "INITIAL_PROGRESS",
    ()=>INITIAL_PROGRESS,
    "STUDENTS",
    ()=>STUDENTS,
    "makeDemoRecommendations",
    ()=>makeDemoRecommendations,
    "progressFor",
    ()=>progressFor,
    "publishedFor",
    ()=>publishedFor,
    "rupiah",
    ()=>rupiah,
    "updateDemo",
    ()=>updateDemo,
    "useDemoData",
    ()=>useDemoData
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$admin$2f$b$2d$4$2f$scholarshipData$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/admin/b-4/scholarshipData.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
const STUDENTS = [
    {
        id: "bagas",
        name: "Bagas Wijaya",
        classroom: "XII MIPA 2",
        cohort: "2023"
    },
    {
        id: "nadia",
        name: "Nadia Putri Wicaksono",
        classroom: "XII MIPA 2",
        cohort: "2023"
    },
    {
        id: "rizky",
        name: "Rizky Pratama",
        classroom: "XII MIPA 1",
        cohort: "2022"
    }
];
const ALUMNI = [
    {
        id: "dian",
        name: "Dian Permata Sari",
        cohort: "2021",
        classroom: "XII IPS 2",
        university: "Universitas Indonesia",
        program: "S1 Psikologi",
        admission: "SNBP",
        scholarship: "KIP-Kuliah",
        faculty: "Fakultas Psikologi"
    },
    {
        id: "rizky",
        name: "Rizky Pratama",
        cohort: "2022",
        classroom: "XII MIPA 1",
        university: "Universitas Brawijaya",
        program: "S1 Teknik Informatika",
        admission: "SNBT",
        scholarship: "Beasiswa Unggulan",
        faculty: "Fakultas Ilmu Komputer"
    },
    {
        id: "nadia",
        name: "Nadia Putri",
        cohort: "2022",
        classroom: "XII MIPA 1",
        university: "Universitas Negeri Malang",
        program: "S1 Pendidikan Biologi",
        admission: "SNBP",
        scholarship: "Reguler",
        faculty: "Fakultas Matematika dan IPA"
    },
    {
        id: "bagas",
        name: "Bagas Wicaksono",
        cohort: "2021",
        classroom: "XII IPS 2",
        university: "Universitas Brawijaya",
        program: "S1 Ilmu Politik",
        admission: "SNBT",
        scholarship: "Tanoto Foundation",
        faculty: "Fakultas Ilmu Sosial dan Ilmu Politik"
    },
    {
        id: "alya",
        name: "Alya Sabrina",
        cohort: "2021",
        classroom: "XII MIPA 4",
        university: "Institut Teknologi Sepuluh Nopember",
        program: "S1 Teknik Elektro",
        admission: "SNBP",
        scholarship: "Beasiswa Prestasi",
        faculty: "Fakultas Teknologi Elektro"
    },
    {
        id: "fajar",
        name: "Fajar Ramadhan",
        cohort: "2022",
        classroom: "XII MIPA 1",
        university: "Politeknik Negeri Malang",
        program: "D4 Jaringan Telekomunikasi",
        admission: "Mandiri",
        scholarship: "Reguler",
        faculty: "Jurusan Teknik Elektro"
    }
];
const INITIAL_PROGRESS = [
    {
        semester: 3,
        period: "Ganjil 2025/2026",
        ipk: "3.82",
        kipk: "Tidak",
        scholarship: "Beasiswa Unggulan",
        ukt: "5000000",
        ipi: "0",
        showUkt: true,
        showIpi: false
    },
    {
        semester: 2,
        period: "Genap 2024/2025",
        ipk: "3.78",
        kipk: "Tidak",
        scholarship: "Beasiswa Unggulan",
        ukt: "5000000",
        ipi: "0",
        showUkt: true,
        showIpi: false
    },
    {
        semester: 1,
        period: "Ganjil 2024/2025",
        ipk: "3.75",
        kipk: "Tidak",
        scholarship: "-",
        ukt: "5000000",
        ipi: "0",
        showUkt: true,
        showIpi: false
    }
];
const initialCatalog = __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$admin$2f$b$2d$4$2f$scholarshipData$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["SCHOLARSHIPS"].map((item)=>({
        ...item,
        criteria: [
            "Memiliki prestasi akademik maupun non akademik",
            "Memenuhi persyaratan akademik sesuai ketentuan program",
            "Melengkapi dokumen persyaratan dari penyelenggara"
        ],
        provider: item.name.includes("Tanoto") ? "Tanoto Foundation" : "Kemendikbudristek",
        funding: "Penuh (UKT + Tunjangan)"
    }));
function initialRecommendations(studentId) {
    return [
        initialCatalog[0],
        initialCatalog[2],
        initialCatalog[3]
    ].map((item, index)=>({
            id: `${studentId}-${index + 1}`,
            scholarshipId: item.id,
            score: [
                86,
                82,
                79
            ][index],
            reason: [
                "Profil akademik dan prestasi siswa menunjukkan kesesuaian dengan kriteria program berdasarkan data contoh yang tersedia.",
                "Minat riset, kepemimpinan, dan keterlibatan organisasi relevan dengan fokus pengembangan program.",
                "Prestasi dan domisili siswa sesuai dengan cakupan program bantuan pendidikan."
            ][index],
            timing: "SMA Semester 6 / Menjelang Kelulusan",
            hidden: false
        }));
}
const initialData = {
    version: 1,
    catalog: initialCatalog,
    students: Object.fromEntries(STUDENTS.map((student)=>[
            student.id,
            {
                published: student.id === "bagas",
                items: initialRecommendations(student.id)
            }
        ])),
    progress: {},
    viewerId: "bagas"
};
const STORAGE_KEY = "eightracer-b4-demo-v1";
let snapshot = initialData;
let hydrated = false;
const listeners = new Set();
function hydrate() {
    if (hydrated || ("TURBOPACK compile-time value", "object") === "undefined") return;
    hydrated = true;
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const cached = raw ? JSON.parse(raw) : null;
        if (cached?.version === 1 && Array.isArray(cached.catalog) && cached.students && cached.progress && STUDENTS.some((student)=>student.id === cached.viewerId)) snapshot = cached;
    } catch  {}
    listeners.forEach((listener)=>listener());
}
function updateDemo(update) {
    hydrate();
    snapshot = update(snapshot);
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch  {}
    listeners.forEach((listener)=>listener());
}
function useDemoData() {
    _s();
    const data = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSyncExternalStore"])({
        "useDemoData.useSyncExternalStore[data]": (listener)=>{
            listeners.add(listener);
            return ({
                "useDemoData.useSyncExternalStore[data]": ()=>listeners.delete(listener)
            })["useDemoData.useSyncExternalStore[data]"];
        }
    }["useDemoData.useSyncExternalStore[data]"], {
        "useDemoData.useSyncExternalStore[data]": ()=>snapshot
    }["useDemoData.useSyncExternalStore[data]"], {
        "useDemoData.useSyncExternalStore[data]": ()=>initialData
    }["useDemoData.useSyncExternalStore[data]"]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])(hydrate, []);
    return data;
}
_s(useDemoData, "bMvCFOQo4phMlTAzJc3tKsVfWWg=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSyncExternalStore"]
    ];
});
function progressFor(data, alumniId) {
    return data.progress[alumniId] ?? INITIAL_PROGRESS;
}
function rupiah(value) {
    return `Rp ${Number(value || 0).toLocaleString("id-ID")}`;
}
function publishedFor(data, studentId) {
    const review = data.students[studentId];
    return review?.published ? review.items.filter((item)=>!item.hidden && data.catalog.some((catalog)=>catalog.id === item.scholarshipId && !catalog.archived)) : [];
}
function makeDemoRecommendations(catalog, studentId) {
    const unique = catalog.filter((item, index, items)=>!item.archived && items.findIndex((other)=>!other.archived && other.name === item.name) === index).slice(0, 3);
    return unique.map((item, index)=>({
            id: `${studentId}-${crypto.randomUUID()}`,
            scholarshipId: item.id,
            score: 86 - index * 4,
            reason: "Contoh alasan kecocokan berdasarkan profil akademik dan persyaratan katalog. Hasil ini belum berasal dari layanan AI.",
            timing: "Menjelang kelulusan / sesuai periode pendaftaran",
            hidden: false
        }));
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/b4-alumni-api.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "archiveAlumniProgress",
    ()=>archiveAlumniProgress,
    "commitAlumniProgress",
    ()=>commitAlumniProgress,
    "downloadProgressTemplate",
    ()=>downloadProgressTemplate,
    "getAlumniDetail",
    ()=>getAlumniDetail,
    "getAlumniPage",
    ()=>getAlumniPage,
    "getAlumniTimeline",
    ()=>getAlumniTimeline,
    "getTimelineAlumniPage",
    ()=>getTimelineAlumniPage,
    "previewAlumniProgress",
    ()=>previewAlumniProgress,
    "saveAlumniAdmission",
    ()=>saveAlumniAdmission,
    "saveAlumniProgress",
    ()=>saveAlumniProgress
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$fetch$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/b4-fetch.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$eightracer$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/eightracer-api.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$alumni$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/b4-alumni.ts [app-client] (ecmascript)");
;
;
;
async function request(path, options = {}) {
    const headers = new Headers({
        Accept: "application/json"
    });
    if (typeof options.body === "string") headers.set("Content-Type", "application/json");
    let response;
    try {
        response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$fetch$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["b4Fetch"])(`/api/b4/alumni${path}`, {
            cache: "no-store",
            credentials: "same-origin",
            headers,
            ...options
        });
    } catch (error) {
        if (options.signal?.aborted) throw error;
        throw new __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$eightracer$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiError"](0, "Aplikasi belum dapat dihubungi.");
    }
    const payload = await response.json().catch(()=>null);
    if (!response.ok) throw new __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$eightracer$2d$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ApiError"](response.status, payload?.message ?? "Data alumni belum dapat diproses.", payload?.errors ?? {}, false, payload?.session_expired === true);
    return payload;
}
function getAlumniPage(search, university, program, admission, page, signal) {
    return request(`?${(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$alumni$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["alumniQuery"])(search, university, program, admission, page)}`, {
        signal
    });
}
function getAlumniDetail(id, signal) {
    return request(`/${encodeURIComponent(id)}`, {
        signal
    });
}
function getTimelineAlumniPage(search, university, program, admission, page, signal) {
    return getAlumniPage(search, university, program, admission, page, signal);
}
function getAlumniTimeline(id, signal) {
    return request(`/${id}`, {
        signal
    });
}
function saveAlumniProgress(id, progressId, payload) {
    return request(`/${id}/college-progress${progressId ? "/" + progressId : ""}`, {
        method: progressId ? "PUT" : "POST",
        body: JSON.stringify(payload)
    });
}
function saveAlumniAdmission(id, payload) {
    return request(`/${encodeURIComponent(id)}/admission`, {
        method: "PUT",
        body: JSON.stringify(payload)
    });
}
function archiveAlumniProgress(id, progressId) {
    return request(`/${id}/college-progress/${progressId}`, {
        method: "DELETE",
        body: "{}"
    });
}
function previewAlumniProgress(id, file, numberFormat, signal) {
    const body = new FormData();
    body.set("file", file);
    body.set("number_format", numberFormat);
    return request(`/${id}/progress-imports`, {
        method: "POST",
        body,
        signal
    });
}
function commitAlumniProgress(id, batch) {
    return request(`/${id}/progress-imports/${batch.id}/commit`, {
        method: "POST",
        body: JSON.stringify({
            commit_digest: batch.commit_digest
        })
    });
}
async function downloadProgressTemplate(id) {
    const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$fetch$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["b4Fetch"])(`/api/b4/alumni/${id}/progress-template`, {
        credentials: "same-origin",
        cache: "no-store"
    });
    if (!response.ok) throw new Error("Template belum dapat diunduh.");
    const url = URL.createObjectURL(await response.blob()), anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `template-progres-alumni-${id}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/b4-alumni.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "alumniQuery",
    ()=>alumniQuery,
    "parseAlumniDetail",
    ()=>parseAlumniDetail,
    "parseAlumniPage",
    ()=>parseAlumniPage
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$scholarship$2d$evidence$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/b4-scholarship-evidence.ts [app-client] (ecmascript)");
;
function obj(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Data alumni belum dapat dibaca. Silakan coba lagi.");
    return value;
}
function text(value) {
    if (typeof value !== "string" || !value.trim() || value.length > 2000) throw new Error("Data alumni belum dapat dibaca. Silakan coba lagi.");
    return value;
}
function maybeText(value) {
    return value == null ? null : text(value);
}
function integer(value, min = 1) {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < min) throw new Error("Data alumni belum dapat dibaca. Silakan coba lagi.");
    return value;
}
function maybeInteger(value) {
    return value == null ? null : integer(value);
}
function decimal(value) {
    if (value == null) return null;
    if (typeof value !== "number" && typeof value !== "string" || typeof value === "string" && value.trim() === "" || !Number.isFinite(Number(value)) || Number(value) < 0) throw new Error("Data alumni belum dapat dibaca. Silakan coba lagi.");
    return Number(value);
}
function row(payload) {
    const data = obj(payload), university = obj(data.perguruan_tinggi);
    return {
        id: integer(data.id),
        studentId: integer(data.siswa_id),
        name: text(data.nama_lengkap),
        graduationYear: maybeInteger(data.tahun_lulus),
        university: text(university.nama_pt),
        universityId: integer(university.id),
        universityKind: maybeText(university.jenis_pt),
        studyProgram: text(data.program_studi),
        admissionPath: maybeText(data.jalur_masuk),
        admissionStatus: text(data.status_penerimaan),
        latestStatus: maybeText(data.status_terakhir)
    };
}
function parseAlumniPage(payload) {
    const data = obj(payload), filters = obj(data.filters);
    if (!Array.isArray(data.data) || !Array.isArray(filters.universities) || !Array.isArray(filters.study_programs) || !Array.isArray(filters.admission_paths)) throw new Error("Data alumni belum dapat dibaca. Silakan coba lagi.");
    const page = {
        data: data.data.map(row),
        currentPage: integer(data.current_page),
        lastPage: integer(data.last_page),
        perPage: integer(data.per_page),
        total: integer(data.total, 0),
        filters: {
            universities: filters.universities.map((value)=>{
                const item = obj(value);
                return {
                    value: String(integer(item.id)),
                    label: text(item.nama_pt)
                };
            }),
            studyPrograms: filters.study_programs.map(text),
            admissionPaths: filters.admission_paths.map(text)
        }
    };
    if (page.data.length > page.perPage || page.data.length > page.total) throw new Error("Data alumni belum dapat dibaca. Silakan coba lagi.");
    return page;
}
function parseAlumniDetail(payload) {
    const data = obj(obj(payload).data);
    const kipApplicant = data.is_pelamar_kipk ?? null;
    if (typeof data.has_nisn !== "boolean" || !Array.isArray(data.progress) || kipApplicant !== null && typeof kipApplicant !== "boolean") throw new Error("Data alumni belum dapat dibaca. Silakan coba lagi.");
    return {
        ...row(data),
        scholarshipEvidence: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$scholarship$2d$evidence$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["parseScholarshipEvidence"])(data.scholarship_summary),
        hasNisn: data.has_nisn,
        classroom: maybeText(data.kelas_terakhir),
        degree: maybeText(data.strata_pendidikan),
        admissionPathRaw: maybeText(data.jalur_masuk_raw ?? data.jalur_masuk),
        admissionSubpath: maybeText(data.sub_jalur_mandiri),
        choice: maybeInteger(data.pilihan_ke),
        admissionYear: maybeInteger(data.tahun_masuk_pt),
        admissionDate: maybeText(data.tanggal_masuk_pt),
        isKipApplicant: kipApplicant,
        reportScore: decimal(data.nilai_rapor_pendaftaran),
        utbkScore: decimal(data.skor_utbk),
        catalogOptions: (Array.isArray(data.catalog_options) ? data.catalog_options : []).map((value)=>{
            const item = obj(value);
            return {
                id: integer(item.id),
                name: text(item.nama_beasiswa)
            };
        }),
        universityOptions: (Array.isArray(data.university_options) ? data.university_options : []).map((value)=>{
            const item = obj(value);
            return {
                id: integer(item.id),
                name: text(item.nama_pt),
                kind: maybeText(item.jenis_pt)
            };
        }),
        progress: data.progress.map((value)=>{
            const item = obj(value);
            if (item.penerima_kipk !== null && typeof item.penerima_kipk !== "boolean" || !Array.isArray(item.beasiswa)) throw new Error("Data alumni belum dapat dibaca. Silakan coba lagi.");
            const gpa = decimal(item.ipk_terkini);
            if (gpa !== null && gpa > 4) throw new Error("Data alumni belum dapat dibaca. Silakan coba lagi.");
            return {
                id: integer(item.id),
                revision: maybeInteger(item.revision),
                updatedAt: maybeText(item.tanggal_update),
                published: item.is_published === true,
                publishFinancials: item.publish_financials === true,
                semester: maybeInteger(item.semester),
                period: maybeText(item.periode),
                status: maybeText(item.status_pendidikan),
                gpa,
                kipk: item.penerima_kipk,
                ukt: decimal(item.nominal_ukt),
                ipi: decimal(item.nominal_ipi),
                scholarships: item.beasiswa.map((value)=>{
                    const scholarship = obj(value);
                    return {
                        id: integer(scholarship.beasiswa_id),
                        name: maybeText(scholarship.nama_beasiswa),
                        status: text(scholarship.status),
                        amount: decimal(scholarship.nominal_beasiswa),
                        durationNote: maybeText(scholarship.keterangan_durasi)
                    };
                })
            };
        })
    };
}
function alumniQuery(search, university, program, admission, page) {
    const query = new URLSearchParams({
        page: String(page)
    });
    if (search.trim()) query.set("search", search.trim());
    if (university) query.set("perguruan_tinggi_id", university);
    if (program) query.set("program_studi", program);
    if (admission) query.set("jalur_masuk", admission);
    return query.toString();
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/b4-progress.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "blankProgress",
    ()=>blankProgress,
    "educationStatus",
    ()=>educationStatus,
    "educationStatusLabels",
    ()=>educationStatusLabels,
    "formFromProgress",
    ()=>formFromProgress,
    "newProgressForAlumni",
    ()=>newProgressForAlumni,
    "periodLocked",
    ()=>periodLocked,
    "progressNeedsCompletion",
    ()=>progressNeedsCompletion,
    "progressPayload",
    ()=>progressPayload,
    "progressScholarshipOptions",
    ()=>progressScholarshipOptions
]);
function blankProgress() {
    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());
    const pick = (type)=>parts.find((item)=>item.type === type)?.value;
    return {
        id: null,
        period: "",
        semester: "",
        status: "",
        date: `${pick("year")}-${pick("month")}-${pick("day")}`,
        gpa: "",
        kipk: "",
        ukt: "",
        ipi: "",
        awardIds: []
    };
}
function newProgressForAlumni(alumni) {
    const form = blankProgress();
    const latestStatus = new Map();
    for (const row of alumni.progress)for (const award of row.scholarships){
        if (!latestStatus.has(award.id)) latestStatus.set(award.id, award.status);
    }
    form.awardIds = [
        ...latestStatus
    ].filter(([, status])=>status === "diterima").map(([id])=>String(id));
    const evidence = alumni.scholarshipEvidence;
    if (!evidence.needsReview && evidence.kipk !== null) form.kipk = evidence.kipk ? "1" : "0";
    return form;
}
function progressScholarshipOptions(alumni) {
    const options = new Map(alumni.catalogOptions.map((item)=>[
            item.id,
            item.name
        ]));
    // An award remains part of the alumnus' record even when its catalog program is archived.
    for (const row of alumni.progress)for (const award of row.scholarships){
        if (award.name && !options.has(award.id)) options.set(award.id, award.name);
    }
    return new Map([
        ...options
    ].sort((a, b)=>a[1].localeCompare(b[1], "id-ID") || a[0] - b[0]));
}
function formFromProgress(row) {
    return {
        id: row.id,
        period: row.period ?? "",
        semester: row.semester === null ? "" : String(row.semester),
        status: row.status ?? "",
        date: row.updatedAt ?? "",
        gpa: row.gpa === null ? "" : String(row.gpa),
        kipk: row.kipk === true ? "1" : row.kipk === false ? "0" : "",
        ukt: row.ukt === null ? "" : String(row.ukt),
        ipi: row.ipi === null ? "" : String(row.ipi),
        awardIds: row.scholarships.filter((award)=>award.status === "diterima").map((award)=>String(award.id))
    };
}
function periodLocked(row) {
    return Boolean(row?.period);
}
function progressNeedsCompletion(row) {
    return !row.period || row.semester === null || row.status === null;
}
function progressPayload(form, previous, mandiri) {
    if (!form.period.trim() || !/^[1-9]\d*$/.test(form.semester) || Number(form.semester) > 40 || ![
        "aktif",
        "cuti",
        "lulus",
        "nonaktif"
    ].includes(form.status) || !/^\d{4}-\d{2}-\d{2}$/.test(form.date)) throw new Error("Lengkapi periode, semester, status pendidikan, dan tanggal pembaruan.");
    const amount = (value, max)=>{
        if (!value.trim()) return null;
        const number = Number(value);
        if (!Number.isFinite(number) || number < 0 || number > max) throw new Error("Periksa IPK serta nominal biaya.");
        return number;
    };
    const chosen = new Set(form.awardIds.map(Number));
    const retained = previous?.scholarships.filter((award)=>award.status !== "diterima" && !chosen.has(award.id)) ?? [];
    return {
        periode: form.period.trim(),
        semester: Number(form.semester),
        status_pendidikan: form.status,
        tanggal_update: form.date,
        ipk_terkini: amount(form.gpa, 4),
        penerima_kipk: form.kipk === "" ? null : form.kipk === "1",
        nominal_ukt: amount(form.ukt, 9999999999999),
        nominal_ipi: mandiri ? amount(form.ipi, 9999999999999) : null,
        beasiswa: [
            ...retained.map((award)=>({
                    beasiswa_id: award.id,
                    status_beasiswa: award.status,
                    nominal_beasiswa: award.amount
                })),
            ...[
                ...chosen
            ].map((awardId)=>({
                    beasiswa_id: awardId,
                    status_beasiswa: "diterima",
                    nominal_beasiswa: previous?.scholarships.find((award)=>award.id === awardId)?.amount ?? null
                }))
        ]
    };
}
const educationStatusLabels = {
    aktif: "Aktif",
    cuti: "Cuti",
    lulus: "Lulus",
    nonaktif: "Nonaktif"
};
function educationStatus(value) {
    return value ? educationStatusLabels[value] ?? value : "-";
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/b4-scholarship-evidence.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "kipEvidenceLabel",
    ()=>kipEvidenceLabel,
    "kipStatusLabel",
    ()=>kipStatusLabel,
    "parseScholarshipEvidence",
    ()=>parseScholarshipEvidence,
    "scholarshipEvidenceLabel",
    ()=>scholarshipEvidenceLabel
]);
function parseScholarshipEvidence(value) {
    if (value == null) return {
        kipk: null,
        needsReview: false,
        programs: []
    };
    if (typeof value !== "object" || Array.isArray(value)) throw new Error("Catatan beasiswa alumni tidak valid.");
    const row = value;
    if (row.penerima_kipk !== null && typeof row.penerima_kipk !== "boolean" || !Array.isArray(row.beasiswa)) throw new Error("Catatan beasiswa alumni tidak valid.");
    return {
        kipk: row.penerima_kipk,
        needsReview: row.needs_review === true,
        programs: row.beasiswa.map((value)=>{
            if (!value || typeof value !== "object") throw new Error("Catatan beasiswa alumni tidak valid.");
            const item = value;
            if (typeof item.nama_beasiswa !== "string" || typeof item.status !== "string" || typeof item.source !== "string") throw new Error("Catatan beasiswa alumni tidak valid.");
            return {
                name: item.nama_beasiswa,
                status: item.status,
                source: item.source
            };
        })
    };
}
function scholarshipEvidenceLabel(value) {
    return value.programs.filter((p)=>p.status === "diterima" || p.status === "catatan_sekolah").map((p)=>p.name + (p.status === "catatan_sekolah" ? " (catatan sekolah)" : "")).join(", ") || "-";
}
function kipStatusLabel(value) {
    return value === true ? "Penerima" : value === false ? "Bukan penerima" : "Belum diketahui";
}
function kipEvidenceLabel(value) {
    return value.needsReview ? "Perlu verifikasi" : kipStatusLabel(value.kipk);
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/display-copy.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "displayTitle",
    ()=>displayTitle
]);
/** Presentation only: keep source values unchanged for searching, editing and saving. */ const abbreviations = new Map([
    'AI',
    'API',
    'CSV',
    'PDF',
    'IPK',
    'IPI',
    'UKT',
    'KIP',
    'KIP-K',
    'KIPK',
    'PIP',
    'PKH',
    'KIS',
    'NIS',
    'NISN',
    'SMA',
    'SMAN',
    'SMK',
    'MA',
    'PT',
    'PTN',
    'PTS',
    'SNBP',
    'SNBT',
    'UTBK',
    'TKA',
    'RIASEC',
    'MI',
    'BK',
    'UM',
    'UB',
    'UGM',
    'UI',
    'ITS',
    'ITB',
    'IPB',
    'UIN',
    'UNMUL',
    'UNAIR',
    'UNPAD',
    'UNDIP',
    'UNNES',
    'UNESA',
    'UNY',
    'UNJ',
    'UPH',
    'BINUS',
    'TELADAN',
    'D1',
    'D2',
    'D3',
    'D4',
    'S1',
    'S2',
    'S3',
    'I',
    'II',
    'III',
    'IV',
    'V',
    'VI',
    'VII',
    'VIII',
    'IX',
    'X',
    'XI',
    'XII',
    'IELTS',
    'TOEFL',
    'ITP',
    'TPA',
    'WA',
    'RT',
    'RW'
].map((value)=>[
        value.toLocaleLowerCase('id-ID'),
        value
    ]));
abbreviations.set('loa', 'LoA');
abbreviations.set('ibt', 'iBT');
const connectors = new Set([
    'dan',
    'atau',
    'di',
    'ke',
    'dari',
    'untuk',
    'dengan',
    'yang',
    'pada',
    'of',
    'and',
    'the'
]);
function displayTitle(value) {
    if (value == null || value === '') return '-';
    if (typeof value !== 'string') return String(value);
    let index = 0;
    return value.trim().replace(/\bIP[- ]Kumulatif\b/gi, 'IPK Kumulatif').replace(/_/g, ' ').replace(/[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*/gu, (word)=>{
        const lower = word.toLocaleLowerCase('id-ID');
        const first = index++ === 0;
        const abbreviation = abbreviations.get(lower);
        if (abbreviation) return abbreviation;
        if (!first && connectors.has(lower)) return lower;
        // Keep intentional brand spelling such as Eightracer and iBT; normalize all-caps source text.
        if (word !== word.toLocaleUpperCase('id-ID') && word !== lower && /[\p{Lu}]/u.test(word.slice(1))) return word;
        return lower.charAt(0).toLocaleUpperCase('id-ID') + lower.slice(1);
    });
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/eightracer-api.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ApiError",
    ()=>ApiError,
    "api",
    ()=>api,
    "apiRequest",
    ()=>apiRequest
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
class ApiError extends Error {
    status;
    errors;
    localSessionCleared;
    sessionExpired;
    constructor(status, message, errors = {}, localSessionCleared = false, sessionExpired = false){
        super(message), this.status = status, this.errors = errors, this.localSessionCleared = localSessionCleared, this.sessionExpired = sessionExpired;
        this.name = "ApiError";
    }
}
const baseUrl = __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "");
function apiUrl(path) {
    if (!baseUrl) throw new Error("NEXT_PUBLIC_API_BASE_URL belum diatur.");
    if (!path.startsWith("/") || path.startsWith("//") || path.includes("://")) {
        throw new Error("Path API harus relatif, misalnya /faq.");
    }
    return `${baseUrl}${path}`;
}
async function apiRequest(path, options = {}) {
    const headers = new Headers({
        Accept: "application/json"
    });
    let body;
    if (options.body !== undefined) {
        if (typeof FormData !== "undefined" && options.body instanceof FormData) {
            body = options.body;
        } else {
            headers.set("Content-Type", "application/json");
            body = JSON.stringify(options.body);
        }
    }
    const response = await fetch(apiUrl(path), {
        method: options.method ?? "GET",
        headers,
        body,
        credentials: "omit",
        signal: options.signal
    });
    const payload = response.status === 204 ? null : await response.json().catch(()=>null);
    if (!response.ok) {
        const object = payload && typeof payload === "object" ? payload : {};
        const errors = object.errors && typeof object.errors === "object" ? object.errors : {};
        const message = typeof object.message === "string" ? object.message : `Permintaan API gagal (${response.status}).`;
        throw new ApiError(response.status, message, errors);
    }
    return payload;
}
async function sessionRequest(path, options = {}) {
    let response;
    try {
        response = await fetch(`/api/auth/${path}`, {
            method: path === "me" ? "GET" : "POST",
            headers: {
                Accept: "application/json",
                ...path === "me" ? {} : {
                    "Content-Type": "application/json"
                }
            },
            body: path === "me" ? undefined : JSON.stringify(options.body ?? {}),
            credentials: "same-origin",
            cache: "no-store",
            signal: options.signal
        });
    } catch (error) {
        if (options.signal?.aborted) throw error;
        throw new ApiError(0, "Aplikasi belum dapat dihubungi. Periksa koneksi dan coba lagi.");
    }
    const payload = await response.json().catch(()=>null);
    const object = payload && typeof payload === "object" ? payload : {};
    if (!response.ok) {
        throw new ApiError(response.status, typeof object.message === "string" ? object.message : "Permintaan autentikasi gagal.", object.errors && typeof object.errors === "object" ? object.errors : {}, object.local_session_cleared === true, object.session_expired === true);
    }
    return payload;
}
const api = {
    faq: ()=>apiRequest("/faq"),
    login: (credentials)=>sessionRequest("login", {
            body: credentials
        }),
    me: (signal)=>sessionRequest("me", {
            signal
        }),
    logout: ()=>sessionRequest("logout")
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);})()

//# sourceMappingURL=_1k8f40_02vdku._.js.map