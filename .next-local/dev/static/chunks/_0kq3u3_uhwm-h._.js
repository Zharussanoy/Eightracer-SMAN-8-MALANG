(()=>{"use strict";(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/components/login/CircularPortalReveal.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>CircularPortalReveal
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/render/components/motion/proxy.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/framer-motion/dist/es/utils/reduced-motion/use-reduced-motion.mjs [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
'use client';
;
function CircularPortalReveal({ transition, logoRef }) {
    _s();
    const prefersReducedMotion = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducedMotion"])();
    if (transition.phase === 'idle') return null;
    const isFlyingOrHandoff = transition.phase === 'flying' || transition.phase === 'handoff';
    const isHandoff = transition.phase === 'handoff';
    const { origin, userName, roleLabel, flightTarget } = transition;
    const targetX = isFlyingOrHandoff && !prefersReducedMotion ? flightTarget.deltaX : 0;
    const targetY = isFlyingOrHandoff && !prefersReducedMotion ? flightTarget.deltaY : 0;
    const targetScale = isFlyingOrHandoff && !prefersReducedMotion ? flightTarget.scale : 1;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        role: "status",
        "aria-live": "polite",
        "aria-label": `Selamat datang, ${userName}`,
        className: `fixed inset-0 z-50 select-none ${isFlyingOrHandoff ? 'pointer-events-none' : ''}`,
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                initial: prefersReducedMotion ? {
                    opacity: 0
                } : {
                    clipPath: `circle(0px at ${origin.x}px ${origin.y}px)`,
                    opacity: 1
                },
                animate: prefersReducedMotion ? {
                    opacity: isFlyingOrHandoff ? 0 : 1
                } : {
                    clipPath: `circle(150% at ${origin.x}px ${origin.y}px)`,
                    opacity: isFlyingOrHandoff ? 0 : 1
                },
                transition: {
                    clipPath: {
                        duration: prefersReducedMotion ? 0.2 : 0.85,
                        ease: [
                            0.16,
                            1,
                            0.3,
                            1
                        ]
                    },
                    opacity: {
                        duration: prefersReducedMotion ? 0.2 : 0.75,
                        ease: 'easeInOut'
                    }
                },
                className: "absolute inset-0 bg-gradient-to-br from-[#4C0E8F] to-[#310861]"
            }, void 0, false, {
                fileName: "[project]/components/login/CircularPortalReveal.tsx",
                lineNumber: 47,
                columnNumber: 7
            }, this),
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "relative z-10 flex h-full w-full flex-col items-center justify-center px-6 text-center text-white",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex flex-col items-center max-w-lg w-full",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "relative mb-7 flex items-center justify-center",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                                    initial: prefersReducedMotion ? {
                                        opacity: 0
                                    } : {
                                        scale: 0.6,
                                        opacity: 0
                                    },
                                    animate: prefersReducedMotion ? {
                                        opacity: isFlyingOrHandoff ? 0 : 1
                                    } : {
                                        scale: isFlyingOrHandoff ? 0.85 : 1,
                                        opacity: isFlyingOrHandoff ? 0 : 1
                                    },
                                    transition: {
                                        delay: isFlyingOrHandoff ? 0 : prefersReducedMotion ? 0 : 0.28,
                                        duration: prefersReducedMotion ? 0.2 : isFlyingOrHandoff ? 0.35 : 0.5,
                                        ease: 'easeOut'
                                    },
                                    className: "absolute inset-0 rounded-3xl bg-white shadow-2xl"
                                }, void 0, false, {
                                    fileName: "[project]/components/login/CircularPortalReveal.tsx",
                                    lineNumber: 82,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "relative p-3.5",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                                        ref: logoRef,
                                        style: {
                                            transformOrigin: 'center center'
                                        },
                                        initial: prefersReducedMotion ? {
                                            opacity: 0
                                        } : {
                                            scale: 0.6,
                                            opacity: 0,
                                            x: 0,
                                            y: 0
                                        },
                                        animate: prefersReducedMotion ? {
                                            opacity: isFlyingOrHandoff ? 0 : 1
                                        } : {
                                            scale: isFlyingOrHandoff ? targetScale : 1,
                                            opacity: isHandoff ? 0 : 1,
                                            x: targetX,
                                            y: targetY
                                        },
                                        transition: isFlyingOrHandoff && !prefersReducedMotion ? {
                                            x: {
                                                duration: 0.95,
                                                ease: [
                                                    0.22,
                                                    1,
                                                    0.36,
                                                    1
                                                ]
                                            },
                                            y: {
                                                duration: 0.95,
                                                ease: [
                                                    0.12,
                                                    0.9,
                                                    0.25,
                                                    1
                                                ]
                                            },
                                            scale: {
                                                duration: 0.95,
                                                ease: [
                                                    0.16,
                                                    1,
                                                    0.3,
                                                    1
                                                ]
                                            },
                                            opacity: {
                                                duration: 0.15,
                                                ease: 'easeOut'
                                            }
                                        } : {
                                            delay: prefersReducedMotion ? 0 : 0.28,
                                            duration: prefersReducedMotion ? 0.2 : 0.5,
                                            ease: 'easeOut'
                                        },
                                        className: "w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("img", {
                                            src: "/images/logo.svg",
                                            alt: "Logo SMAN 8 Malang",
                                            className: "w-full h-full object-contain"
                                        }, void 0, false, {
                                            fileName: "[project]/components/login/CircularPortalReveal.tsx",
                                            lineNumber: 141,
                                            columnNumber: 17
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/login/CircularPortalReveal.tsx",
                                        lineNumber: 107,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/login/CircularPortalReveal.tsx",
                                    lineNumber: 106,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/login/CircularPortalReveal.tsx",
                            lineNumber: 81,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].p, {
                            initial: prefersReducedMotion ? {
                                opacity: 0
                            } : {
                                opacity: 0,
                                y: 12
                            },
                            animate: prefersReducedMotion ? {
                                opacity: isFlyingOrHandoff ? 0 : 1
                            } : {
                                opacity: isFlyingOrHandoff ? 0 : 1,
                                y: isFlyingOrHandoff ? -6 : 0
                            },
                            transition: {
                                delay: isFlyingOrHandoff ? 0 : prefersReducedMotion ? 0 : 0.45,
                                duration: prefersReducedMotion ? 0.15 : isFlyingOrHandoff ? 0.35 : 0.42,
                                ease: [
                                    0.16,
                                    1,
                                    0.3,
                                    1
                                ]
                            },
                            className: "text-[11px] sm:text-xs font-bold tracking-[0.22em] uppercase text-amber-300/95 mb-2.5",
                            children: roleLabel
                        }, void 0, false, {
                            fileName: "[project]/components/login/CircularPortalReveal.tsx",
                            lineNumber: 151,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].h2, {
                            initial: prefersReducedMotion ? {
                                opacity: 0
                            } : {
                                opacity: 0,
                                y: 12
                            },
                            animate: prefersReducedMotion ? {
                                opacity: isFlyingOrHandoff ? 0 : 1
                            } : {
                                opacity: isFlyingOrHandoff ? 0 : 1,
                                y: isFlyingOrHandoff ? -6 : 0
                            },
                            transition: {
                                delay: isFlyingOrHandoff ? 0 : prefersReducedMotion ? 0 : 0.58,
                                duration: prefersReducedMotion ? 0.15 : isFlyingOrHandoff ? 0.35 : 0.45,
                                ease: [
                                    0.16,
                                    1,
                                    0.3,
                                    1
                                ]
                            },
                            className: "text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white mb-7",
                            children: [
                                "Selamat Datang, ",
                                userName,
                                "!"
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/login/CircularPortalReveal.tsx",
                            lineNumber: 178,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                            animate: {
                                opacity: isFlyingOrHandoff ? 0 : 1
                            },
                            transition: {
                                duration: 0.35
                            },
                            className: "w-48 sm:w-56 h-1.5 rounded-full bg-white/20 overflow-hidden",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$render$2f$components$2f$motion$2f$proxy$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["motion"].div, {
                                initial: {
                                    scaleX: 0
                                },
                                animate: {
                                    scaleX: 1
                                },
                                transition: {
                                    delay: prefersReducedMotion ? 0 : 0.38,
                                    duration: prefersReducedMotion ? 0.4 : 1.05,
                                    ease: 'easeInOut'
                                },
                                className: "h-full w-full origin-left rounded-full bg-amber-400"
                            }, void 0, false, {
                                fileName: "[project]/components/login/CircularPortalReveal.tsx",
                                lineNumber: 210,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/login/CircularPortalReveal.tsx",
                            lineNumber: 205,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/login/CircularPortalReveal.tsx",
                    lineNumber: 79,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/login/CircularPortalReveal.tsx",
                lineNumber: 78,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/login/CircularPortalReveal.tsx",
        lineNumber: 38,
        columnNumber: 5
    }, this);
}
_s(CircularPortalReveal, "VVlbsF4XHDtJtLWyDw/S3b1ysqw=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$framer$2d$motion$2f$dist$2f$es$2f$utils$2f$reduced$2d$motion$2f$use$2d$reduced$2d$motion$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useReducedMotion"]
    ];
});
_c = CircularPortalReveal;
var _c;
__turbopack_context__.k.register(_c, "CircularPortalReveal");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/shared/ConditionalNavbar.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>ConditionalNavbar
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$shared$2f$Navbar$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/shared/Navbar.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
function ConditionalNavbar() {
    _s();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    const hideOnRoutes = [
        "/login"
    ];
    if (hideOnRoutes.includes(pathname)) {
        return null;
    }
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$shared$2f$Navbar$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {}, void 0, false, {
        fileName: "[project]/components/shared/ConditionalNavbar.tsx",
        lineNumber: 15,
        columnNumber: 12
    }, this);
}
_s(ConditionalNavbar, "xbyQPtUVMO7MNj7WjJlpdWqRcTo=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"]
    ];
});
_c = ConditionalNavbar;
var _c;
__turbopack_context__.k.register(_c, "ConditionalNavbar");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/shared/DevRoleSwitcher.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>DevRoleSwitcher
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$context$2f$UserContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/context/UserContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/shield-alert.mjs [app-client] (ecmascript) <export default as ShieldAlert>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-down.mjs [app-client] (ecmascript) <export default as ChevronDown>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$up$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronUp$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-up.mjs [app-client] (ecmascript) <export default as ChevronUp>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/check.mjs [app-client] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/sparkles.mjs [app-client] (ecmascript) <export default as Sparkles>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/users.mjs [app-client] (ecmascript) <export default as Users>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$graduation$2d$cap$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__GraduationCap$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/graduation-cap.mjs [app-client] (ecmascript) <export default as GraduationCap>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/book-open.mjs [app-client] (ecmascript) <export default as BookOpen>");
;
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
const ROLES = [
    {
        preset: "admin",
        label: "Admin",
        roleType: "admin",
        badge: "Superadmin",
        description: "Akses Semua Fitur",
        colorClass: {
            activeBorder: "border-red-400 ring-2 ring-red-400/20",
            activeBg: "bg-red-50/60",
            badgeBg: "bg-red-100",
            badgeText: "text-red-700",
            dot: "bg-red-500"
        },
        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__["ShieldAlert"], {
            className: "w-4 h-4 text-red-600 shrink-0"
        }, void 0, false, {
            fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
            lineNumber: 46,
            columnNumber: 11
        }, ("TURBOPACK compile-time value", void 0))
    },
    {
        preset: "siswa_alumni",
        label: "Alumni",
        roleType: "alumni",
        badge: "Siswa Lulus",
        description: "Akses Alumni",
        colorClass: {
            activeBorder: "border-emerald-400 ring-2 ring-emerald-400/20",
            activeBg: "bg-emerald-50/60",
            badgeBg: "bg-emerald-100",
            badgeText: "text-emerald-700",
            dot: "bg-emerald-500"
        },
        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$graduation$2d$cap$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__GraduationCap$3e$__["GraduationCap"], {
            className: "w-4 h-4 text-emerald-600 shrink-0"
        }, void 0, false, {
            fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
            lineNumber: 61,
            columnNumber: 11
        }, ("TURBOPACK compile-time value", void 0))
    },
    {
        preset: "guru",
        label: "Guru",
        roleType: "guru",
        badge: "Wali Kelas",
        description: "Akses Wali Kelas",
        colorClass: {
            activeBorder: "border-blue-400 ring-2 ring-blue-400/20",
            activeBg: "bg-blue-50/60",
            badgeBg: "bg-blue-100",
            badgeText: "text-blue-700",
            dot: "bg-blue-500"
        },
        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$book$2d$open$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__BookOpen$3e$__["BookOpen"], {
            className: "w-4 h-4 text-blue-600 shrink-0"
        }, void 0, false, {
            fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
            lineNumber: 76,
            columnNumber: 11
        }, ("TURBOPACK compile-time value", void 0))
    },
    {
        preset: "siswa_aktif",
        label: "Siswa",
        roleType: "siswa",
        badge: "Kelas XII",
        description: "Akses Siswa",
        colorClass: {
            activeBorder: "border-purple-400 ring-2 ring-purple-400/20",
            activeBg: "bg-purple-50/60",
            badgeBg: "bg-purple-100",
            badgeText: "text-purple-700",
            dot: "bg-purple-500"
        },
        icon: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__["Users"], {
            className: "w-4 h-4 text-purple-600 shrink-0"
        }, void 0, false, {
            fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
            lineNumber: 91,
            columnNumber: 11
        }, ("TURBOPACK compile-time value", void 0))
    }
];
function DevRoleSwitcher() {
    _s();
    const [isOpen, setIsOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const { currentPreset, switchRole, getDisplayRole, authStatus } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$context$2f$UserContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUser"])();
    const displayRole = getDisplayRole();
    const activeOption = ROLES.find((r)=>r.preset === currentPreset) || ROLES[3];
    if (("TURBOPACK compile-time value", "development") !== "development" || __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_B4_SAMPLE_VALUES !== "true" || authStatus !== "anonymous") return null;
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("aside", {
        "aria-label": "Development Role Switcher",
        className: "fixed bottom-4 right-4 z-50 font-sans print:hidden",
        children: [
            !isOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                type: "button",
                onClick: ()=>setIsOpen(true),
                className: "flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-slate-900/95 hover:bg-slate-900 text-white shadow-xl shadow-slate-950/20 border border-slate-700 backdrop-blur-md transition-all hover:scale-105 cursor-pointer text-xs font-semibold",
                title: "Klik untuk membuka Pengalih Role Simulasi Dev",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex items-center gap-1.5 text-amber-300 font-extrabold text-[11px] tracking-wide uppercase",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                className: "w-3.5 h-3.5 text-amber-400 animate-pulse"
                            }, void 0, false, {
                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                lineNumber: 119,
                                columnNumber: 13
                            }, this),
                            "Role Dev:"
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                        lineNumber: 118,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                        className: "flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-800 text-white text-[11px] font-bold border border-slate-700",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                className: `w-2 h-2 rounded-full ${activeOption.colorClass.dot}`
                            }, void 0, false, {
                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                lineNumber: 124,
                                columnNumber: 13
                            }, this),
                            displayRole.label
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                        lineNumber: 123,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$up$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronUp$3e$__["ChevronUp"], {
                        className: "w-3.5 h-3.5 text-slate-400"
                    }, void 0, false, {
                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                        lineNumber: 130,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                lineNumber: 112,
                columnNumber: 9
            }, this),
            isOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "w-80 sm:w-96 rounded-2xl bg-white shadow-2xl border border-slate-200/90 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-200",
                children: [
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "bg-gradient-to-r from-slate-900 via-slate-800 to-purple-950 text-white px-4 py-3 flex items-center justify-between",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-2",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "p-1 rounded-lg bg-white/10 text-amber-300",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$sparkles$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Sparkles$3e$__["Sparkles"], {
                                            className: "w-4 h-4"
                                        }, void 0, false, {
                                            fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                            lineNumber: 141,
                                            columnNumber: 17
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                        lineNumber: 140,
                                        columnNumber: 15
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h4", {
                                                className: "text-xs font-bold tracking-tight",
                                                children: "Simulasi Role (Dev Mode)"
                                            }, void 0, false, {
                                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                                lineNumber: 144,
                                                columnNumber: 17
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-[10px] text-slate-300",
                                                children: "Uji antarmuka tiap peran tanpa login"
                                            }, void 0, false, {
                                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                                lineNumber: 147,
                                                columnNumber: 17
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                        lineNumber: 143,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                lineNumber: 139,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>setIsOpen(false),
                                className: "p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors cursor-pointer",
                                title: "Tutup Switcher",
                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__["ChevronDown"], {
                                    className: "w-4 h-4"
                                }, void 0, false, {
                                    fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                    lineNumber: 159,
                                    columnNumber: 15
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                lineNumber: 153,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                        lineNumber: 138,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-3 space-y-2 max-h-[70vh] overflow-y-auto",
                        children: ROLES.map((roleOpt)=>{
                            const isCurrent = currentPreset === roleOpt.preset;
                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>{
                                    switchRole(roleOpt.preset);
                                },
                                className: `w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer flex items-start justify-between gap-3 ${isCurrent ? `${roleOpt.colorClass.activeBorder} ${roleOpt.colorClass.activeBg}` : "border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/80 bg-white"}`,
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "flex items-start gap-2.5 min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "mt-0.5",
                                                children: roleOpt.icon
                                            }, void 0, false, {
                                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                                lineNumber: 181,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "min-w-0",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex items-center gap-1.5 flex-wrap",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: "text-xs font-bold text-slate-900",
                                                                children: roleOpt.label
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                                                lineNumber: 184,
                                                                columnNumber: 25
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                className: `text-[10px] font-bold px-2 py-0.5 rounded-full ${roleOpt.colorClass.badgeBg} ${roleOpt.colorClass.badgeText}`,
                                                                children: roleOpt.badge
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                                                lineNumber: 187,
                                                                columnNumber: 25
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                                        lineNumber: 183,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-[11px] text-slate-500 leading-tight mt-1 line-clamp-2",
                                                        children: roleOpt.description
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                                        lineNumber: 193,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                                lineNumber: 182,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                        lineNumber: 180,
                                        columnNumber: 19
                                    }, this),
                                    isCurrent && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "shrink-0 p-1 rounded-full bg-purple-600 text-white shadow-xs",
                                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                            className: "w-3.5 h-3.5"
                                        }, void 0, false, {
                                            fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                            lineNumber: 201,
                                            columnNumber: 23
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                        lineNumber: 200,
                                        columnNumber: 21
                                    }, this)
                                ]
                            }, roleOpt.preset, true, {
                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                lineNumber: 169,
                                columnNumber: 17
                            }, this);
                        })
                    }, void 0, false, {
                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                        lineNumber: 164,
                        columnNumber: 11
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "px-4 py-2 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-500 font-medium",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                children: [
                                    "Role aktif:",
                                    " ",
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("strong", {
                                        className: "text-slate-800",
                                        children: displayRole.label
                                    }, void 0, false, {
                                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                        lineNumber: 213,
                                        columnNumber: 15
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                lineNumber: 211,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>setIsOpen(false),
                                className: "text-[#5F089E] font-bold hover:underline cursor-pointer",
                                children: "Sembunyikan"
                            }, void 0, false, {
                                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                                lineNumber: 215,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                        lineNumber: 210,
                        columnNumber: 11
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
                lineNumber: 136,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/shared/DevRoleSwitcher.tsx",
        lineNumber: 106,
        columnNumber: 5
    }, this);
}
_s(DevRoleSwitcher, "20NSz2Yxf8WIlqfewCAA1ewSwcU=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$context$2f$UserContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUser"]
    ];
});
_c = DevRoleSwitcher;
var _c;
__turbopack_context__.k.register(_c, "DevRoleSwitcher");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/shared/Navbar.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Navbar
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/app-dir/link.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__ = __turbopack_context__.i("[project]/node_modules/next/dist/client/image-component.js [app-client] (ecmascript) <export Image as default>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/chevron-down.mjs [app-client] (ecmascript) <export default as ChevronDown>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/menu.mjs [app-client] (ecmascript) <export default as Menu>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/x.mjs [app-client] (ecmascript) <export default as X>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/arrow-up-right.mjs [app-client] (ecmascript) <export default as ArrowUpRight>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$user$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__User$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/user.mjs [app-client] (ecmascript) <export default as User>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/log-out.mjs [app-client] (ecmascript) <export default as LogOut>");
var __TURBOPACK__imported__module__$5b$project$5d2f$context$2f$UserContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/context/UserContext.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$useLoginHref$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/useLoginHref.ts [app-client] (ecmascript)");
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
function Navbar() {
    _s();
    const [mobileMenuOpen, setMobileMenuOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [servicesDropdownOpen, setServicesDropdownOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [profileDropdownOpen, setProfileDropdownOpen] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const dropdownRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])();
    const { isLoggedIn, authUser, currentUser, logout } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$context$2f$UserContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUser"])();
    const { loginHref, rememberCurrentPath } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$useLoginHref$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLoginHref"])();
    const pemetaanProfilNilaiHref = !isLoggedIn ? "/login" : authUser ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$context$2f$UserContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getHomeRoute"])(authUser) : currentUser.role === "siswa" ? "/siswa/b-1" : currentUser.role === "guru" ? "/guru/b-1" : "/admin/b-1";
    const isHome = pathname === "/";
    const isTeam = pathname === "/tim-pengembang";
    const isProfile = pathname === "/profile";
    // Menutup dropdown profile saat klik di luar area
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "Navbar.useEffect": ()=>{
            function handleClickOutside(event) {
                if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                    setProfileDropdownOpen(false);
                }
            }
            document.addEventListener("mousedown", handleClickOutside);
            return ({
                "Navbar.useEffect": ()=>document.removeEventListener("mousedown", handleClickOutside)
            })["Navbar.useEffect"];
        }
    }["Navbar.useEffect"], []);
    // Fungsi pembantu untuk mengambil inisial nama
    const getInitials = (name)=>{
        if (!name) return "U";
        return name.charAt(0).toUpperCase();
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("header", {
        className: "sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-purple-100 transition-all",
        children: [
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "flex items-center justify-between h-20",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            href: "/",
                            className: "flex items-center gap-4 group",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    "data-brand-logo": "true",
                                    className: "w-12 h-12 relative rounded-2xl overflow-hidden shadow-md shadow-purple-900/20 group-hover:scale-105 transition-transform flex items-center justify-center bg-[#5F089E] shrink-0",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__["default"], {
                                        src: "/images/logo.svg",
                                        alt: "Eightracer Logo",
                                        width: 48,
                                        height: 48,
                                        className: "w-full h-full object-contain"
                                    }, void 0, false, {
                                        fileName: "[project]/components/shared/Navbar.tsx",
                                        lineNumber: 62,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/shared/Navbar.tsx",
                                    lineNumber: 58,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex flex-col leading-none gap-1",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-2xl font-black tracking-tight text-slate-900 group-hover:text-[#5F089E] transition-colors",
                                            children: "Eightracer"
                                        }, void 0, false, {
                                            fileName: "[project]/components/shared/Navbar.tsx",
                                            lineNumber: 71,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-[10px] font-bold tracking-wider text-[#5F089E] uppercase",
                                            children: "SMAN 8 MALANG"
                                        }, void 0, false, {
                                            fileName: "[project]/components/shared/Navbar.tsx",
                                            lineNumber: 74,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/shared/Navbar.tsx",
                                    lineNumber: 70,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/shared/Navbar.tsx",
                            lineNumber: 57,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("nav", {
                            className: "hidden md:flex items-center gap-8 text-sm font-medium text-slate-600",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                    href: "/",
                                    className: `transition-colors ${isHome ? "text-[#5F089E] font-semibold" : "hover:text-[#5F089E]"}`,
                                    children: "Beranda"
                                }, void 0, false, {
                                    fileName: "[project]/components/shared/Navbar.tsx",
                                    lineNumber: 82,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                    href: isHome ? "#tentang" : "/#tentang",
                                    className: "hover:text-[#5F089E] transition-colors",
                                    children: "Tentang Kami"
                                }, void 0, false, {
                                    fileName: "[project]/components/shared/Navbar.tsx",
                                    lineNumber: 89,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "relative",
                                    onMouseEnter: ()=>setServicesDropdownOpen(true),
                                    onMouseLeave: ()=>setServicesDropdownOpen(false),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                            href: isHome ? "#layanan" : "/#layanan",
                                            className: "flex items-center gap-1.5 hover:text-[#5F089E] py-2 transition-colors cursor-pointer",
                                            onClick: ()=>setServicesDropdownOpen(false),
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "Layanan"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/shared/Navbar.tsx",
                                                    lineNumber: 106,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$chevron$2d$down$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ChevronDown$3e$__["ChevronDown"], {
                                                    className: `w-4 h-4 transition-transform duration-200 ${servicesDropdownOpen ? "rotate-180 text-[#5F089E]" : ""}`
                                                }, void 0, false, {
                                                    fileName: "[project]/components/shared/Navbar.tsx",
                                                    lineNumber: 107,
                                                    columnNumber: 17
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/shared/Navbar.tsx",
                                            lineNumber: 101,
                                            columnNumber: 15
                                        }, this),
                                        servicesDropdownOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "absolute top-full left-0 w-64 pt-2 animate-in fade-in slide-in-from-top-2 duration-150 z-50",
                                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "bg-white rounded-2xl shadow-xl shadow-purple-950/10 border border-purple-100 p-2 space-y-1",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                        href: pemetaanProfilNilaiHref,
                                                        className: "flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-purple-50 text-slate-700 hover:text-[#5F089E] text-xs font-semibold transition-colors",
                                                        onClick: ()=>setServicesDropdownOpen(false),
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "Pemetaan Profil Nilai"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                                lineNumber: 120,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__["ArrowUpRight"], {
                                                                className: "w-3.5 h-3.5 opacity-50"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                                lineNumber: 121,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/shared/Navbar.tsx",
                                                        lineNumber: 115,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                        href: "/siswa/b2",
                                                        className: "flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-purple-50 text-slate-700 hover:text-[#5F089E] text-xs font-semibold transition-colors",
                                                        onClick: ()=>setServicesDropdownOpen(false),
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "Kelolosan Seleksi PTN"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                                lineNumber: 128,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__["ArrowUpRight"], {
                                                                className: "w-3.5 h-3.5 opacity-50"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                                lineNumber: 129,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/shared/Navbar.tsx",
                                                        lineNumber: 123,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                        href: "/direktori-alumni",
                                                        className: "flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-purple-50 text-slate-700 hover:text-[#5F089E] text-xs font-semibold transition-colors",
                                                        onClick: ()=>setServicesDropdownOpen(false),
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "Direktori Alumni & Strategi PTN"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                                lineNumber: 136,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__["ArrowUpRight"], {
                                                                className: "w-3.5 h-3.5 opacity-50"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                                lineNumber: 137,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/shared/Navbar.tsx",
                                                        lineNumber: 131,
                                                        columnNumber: 21
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                        href: "/admin/alumni-perguruan-tinggi",
                                                        className: "flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-purple-50 text-slate-700 hover:text-[#5F089E] text-xs font-semibold transition-colors",
                                                        onClick: ()=>setServicesDropdownOpen(false),
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                children: "Alumni dan Beasiswa"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                                lineNumber: 144,
                                                                columnNumber: 23
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$arrow$2d$up$2d$right$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ArrowUpRight$3e$__["ArrowUpRight"], {
                                                                className: "w-3.5 h-3.5 opacity-50"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                                lineNumber: 145,
                                                                columnNumber: 23
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/shared/Navbar.tsx",
                                                        lineNumber: 139,
                                                        columnNumber: 21
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                lineNumber: 114,
                                                columnNumber: 19
                                            }, this)
                                        }, void 0, false, {
                                            fileName: "[project]/components/shared/Navbar.tsx",
                                            lineNumber: 113,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/shared/Navbar.tsx",
                                    lineNumber: 96,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                    href: "/tim-pengembang",
                                    className: `transition-colors ${isTeam ? "text-[#5F089E] font-semibold" : "hover:text-[#5F089E]"}`,
                                    children: "Tim Pengembang"
                                }, void 0, false, {
                                    fileName: "[project]/components/shared/Navbar.tsx",
                                    lineNumber: 152,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/shared/Navbar.tsx",
                            lineNumber: 81,
                            columnNumber: 11
                        }, this),
                        isLoggedIn ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "hidden md:flex items-center gap-3 relative",
                            ref: dropdownRef,
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    onClick: ()=>setProfileDropdownOpen(!profileDropdownOpen),
                                    className: `relative w-10 h-10 rounded-full border-2 transition-all cursor-pointer overflow-hidden flex items-center justify-center bg-purple-50 ${isProfile || profileDropdownOpen ? "border-[#5F089E] shadow-sm ring-2 ring-purple-500/20" : "border-slate-200 hover:border-purple-300"}`,
                                    "aria-expanded": profileDropdownOpen,
                                    title: currentUser.name,
                                    children: currentUser.avatar ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__["default"], {
                                        src: currentUser.avatar,
                                        alt: currentUser.name,
                                        fill: true,
                                        className: "object-cover"
                                    }, void 0, false, {
                                        fileName: "[project]/components/shared/Navbar.tsx",
                                        lineNumber: 174,
                                        columnNumber: 19
                                    }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                        className: "text-sm font-bold text-[#5F089E]",
                                        children: getInitials(currentUser.name)
                                    }, void 0, false, {
                                        fileName: "[project]/components/shared/Navbar.tsx",
                                        lineNumber: 181,
                                        columnNumber: 19
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/shared/Navbar.tsx",
                                    lineNumber: 163,
                                    columnNumber: 15
                                }, this),
                                profileDropdownOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "absolute right-0 top-full mt-2 w-56 pt-1 animate-in fade-in slide-in-from-top-2 duration-150 z-50",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "bg-white rounded-2xl shadow-xl shadow-purple-950/10 border border-purple-100 p-2 space-y-1",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "px-3 py-2 border-b border-slate-100 mb-1",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-xs font-bold text-slate-900 truncate",
                                                        children: currentUser.name
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/shared/Navbar.tsx",
                                                        lineNumber: 192,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                        className: "text-[11px] text-slate-500 truncate",
                                                        children: currentUser.email || "Akun Terverifikasi"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/shared/Navbar.tsx",
                                                        lineNumber: 193,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                lineNumber: 191,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                                href: "/profile",
                                                onClick: ()=>setProfileDropdownOpen(false),
                                                className: "flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-purple-50 text-slate-700 hover:text-[#5F089E] text-xs font-semibold transition-colors",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$user$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__User$3e$__["User"], {
                                                        className: "w-4 h-4 text-purple-600"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/shared/Navbar.tsx",
                                                        lineNumber: 201,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "Lihat Profil"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/shared/Navbar.tsx",
                                                        lineNumber: 202,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                lineNumber: 196,
                                                columnNumber: 21
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                                onClick: ()=>{
                                                    setProfileDropdownOpen(false);
                                                    if (logout) logout();
                                                },
                                                className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-red-50 text-red-600 text-xs font-semibold transition-colors text-left",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                                        className: "w-4 h-4 text-red-500"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/shared/Navbar.tsx",
                                                        lineNumber: 212,
                                                        columnNumber: 23
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        children: "Log Out"
                                                    }, void 0, false, {
                                                        fileName: "[project]/components/shared/Navbar.tsx",
                                                        lineNumber: 213,
                                                        columnNumber: 23
                                                    }, this)
                                                ]
                                            }, void 0, true, {
                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                lineNumber: 205,
                                                columnNumber: 21
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/shared/Navbar.tsx",
                                        lineNumber: 190,
                                        columnNumber: 19
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/shared/Navbar.tsx",
                                    lineNumber: 189,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/shared/Navbar.tsx",
                            lineNumber: 162,
                            columnNumber: 13
                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "hidden md:flex items-center gap-4",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: loginHref,
                                onClick: rememberCurrentPath,
                                className: "text-sm font-semibold text-white bg-[#5F089E] hover:bg-[#4d0680] active:bg-[#3d0566] px-6 py-2.5 rounded-full shadow-md shadow-purple-900/25 hover:shadow-lg transition-all transform hover:-translate-y-0.5",
                                children: "Masuk"
                            }, void 0, false, {
                                fileName: "[project]/components/shared/Navbar.tsx",
                                lineNumber: 221,
                                columnNumber: 15
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/shared/Navbar.tsx",
                            lineNumber: 220,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex md:hidden",
                            children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                type: "button",
                                onClick: ()=>setMobileMenuOpen(!mobileMenuOpen),
                                className: "p-2 rounded-xl text-slate-700 hover:text-purple-700 hover:bg-purple-50 transition-colors",
                                "aria-label": "Buka menu navigasi",
                                children: mobileMenuOpen ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$x$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__X$3e$__["X"], {
                                    className: "w-6 h-6"
                                }, void 0, false, {
                                    fileName: "[project]/components/shared/Navbar.tsx",
                                    lineNumber: 239,
                                    columnNumber: 17
                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$menu$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Menu$3e$__["Menu"], {
                                    className: "w-6 h-6"
                                }, void 0, false, {
                                    fileName: "[project]/components/shared/Navbar.tsx",
                                    lineNumber: 241,
                                    columnNumber: 17
                                }, this)
                            }, void 0, false, {
                                fileName: "[project]/components/shared/Navbar.tsx",
                                lineNumber: 232,
                                columnNumber: 13
                            }, this)
                        }, void 0, false, {
                            fileName: "[project]/components/shared/Navbar.tsx",
                            lineNumber: 231,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/shared/Navbar.tsx",
                    lineNumber: 55,
                    columnNumber: 9
                }, this)
            }, void 0, false, {
                fileName: "[project]/components/shared/Navbar.tsx",
                lineNumber: 54,
                columnNumber: 7
            }, this),
            mobileMenuOpen && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                className: "md:hidden border-t border-purple-100 bg-white px-4 pt-4 pb-6 space-y-4 animate-in slide-in-from-top-2 duration-150",
                children: [
                    isLoggedIn && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "p-3 bg-purple-50/70 rounded-2xl border border-purple-100 space-y-3",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "flex items-center gap-3",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "relative w-10 h-10 rounded-full overflow-hidden border border-purple-300 shrink-0 flex items-center justify-center bg-white",
                                        children: currentUser.avatar ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$image$2d$component$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__Image__as__default$3e$__["default"], {
                                            src: currentUser.avatar,
                                            alt: currentUser.name,
                                            fill: true,
                                            className: "object-cover"
                                        }, void 0, false, {
                                            fileName: "[project]/components/shared/Navbar.tsx",
                                            lineNumber: 256,
                                            columnNumber: 21
                                        }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-sm font-bold text-[#5F089E]",
                                            children: getInitials(currentUser.name)
                                        }, void 0, false, {
                                            fileName: "[project]/components/shared/Navbar.tsx",
                                            lineNumber: 263,
                                            columnNumber: 21
                                        }, this)
                                    }, void 0, false, {
                                        fileName: "[project]/components/shared/Navbar.tsx",
                                        lineNumber: 254,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "min-w-0",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-sm font-bold text-slate-900 truncate",
                                                children: currentUser.name
                                            }, void 0, false, {
                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                lineNumber: 269,
                                                columnNumber: 19
                                            }, this),
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                className: "text-xs text-slate-500 truncate",
                                                children: currentUser.email || "Akun Terverifikasi"
                                            }, void 0, false, {
                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                lineNumber: 272,
                                                columnNumber: 19
                                            }, this)
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/shared/Navbar.tsx",
                                        lineNumber: 268,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/shared/Navbar.tsx",
                                lineNumber: 253,
                                columnNumber: 15
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                className: "grid grid-cols-2 gap-2 pt-2 border-t border-purple-200/60",
                                children: [
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                        href: "/profile",
                                        onClick: ()=>setMobileMenuOpen(false),
                                        className: "flex items-center justify-center gap-1.5 py-2 px-3 bg-white rounded-xl border border-purple-200 text-xs font-bold text-[#5F089E] shadow-2xs hover:bg-purple-50 transition-colors",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$user$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__User$3e$__["User"], {
                                                className: "w-3.5 h-3.5"
                                            }, void 0, false, {
                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                lineNumber: 284,
                                                columnNumber: 19
                                            }, this),
                                            "Profil"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/shared/Navbar.tsx",
                                        lineNumber: 279,
                                        columnNumber: 17
                                    }, this),
                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                        onClick: ()=>{
                                            setMobileMenuOpen(false);
                                            if (logout) logout();
                                        },
                                        className: "flex items-center justify-center gap-1.5 py-2 px-3 bg-white rounded-xl border border-red-200 text-xs font-bold text-red-600 shadow-2xs hover:bg-red-50 transition-colors",
                                        children: [
                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$log$2d$out$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__LogOut$3e$__["LogOut"], {
                                                className: "w-3.5 h-3.5"
                                            }, void 0, false, {
                                                fileName: "[project]/components/shared/Navbar.tsx",
                                                lineNumber: 294,
                                                columnNumber: 19
                                            }, this),
                                            "Log Out"
                                        ]
                                    }, void 0, true, {
                                        fileName: "[project]/components/shared/Navbar.tsx",
                                        lineNumber: 287,
                                        columnNumber: 17
                                    }, this)
                                ]
                            }, void 0, true, {
                                fileName: "[project]/components/shared/Navbar.tsx",
                                lineNumber: 278,
                                columnNumber: 15
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/shared/Navbar.tsx",
                        lineNumber: 252,
                        columnNumber: 13
                    }, this),
                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "flex flex-col space-y-2 font-medium text-slate-700",
                        children: [
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: "/",
                                onClick: ()=>setMobileMenuOpen(false),
                                className: `px-3 py-2 rounded-lg transition-colors ${isHome ? "text-purple-700 font-semibold bg-purple-50" : "hover:bg-purple-50"}`,
                                children: "Beranda"
                            }, void 0, false, {
                                fileName: "[project]/components/shared/Navbar.tsx",
                                lineNumber: 302,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: isHome ? "#tentang" : "/#tentang",
                                onClick: ()=>setMobileMenuOpen(false),
                                className: "px-3 py-2 rounded-lg hover:bg-purple-50",
                                children: "Tentang Kami"
                            }, void 0, false, {
                                fileName: "[project]/components/shared/Navbar.tsx",
                                lineNumber: 310,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: isHome ? "#layanan" : "/#layanan",
                                onClick: ()=>setMobileMenuOpen(false),
                                className: "px-3 py-2 rounded-lg hover:bg-purple-50",
                                children: "Layanan"
                            }, void 0, false, {
                                fileName: "[project]/components/shared/Navbar.tsx",
                                lineNumber: 317,
                                columnNumber: 13
                            }, this),
                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                                href: "/tim-pengembang",
                                onClick: ()=>setMobileMenuOpen(false),
                                className: `px-3 py-2 rounded-lg transition-colors ${isTeam ? "text-purple-700 font-semibold bg-purple-50" : "hover:bg-purple-50"}`,
                                children: "Tim Pengembang"
                            }, void 0, false, {
                                fileName: "[project]/components/shared/Navbar.tsx",
                                lineNumber: 324,
                                columnNumber: 13
                            }, this)
                        ]
                    }, void 0, true, {
                        fileName: "[project]/components/shared/Navbar.tsx",
                        lineNumber: 301,
                        columnNumber: 11
                    }, this),
                    !isLoggedIn && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                        className: "pt-4 border-t border-purple-100 flex flex-col gap-2",
                        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$client$2f$app$2d$dir$2f$link$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                            href: loginHref,
                            onClick: ()=>{
                                rememberCurrentPath();
                                setMobileMenuOpen(false);
                            },
                            className: "w-full text-center py-2.5 rounded-full font-semibold text-white bg-[#5F089E] hover:bg-[#4d0680] transition-colors shadow-md shadow-purple-900/20",
                            children: "Masuk"
                        }, void 0, false, {
                            fileName: "[project]/components/shared/Navbar.tsx",
                            lineNumber: 336,
                            columnNumber: 15
                        }, this)
                    }, void 0, false, {
                        fileName: "[project]/components/shared/Navbar.tsx",
                        lineNumber: 335,
                        columnNumber: 13
                    }, this)
                ]
            }, void 0, true, {
                fileName: "[project]/components/shared/Navbar.tsx",
                lineNumber: 250,
                columnNumber: 9
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/components/shared/Navbar.tsx",
        lineNumber: 53,
        columnNumber: 5
    }, this);
}
_s(Navbar, "AA37h+Icw4UaC/BftOtatGWTdO4=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"],
        __TURBOPACK__imported__module__$5b$project$5d2f$context$2f$UserContext$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useUser"],
        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$useLoginHref$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useLoginHref"]
    ];
});
_c = Navbar;
var _c;
__turbopack_context__.k.register(_c, "Navbar");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/context/LoginTransitionContext.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "LoginTransitionProvider",
    ()=>LoginTransitionProvider,
    "useLoginTransition",
    ()=>useLoginTransition
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$login$2f$CircularPortalReveal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/login/CircularPortalReveal.tsx [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
const DEFAULT_FLIGHT_TARGET = {
    deltaX: 0,
    deltaY: 0,
    scale: 1
};
const FALLBACK_TARGET_RECT = {
    left: 48,
    top: 24,
    width: 40,
    height: 40
};
const DEFAULT_STATE = {
    phase: "idle",
    origin: {
        x: 0,
        y: 0
    },
    userName: "",
    roleLabel: "",
    flightTarget: DEFAULT_FLIGHT_TARGET
};
const LoginTransitionContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])({
    transition: DEFAULT_STATE,
    startLoginTransition: ()=>{}
});
function getRolePortalLabel(user) {
    if (!user) return "PORTAL RENCANA STUDI";
    if (user.role === "siswa") return "PORTAL RENCANA STUDI • SISWA";
    if (user.role === "guru") {
        return user.profil?.sub_peran === "guru_bk" ? "PORTAL ADMINISTRATOR • GURU BK" : "PORTAL WALI KELAS • GURU";
    }
    return "PORTAL ADMINISTRATOR";
}
function getUserDisplayName(user) {
    if (!user) return "Pengguna";
    return user.nama_lengkap?.trim() || user.username || "Pengguna";
}
function findVisibleBrandLogoRect() {
    if (typeof document === "undefined") return null;
    const candidates = document.querySelectorAll('[data-brand-logo="true"]');
    for (const el of candidates){
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
            return {
                left: rect.left,
                top: rect.top,
                width: rect.width,
                height: rect.height
            };
        }
    }
    return null;
}
function LoginTransitionProvider({ children }) {
    _s();
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"])();
    const [transition, setTransition] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(DEFAULT_STATE);
    const logoRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const timersRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])([]);
    const pollIntervalRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(null);
    const clearAllTimers = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LoginTransitionProvider.useCallback[clearAllTimers]": ()=>{
            timersRef.current.forEach({
                "LoginTransitionProvider.useCallback[clearAllTimers]": (id)=>clearTimeout(id)
            }["LoginTransitionProvider.useCallback[clearAllTimers]"]);
            timersRef.current = [];
            if (pollIntervalRef.current) {
                clearInterval(pollIntervalRef.current);
                pollIntervalRef.current = null;
            }
        }
    }["LoginTransitionProvider.useCallback[clearAllTimers]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "LoginTransitionProvider.useEffect": ()=>{
            return ({
                "LoginTransitionProvider.useEffect": ()=>clearAllTimers()
            })["LoginTransitionProvider.useEffect"];
        }
    }["LoginTransitionProvider.useEffect"], [
        clearAllTimers
    ]);
    const startLoginTransition = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "LoginTransitionProvider.useCallback[startLoginTransition]": ({ origin, user, targetRoute })=>{
            clearAllTimers();
            setTransition({
                phase: "portal",
                origin,
                userName: getUserDisplayName(user),
                roleLabel: getRolePortalLabel(user),
                flightTarget: DEFAULT_FLIGHT_TARGET
            });
            const triggerFlight = {
                "LoginTransitionProvider.useCallback[startLoginTransition].triggerFlight": (targetRect)=>{
                    const logoRect = logoRef.current?.getBoundingClientRect();
                    const logoCenterX = logoRect ? logoRect.left + logoRect.width / 2 : window.innerWidth / 2;
                    const logoCenterY = logoRect ? logoRect.top + logoRect.height / 2 : window.innerHeight / 2;
                    const logoWidth = logoRect && logoRect.width > 0 ? logoRect.width : 80;
                    const targetCenterX = targetRect.left + targetRect.width / 2;
                    const targetCenterY = targetRect.top + targetRect.height / 2;
                    const computedTarget = {
                        deltaX: targetCenterX - logoCenterX,
                        deltaY: targetCenterY - logoCenterY,
                        scale: targetRect.width / logoWidth
                    };
                    setTransition({
                        "LoginTransitionProvider.useCallback[startLoginTransition].triggerFlight": (prev)=>prev.phase === "portal" ? {
                                ...prev,
                                phase: "flying",
                                flightTarget: computedTarget
                            } : prev
                    }["LoginTransitionProvider.useCallback[startLoginTransition].triggerFlight"]);
                    const handoffTimer = setTimeout({
                        "LoginTransitionProvider.useCallback[startLoginTransition].triggerFlight.handoffTimer": ()=>{
                            setTransition({
                                "LoginTransitionProvider.useCallback[startLoginTransition].triggerFlight.handoffTimer": (prev)=>prev.phase === "flying" ? {
                                        ...prev,
                                        phase: "handoff"
                                    } : prev
                            }["LoginTransitionProvider.useCallback[startLoginTransition].triggerFlight.handoffTimer"]);
                        }
                    }["LoginTransitionProvider.useCallback[startLoginTransition].triggerFlight.handoffTimer"], 900);
                    const endTimer = setTimeout({
                        "LoginTransitionProvider.useCallback[startLoginTransition].triggerFlight.endTimer": ()=>{
                            setTransition(DEFAULT_STATE);
                        }
                    }["LoginTransitionProvider.useCallback[startLoginTransition].triggerFlight.endTimer"], 1050);
                    timersRef.current.push(handoffTimer, endTimer);
                }
            }["LoginTransitionProvider.useCallback[startLoginTransition].triggerFlight"];
            const navTimer = setTimeout({
                "LoginTransitionProvider.useCallback[startLoginTransition].navTimer": ()=>{
                    router.replace(targetRoute);
                    const pollStartedAt = Date.now();
                    const POLL_INTERVAL_MS = 50;
                    const MAX_WAIT_MS = 800;
                    pollIntervalRef.current = setInterval({
                        "LoginTransitionProvider.useCallback[startLoginTransition].navTimer": ()=>{
                            const foundRect = findVisibleBrandLogoRect();
                            const elapsed = Date.now() - pollStartedAt;
                            if (foundRect || elapsed >= MAX_WAIT_MS) {
                                if (pollIntervalRef.current) {
                                    clearInterval(pollIntervalRef.current);
                                    pollIntervalRef.current = null;
                                }
                                triggerFlight(foundRect ?? FALLBACK_TARGET_RECT);
                            }
                        }
                    }["LoginTransitionProvider.useCallback[startLoginTransition].navTimer"], POLL_INTERVAL_MS);
                }
            }["LoginTransitionProvider.useCallback[startLoginTransition].navTimer"], 1450);
            timersRef.current = [
                navTimer
            ];
        }
    }["LoginTransitionProvider.useCallback[startLoginTransition]"], [
        clearAllTimers,
        router
    ]);
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(LoginTransitionContext.Provider, {
        value: {
            transition,
            startLoginTransition
        },
        children: [
            children,
            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$login$2f$CircularPortalReveal$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"], {
                transition: transition,
                logoRef: logoRef
            }, void 0, false, {
                fileName: "[project]/context/LoginTransitionContext.tsx",
                lineNumber: 223,
                columnNumber: 7
            }, this)
        ]
    }, void 0, true, {
        fileName: "[project]/context/LoginTransitionContext.tsx",
        lineNumber: 216,
        columnNumber: 5
    }, this);
}
_s(LoginTransitionProvider, "Hv+cRApjQ04AVouyuKLyh/qQOQk=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRouter"]
    ];
});
_c = LoginTransitionProvider;
function useLoginTransition() {
    _s1();
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(LoginTransitionContext);
}
_s1(useLoginTransition, "gDsCjeeItUuvgOWf1v4qoK9RF6k=");
var _c;
__turbopack_context__.k.register(_c, "LoginTransitionProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/context/UserContext.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MOCK_USERS",
    ()=>MOCK_USERS,
    "UserProvider",
    ()=>UserProvider,
    "getHomeRoute",
    ()=>getHomeRoute,
    "useUser",
    ()=>useUser
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/lib/api.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shared$2d$token$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/shared-token.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$useB4Session$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/useB4Session.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shared$2d$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/shared-auth.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature(), _s1 = __turbopack_context__.k.signature();
"use client";
;
;
;
;
const MOCK_USERS = {
    siswa_aktif: {
        id: "user-1",
        name: "Ahmad Faiz Pratama",
        email: "faiz.siswa@sman8malang.sch.id",
        avatar: "/team/b3-ismail.png",
        role: "siswa",
        statusSiswa: "aktif",
        nisn: "0058291032",
        kelas: "XII MIPA 3",
        nilaiRataRata: 92.4,
        targetPtn: "Institut Teknologi Bandung",
        targetProdi: "Teknik Informatika",
        targetPtnAlt: "Universitas Brawijaya",
        targetProdiAlt: "Sistem Informasi",
        jalurTarget: "SNBP"
    },
    siswa_alumni: {
        id: "user-2",
        name: "Nabila Azzahra, S.Kom",
        email: "nabila.alumni@alumni.sman8malang.sch.id",
        avatar: "/team/b1-naysilla.png",
        role: "siswa",
        statusSiswa: "lulus",
        tahunLulus: 2022,
        angkatan: "Alumni 2022",
        nisn: "0038910291",
        ptnKampus: "Universitas Brawijaya",
        prodiKampus: "Teknik Informatika",
        jalurDiterima: "SNBP (Jalur Prestasi)",
        pekerjaan: "Software Engineer di Tech Unicorn Jakarta",
        linkedinUrl: "https://linkedin.com"
    },
    guru: {
        id: "user-3",
        name: "Drs. Bambang Hidayat, M.Pd",
        email: "bambang.guru@sman8malang.sch.id",
        avatar: "/team/b2-yan-hasby.png",
        role: "guru",
        nip: "19750812 200212 1 003",
        mataPelajaran: "Matematika Peminatan",
        waliKelas: "XII MIPA 3",
        totalSiswaBinaan: 36
    },
    admin: {
        id: "user-4",
        name: "Admin Smarihasta (Superadmin)",
        email: "superadmin@sman8malang.sch.id",
        avatar: "/team/b3-hafiidz.png",
        role: "admin",
        adminLevel: "Super Administrator - Tim B3"
    }
};
function getHomeRoute(user) {
    if (!user) return "/login";
    if (user.role === "siswa") return "/siswa/b-1";
    if (user.role === "guru") {
        return user.profil?.sub_peran === "guru_bk" ? "/admin/b-1" : "/guru/b-1";
    }
    return "/admin/b-1";
}
function avatarDataUri(initials) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><rect width="96" height="96" fill="#EDE0FF"/><text x="50%" y="54%" font-family="sans-serif" font-size="38" font-weight="700" fill="#5F089E" text-anchor="middle" dominant-baseline="middle">${initials}</text></svg>`;
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
function toUserProfile(user) {
    const p = user.profil ?? {};
    const initials = (p.inisial || user.nama_lengkap?.slice(0, 2) || "US").toUpperCase();
    const avatar = p.foto_profil_url || avatarDataUri(initials);
    const base = {
        id: `api-${user.id}`,
        name: user.nama_lengkap || user.username,
        avatar
    };
    if (user.role === "siswa") {
        return {
            ...base,
            email: p.email || "",
            role: "siswa",
            statusSiswa: "aktif",
            nisn: p.nisn || undefined,
            kelas: p.kelas || undefined
        };
    }
    if (user.role === "guru") {
        return {
            ...base,
            email: "",
            role: "guru",
            nip: p.nip || undefined,
            waliKelas: p.kelas_binaan?.nama_kelas
        };
    }
    return {
        ...base,
        email: "",
        role: "admin",
        adminLevel: "Administrator"
    };
}
const UserContext = /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["createContext"])(undefined);
function presetForAuthUser(user) {
    if (user.role === "administrator") return "admin";
    if (user.role === "guru") return "guru";
    return "siswa_aktif";
}
const SESSION_EXPIRY_HOURS = 12;
const SESSION_EXPIRY_MS = SESSION_EXPIRY_HOURS * 60 * 60 * 1000; // 12 Jam
const AUTH_USER_KEY = "eightracer_auth_user";
const SESSION_EXPIRES_AT_KEY = "eightracer_session_expires_at";
const IS_LOGGED_IN_KEY = "eightracer_is_logged_in";
const ROLE_PRESET_KEY = "eightracer_user_role_preset";
function UserProvider({ children }) {
    _s();
    const [currentPreset, setCurrentPreset] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("siswa_aktif");
    const [currentUser, setCurrentUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(MOCK_USERS.siswa_aktif);
    const [isLoggedIn, setIsLoggedIn] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [authUser, setAuthUser] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [authReady, setAuthReady] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const applyAuthUser = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "UserProvider.useCallback[applyAuthUser]": (user, expiresAt)=>{
            setAuthUser(user);
            setCurrentPreset(presetForAuthUser(user));
            setCurrentUser(toUserProfile(user));
            setIsLoggedIn(true);
            try {
                localStorage.setItem(IS_LOGGED_IN_KEY, "true");
                localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
                localStorage.setItem(ROLE_PRESET_KEY, presetForAuthUser(user));
                const serverExpiry = expiresAt ? Date.parse(expiresAt) : NaN;
                if (Number.isFinite(serverExpiry)) localStorage.setItem(SESSION_EXPIRES_AT_KEY, String(serverExpiry));
                else if (!localStorage.getItem(SESSION_EXPIRES_AT_KEY)) localStorage.setItem(SESSION_EXPIRES_AT_KEY, String(Date.now() + SESSION_EXPIRY_MS));
            } catch  {
            // Ignore
            }
        }
    }["UserProvider.useCallback[applyAuthUser]"], []);
    const clearAuth = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "UserProvider.useCallback[clearAuth]": ()=>{
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shared$2d$token$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setToken"])(null);
            setAuthUser(null);
            setIsLoggedIn(false);
            // Close only the legacy local cookie; do not issue another BE logout.
            void fetch("/api/auth/session", {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                signal: AbortSignal.timeout(5_000)
            }).catch({
                "UserProvider.useCallback[clearAuth]": ()=>undefined
            }["UserProvider.useCallback[clearAuth]"]);
            try {
                localStorage.setItem(IS_LOGGED_IN_KEY, "false");
                localStorage.removeItem(AUTH_USER_KEY);
                localStorage.removeItem(SESSION_EXPIRES_AT_KEY);
                localStorage.removeItem(ROLE_PRESET_KEY);
            } catch  {
            // Ignore
            }
        }
    }["UserProvider.useCallback[clearAuth]"], []);
    const b4Session = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$useB4Session$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useB4Session"])(authReady, authUser?.id ?? null, clearAuth, authUser?.role);
    const sharedUser = {
        ...currentUser,
        backendRole: b4Session.user?.backendRole,
        emailVerified: b4Session.user?.emailVerified,
        accountActive: b4Session.user?.accountActive,
        schoolStaff: b4Session.user?.schoolStaff === true,
        schoolRole: b4Session.user?.schoolRole ?? null
    };
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "UserProvider.useEffect": ()=>{
            let cancelled = false;
            queueMicrotask({
                "UserProvider.useEffect": ()=>{
                    if (cancelled) return;
                    // Identitas di localStorage hanya untuk pemulihan tampilan. Sesi resmi
                    // tetap diverifikasi lewat cookie HttpOnly pada endpoint same-origin.
                    try {
                        // Pulihkan identitas cache agar navbar tidak berkedip saat sesi diverifikasi.
                        const savedUserStr = localStorage.getItem(AUTH_USER_KEY);
                        if (savedUserStr) {
                            const parsedUser = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shared$2d$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSharedAuthUser"])(JSON.parse(savedUserStr));
                            setAuthUser(parsedUser);
                            setCurrentPreset(presetForAuthUser(parsedUser));
                            setCurrentUser(toUserProfile(parsedUser));
                            setIsLoggedIn(true);
                        } else {
                            const savedAuth = localStorage.getItem(IS_LOGGED_IN_KEY);
                            if (savedAuth === "true") {
                                setIsLoggedIn(true);
                            }
                            const saved = localStorage.getItem(ROLE_PRESET_KEY);
                            if (saved && MOCK_USERS[saved]) {
                                setCurrentPreset(saved);
                                setCurrentUser(MOCK_USERS[saved]);
                            }
                        }
                    } catch  {
                    // Fallback jika localStorage tidak dapat diakses
                    }
                    setAuthReady(true);
                    // Pulihkan sesi dari cookie HttpOnly, termasuk saat cache profil lokal kosong.
                    void fetch("/api/auth/me", {
                        cache: "no-store",
                        credentials: "same-origin",
                        signal: AbortSignal.timeout(20_000)
                    }).then({
                        "UserProvider.useEffect": async (response)=>{
                            if (cancelled) return;
                            if (response.status === 401) {
                                if (localStorage.getItem(AUTH_USER_KEY)) clearAuth();
                                return;
                            }
                            const payload = await response.json().catch({
                                "UserProvider.useEffect": ()=>null
                            }["UserProvider.useEffect"]);
                            if (response.ok) applyAuthUser((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shared$2d$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeSharedAuthUser"])(payload));
                        }
                    }["UserProvider.useEffect"]).catch({
                        "UserProvider.useEffect": ()=>undefined
                    }["UserProvider.useEffect"]);
                }
            }["UserProvider.useEffect"]);
            // 4. Timer background pengecekan sesi berkala
            const intervalId = setInterval({
                "UserProvider.useEffect.intervalId": ()=>{
                    try {
                        const expiresAtStr = localStorage.getItem(SESSION_EXPIRES_AT_KEY);
                        if (expiresAtStr && Date.now() > Number(expiresAtStr)) {
                            clearAuth();
                        }
                    } catch  {
                    // Ignore
                    }
                }
            }["UserProvider.useEffect.intervalId"], 60000);
            const onUnauthorized = {
                "UserProvider.useEffect.onUnauthorized": ()=>clearAuth()
            }["UserProvider.useEffect.onUnauthorized"];
            window.addEventListener("eightracer:unauthorized", onUnauthorized);
            return ({
                "UserProvider.useEffect": ()=>{
                    cancelled = true;
                    clearInterval(intervalId);
                    window.removeEventListener("eightracer:unauthorized", onUnauthorized);
                }
            })["UserProvider.useEffect"];
        }
    }["UserProvider.useEffect"], [
        applyAuthUser,
        clearAuth
    ]);
    const signIn = async (username, password)=>{
        const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shared$2d$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sharedSignIn"])(username, password);
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shared$2d$token$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setToken"])(null);
        applyAuthUser(res.user, res.expiresAt);
        return res.user;
    };
    const signOut = async ()=>{
        try {
            await fetch("/api/auth/logout", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "same-origin",
                signal: AbortSignal.timeout(10_000)
            });
        } catch  {
        // Sesi lokal tetap dibersihkan meskipun server tidak dapat dijangkau.
        }
        clearAuth();
    };
    const loginAsPreset = (preset)=>{
        if (authUser || (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shared$2d$token$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getToken"])()) return;
        setIsLoggedIn(true);
        if (preset && MOCK_USERS[preset]) {
            setCurrentPreset(preset);
            setCurrentUser(MOCK_USERS[preset]);
        }
        try {
            localStorage.setItem("eightracer_is_logged_in", "true");
        } catch  {
        // Ignore
        }
    };
    const login = async (usernameOrPreset, password)=>{
        if (typeof password === "string" && typeof usernameOrPreset === "string") {
            return await signIn(usernameOrPreset, password);
        }
        loginAsPreset(usernameOrPreset);
    };
    const logout = ()=>{
        // Logout selalu melalui endpoint same-origin agar token HttpOnly dicabut di BE.
        void fetch("/api/auth/logout", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            signal: AbortSignal.timeout(10_000)
        }).catch(()=>undefined);
        clearAuth();
    };
    const switchRole = (preset)=>{
        if (authUser || (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shared$2d$token$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getToken"])()) return;
        setCurrentPreset(preset);
        setCurrentUser(MOCK_USERS[preset]);
    };
    const getDisplayRole = ()=>{
        if (currentUser.role === "admin") {
            return {
                label: "Admin",
                badgeColor: "bg-red-500/10 text-red-600 border-red-200",
                dotColor: "bg-red-500",
                roleType: "admin"
            };
        }
        if (currentUser.role === "guru") {
            return {
                label: "Guru / Wali Kelas",
                badgeColor: "bg-blue-500/10 text-blue-600 border-blue-200",
                dotColor: "bg-blue-500",
                roleType: "guru"
            };
        }
        if (currentUser.role === "siswa") {
            if (currentUser.statusSiswa === "lulus") {
                return {
                    label: "Alumni",
                    badgeColor: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
                    dotColor: "bg-emerald-500",
                    roleType: "alumni"
                };
            }
            return {
                label: "Siswa",
                badgeColor: "bg-purple-500/10 text-purple-700 border-purple-200",
                dotColor: "bg-purple-500",
                roleType: "siswa"
            };
        }
        return {
            label: "Pengguna",
            badgeColor: "bg-slate-100 text-slate-700 border-slate-200",
            dotColor: "bg-slate-500",
            roleType: "siswa"
        };
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(UserContext.Provider, {
        value: {
            currentUser: sharedUser,
            authStatus: b4Session.authStatus,
            authMessage: b4Session.authMessage,
            refreshSession: b4Session.refreshSession,
            currentPreset,
            isLoggedIn,
            isLoadingAuth: !authReady,
            login,
            loginAsPreset,
            logout,
            switchRole,
            getDisplayRole,
            authUser,
            authReady,
            signIn,
            signOut
        },
        children: children
    }, void 0, false, {
        fileName: "[project]/context/UserContext.tsx",
        lineNumber: 396,
        columnNumber: 9
    }, this);
}
_s(UserProvider, "USlN7Z1dfZDaWLDT6w0oRgFyiRo=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$useB4Session$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useB4Session"]
    ];
});
_c = UserProvider;
function useUser() {
    _s1();
    const context = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useContext"])(UserContext);
    if (!context) {
        return {
            currentUser: MOCK_USERS.siswa_aktif,
            authStatus: "anonymous",
            authMessage: "",
            refreshSession: async ()=>{},
            currentPreset: "siswa_aktif",
            isLoggedIn: false,
            isLoadingAuth: false,
            login: async ()=>({}),
            loginAsPreset: ()=>{},
            logout: ()=>{},
            switchRole: ()=>{},
            getDisplayRole: ()=>({
                    label: "Siswa",
                    badgeColor: "bg-purple-500/10 text-purple-700 border-purple-200",
                    dotColor: "bg-purple-500",
                    roleType: "siswa"
                }),
            authUser: null,
            authReady: false,
            signIn: async ()=>{
                throw new Error("UserProvider belum terpasang.");
            },
            signOut: async ()=>{}
        };
    }
    return context;
}
_s1(useUser, "b9L3QQ+jgeyIrH0NfHrJ8nn7VMU=");
var _c;
__turbopack_context__.k.register(_c, "UserProvider");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/api.ts [app-client] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "API_BASE_URL",
    ()=>API_BASE_URL,
    "API_ORIGIN",
    ()=>API_ORIGIN,
    "ApiError",
    ()=>ApiError,
    "api",
    ()=>api,
    "apiFetch",
    ()=>apiFetch,
    "apiRequest",
    ()=>apiRequest,
    "clearToken",
    ()=>clearToken,
    "getErrorMessage",
    ()=>getErrorMessage,
    "isApiConfigured",
    ()=>isApiConfigured,
    "resolveFileUrl",
    ()=>resolveFileUrl
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = /*#__PURE__*/ __turbopack_context__.i("[project]/node_modules/next/dist/build/polyfills/process.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shared$2d$token$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/shared-token.ts [app-client] (ecmascript)");
/**
 * Klien API Eightracer (Laravel + Sanctum Bearer Token).
 *
 * Base URL dapat diubah lewat NEXT_PUBLIC_API_URL (mis. di .env.local):
 *   NEXT_PUBLIC_API_URL=http://localhost:8000/api
 */ const BACKEND_API_BASE_URL = (__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.API_BASE_URL ?? ("TURBOPACK compile-time value", "http://localhost:8000/api") ?? __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api").replace(/\/+$/, "");
const API_BASE_URL = "/api/backend";
const API_ORIGIN = BACKEND_API_BASE_URL.replace(/\/api$/, "");
;
;
class ApiError extends Error {
    status;
    /** Pesan validasi Laravel: { field: ["pesan", ...] } */ errors;
    data;
    constructor(message, status, errors, data){
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.errors = errors;
        this.data = data;
    }
}
function buildUrl(path, query) {
    let url;
    try {
        const appOrigin = ("TURBOPACK compile-time truthy", 1) ? window.location.origin : "TURBOPACK unreachable";
        url = new URL(`${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`, appOrigin);
        if (![
            "http:",
            "https:"
        ].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error("Invalid API URL");
    } catch  {
        throw new ApiError("Layanan belum siap. Silakan coba lagi beberapa saat.", 0);
    }
    if (query) {
        for (const [key, value] of Object.entries(query)){
            if (value !== undefined && value !== null && value !== "") {
                url.searchParams.set(key, String(value));
            }
        }
    }
    return url.toString();
}
async function request(method, path, options = {}) {
    const headers = {
        Accept: "application/json"
    };
    let body;
    if (options.body instanceof FormData) {
        body = options.body; // browser mengatur Content-Type + boundary sendiri
    } else if (options.body !== undefined) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(options.body);
    }
    let response;
    try {
        response = await fetch(buildUrl(path, options.query), {
            method,
            headers,
            body,
            credentials: "same-origin",
            cache: "no-store",
            signal: options.signal
        });
    } catch (err) {
        if (err instanceof ApiError) throw err;
        if (err?.name === "AbortError") throw err;
        throw new ApiError("Layanan belum dapat dihubungi. Silakan coba lagi beberapa saat.", 0);
    }
    const text = await response.text();
    let data = null;
    if (text) {
        try {
            data = JSON.parse(text);
        } catch  {
            data = text;
        }
    }
    if (!response.ok) {
        const payload = data && typeof data === "object" ? data : {};
        if (response.status === 401) {
            // Sesi cookie kedaluwarsa / tidak valid.
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shared$2d$token$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setToken"])(null);
            if ("TURBOPACK compile-time truthy", 1) {
                window.dispatchEvent(new CustomEvent("eightracer:unauthorized"));
            }
        }
        // Jangan tampilkan detail server, kode status, atau konfigurasi internal
        // kepada pengguna pada kegagalan layanan.
        const serviceUnavailable = response.status >= 500;
        const firstFieldError = !serviceUnavailable && payload.errors ? Object.values(payload.errors)[0]?.[0] : undefined;
        throw new ApiError(serviceUnavailable ? "Layanan belum dapat memproses permintaan. Silakan coba lagi beberapa saat." : firstFieldError ?? payload.message ?? "Permintaan belum berhasil. Silakan coba lagi.", response.status, serviceUnavailable ? undefined : payload.errors, data);
    }
    return data;
}
async function apiRequest(path, options) {
    const method = options?.method ?? "GET";
    return request(method, path, options);
}
const api = {
    get: (path, options)=>request("GET", path, options),
    post: (path, body, options)=>request("POST", path, {
            ...options,
            body
        }),
    put: (path, body, options)=>request("PUT", path, {
            ...options,
            body
        }),
    delete: (path, options)=>request("DELETE", path, options)
};
function resolveFileUrl(url) {
    if (!url) return null;
    if (/^https?:\/\//i.test(url)) return url;
    return `${API_ORIGIN}/${url.replace(/^\/+/, "")}`;
}
function getErrorMessage(err, fallback = "Terjadi kesalahan. Silakan coba lagi.") {
    if (err instanceof ApiError) return err.message;
    if (err instanceof Error) return err.message;
    return fallback;
}
function isApiConfigured() {
    return Boolean(("TURBOPACK compile-time value", "http://localhost:8000/api") || __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$build$2f$polyfills$2f$process$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["default"].env.NEXT_PUBLIC_API_BASE_URL);
}
function clearToken() {
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shared$2d$token$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setToken"])(null);
}
async function apiFetch(path, options = {}) {
    const { token: explicitToken, params, ...fetchOptions } = options;
    const token = explicitToken ?? getToken(path);
    const isFormData = typeof FormData !== "undefined" && fetchOptions.body instanceof FormData;
    let res;
    try {
        res = await fetch(buildUrl(path, params), {
            ...fetchOptions,
            credentials: "same-origin",
            headers: (()=>{
                const headers = new Headers(fetchOptions.headers);
                headers.set("Accept", headers.get("Accept") || "application/json");
                if (!isFormData && !headers.has("Content-Type")) {
                    headers.set("Content-Type", "application/json");
                }
                if (token && !headers.has("Authorization")) {
                    headers.set("Authorization", `Bearer ${token}`);
                }
                return headers;
            })()
        });
    } catch (err) {
        if (err?.name === "AbortError") throw err;
        throw new ApiError("Layanan belum dapat dihubungi. Silakan coba lagi beberapa saat.", 0);
    }
    if (!res.ok) {
        const err = await res.json().catch(()=>({}));
        const message = res.status >= 500 ? "Layanan belum dapat memproses permintaan. Silakan coba lagi beberapa saat." : err.message || "Permintaan belum berhasil. Silakan coba lagi.";
        throw new ApiError(message, res.status);
    }
    return res.json();
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/auth.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/authRedirect.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "INTENDED_REDIRECT_KEY",
    ()=>INTENDED_REDIRECT_KEY,
    "buildLoginUrl",
    ()=>buildLoginUrl,
    "clearIntendedRedirect",
    ()=>clearIntendedRedirect,
    "consumeIntendedRedirect",
    ()=>consumeIntendedRedirect,
    "getCurrentPathWithSearch",
    ()=>getCurrentPathWithSearch,
    "getSafeRedirectPath",
    ()=>getSafeRedirectPath,
    "isRouteAllowedForUser",
    ()=>isRouteAllowedForUser,
    "saveIntendedRedirect",
    ()=>saveIntendedRedirect
]);
const INTENDED_REDIRECT_KEY = "intended_redirect";
function getSafeRedirectPath(raw) {
    if (!raw) return null;
    const trimmed = raw.trim();
    if (trimmed.startsWith("/") && !trimmed.startsWith("//") && !trimmed.startsWith("/\\") && !trimmed.startsWith("/login")) {
        return trimmed;
    }
    return null;
}
function buildLoginUrl(currentPathWithSearch) {
    const safePath = getSafeRedirectPath(currentPathWithSearch);
    if (!safePath) {
        return "/login";
    }
    return `/login?redirect=${encodeURIComponent(safePath)}`;
}
function saveIntendedRedirect(pathWithSearch) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    const safePath = getSafeRedirectPath(pathWithSearch);
    if (!safePath) return;
    try {
        window.sessionStorage.setItem(INTENDED_REDIRECT_KEY, safePath);
    } catch  {
    // Abaikan jika sessionStorage tidak tersedia
    }
}
function consumeIntendedRedirect() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        const raw = window.sessionStorage.getItem(INTENDED_REDIRECT_KEY);
        if (raw !== null) {
            window.sessionStorage.removeItem(INTENDED_REDIRECT_KEY);
        }
        return getSafeRedirectPath(raw);
    } catch  {
        return null;
    }
}
function clearIntendedRedirect() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        window.sessionStorage.removeItem(INTENDED_REDIRECT_KEY);
    } catch  {
    // Abaikan jika sessionStorage tidak tersedia
    }
}
function isRouteAllowedForUser(path, user) {
    if (!user) return false;
    const pathname = path.split("?")[0].split("#")[0];
    if (pathname === "/admin" || pathname.startsWith("/admin/")) {
        return user.role === "administrator" || user.role === "guru" && user.profil?.sub_peran === "guru_bk";
    }
    if (pathname === "/guru" || pathname.startsWith("/guru/")) {
        return user.role === "guru";
    }
    if (pathname === "/siswa" || pathname.startsWith("/siswa/")) {
        return user.role === "siswa";
    }
    return true;
}
function getCurrentPathWithSearch(fallbackPathname = "/") {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    return `${window.location.pathname}${window.location.search}`;
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/b4-fetch.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/** Reuse the same-origin HttpOnly session; bearer tokens never enter browser code. */ __turbopack_context__.s([
    "b4Fetch",
    ()=>b4Fetch
]);
function b4Fetch(path, options = {}) {
    if (!/^\/api\/(?:b4(?:\/|\?)|auth\/me(?:\?|$))/.test(path)) {
        throw new Error("Alamat layanan B4 tidak valid.");
    }
    const headers = new Headers(options.headers);
    headers.delete("Authorization");
    headers.delete("authorization");
    return fetch(path, {
        ...options,
        headers,
        credentials: "same-origin",
        redirect: "error"
    });
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/shared-auth.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "normalizeSharedAuthUser",
    ()=>normalizeSharedAuthUser,
    "sharedSignIn",
    ()=>sharedSignIn
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/lib/api.ts [app-client] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/auth.ts [app-client] (ecmascript)");
;
;
function normalizeSharedAuthUser(payload) {
    const outer = payload && typeof payload === "object" ? payload : {};
    const row = outer.user && typeof outer.user === "object" ? outer.user : outer;
    if (!Number.isSafeInteger(row.id) || Number(row.id) <= 0 || ![
        "administrator",
        "guru",
        "siswa"
    ].includes(String(row.role))) throw new Error("Respons identitas akun belum sesuai kontrak.");
    const name = typeof row.nama_lengkap === "string" ? row.nama_lengkap : typeof row.full_name === "string" ? row.full_name : row.username;
    const username = typeof row.username === "string" ? row.username : typeof row.email === "string" ? row.email : name;
    if (typeof username !== "string" || !username.trim() || typeof name !== "string" || !name.trim()) throw new Error("Identitas akun belum lengkap.");
    return {
        ...row,
        id: Number(row.id),
        username,
        nama_lengkap: name,
        role: row.role,
        profil: row.profil && typeof row.profil === "object" ? row.profil : null
    };
}
async function sharedSignIn(username, password) {
    const identifier = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["loginIdentifier"])(username);
    if (!identifier) throw new __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["ApiError"]("Masukkan email yang valid atau NISN 10 digit.", 422);
    let response;
    try {
        response = await fetch("/api/auth/login", {
            method: "POST",
            credentials: "same-origin",
            cache: "no-store",
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                ...identifier,
                password
            }),
            signal: AbortSignal.timeout(20_000)
        });
    } catch (error) {
        throw new __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["ApiError"]("Login belum dapat diproses saat ini. Silakan coba lagi beberapa saat.", 0);
    }
    const payload = await response.json().catch(()=>null);
    if (!response.ok) {
        const outer = payload && typeof payload === "object" ? payload : {};
        const errors = outer.errors && typeof outer.errors === "object" ? outer.errors : undefined;
        const firstFieldError = errors ? Object.values(errors)[0]?.[0] : undefined;
        const message = response.status >= 500 ? "Login belum dapat diproses saat ini. Silakan coba lagi beberapa saat." : firstFieldError ?? (typeof outer.message === "string" ? outer.message : "Login gagal. Periksa kembali email atau NISN dan kata sandi.");
        throw new __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["ApiError"](message, response.status, errors, payload);
    }
    const outer = payload && typeof payload === "object" ? payload : {};
    if (!outer.user) throw new __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$api$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$locals$3e$__["ApiError"]("Layanan akun mengembalikan data pengguna yang tidak valid.", 502, undefined, payload);
    return {
        user: normalizeSharedAuthUser(payload),
        expiresAt: typeof outer.expires_at === "string" ? outer.expires_at : null
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/shared-token.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "getToken",
    ()=>getToken,
    "setToken",
    ()=>setToken
]);
// Shared token storage used by the main API client and B4.
const TOKEN_KEY = "eightracer_token";
const ADMIN_TOKEN_KEY = "eightracer_token_admin";
const WALI_TOKEN_KEY = "eightracer_token_wali";
function getToken(path) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        // 1. Selalu utamakan token sesi aktif dari login pengguna saat ini
        const activeToken = window.localStorage.getItem(TOKEN_KEY);
        if (activeToken) {
            return activeToken;
        }
        // 2. Fallback kontekstual bila token utama belum tersimpan
        const isAdminContext = path && (path.startsWith("/admin") || path.startsWith("/siswa/import") || path.startsWith("/nilai-rapor/import") || path.startsWith("/asesmen/import")) || !path && window.location.pathname.startsWith("/admin");
        const isWaliContext = path && path.startsWith("/wali-kelas") || !path && window.location.pathname.startsWith("/wali-kelas");
        if (isAdminContext) {
            return window.localStorage.getItem(ADMIN_TOKEN_KEY);
        }
        if (isWaliContext) {
            return window.localStorage.getItem(WALI_TOKEN_KEY);
        }
        return null;
    } catch  {
        return null;
    }
}
function setToken(token, roleContext) {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    try {
        if (roleContext === "admin") {
            if (token) window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
            else window.localStorage.removeItem(ADMIN_TOKEN_KEY);
            return;
        }
        if (roleContext === "wali") {
            if (token) window.localStorage.setItem(WALI_TOKEN_KEY, token);
            else window.localStorage.removeItem(WALI_TOKEN_KEY);
            return;
        }
        if (token) {
            window.localStorage.setItem(TOKEN_KEY, token);
            // Sinkronkan ke token kontekstual agar seluruh request menggunakan token akun yang baru login
            window.localStorage.setItem(ADMIN_TOKEN_KEY, token);
            window.localStorage.setItem(WALI_TOKEN_KEY, token);
        } else {
            window.localStorage.removeItem(TOKEN_KEY);
            window.localStorage.removeItem(ADMIN_TOKEN_KEY);
            window.localStorage.removeItem(WALI_TOKEN_KEY);
        }
    } catch  {
    // abaikan jika localStorage tidak tersedia
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/useB4Session.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useB4Session",
    ()=>useB4Session
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$fetch$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/b4-fetch.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/auth.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
function useB4Session(ready, identity, clearAuth, expectedRole) {
    _s();
    const identityKey = identity === null ? null : String(identity);
    const [checked, setChecked] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])();
    const generation = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useRef"])(0);
    const [retry, setRetry] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(0);
    const refreshSession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useB4Session.useCallback[refreshSession]": async ()=>{
            setRetry({
                "useB4Session.useCallback[refreshSession]": (value)=>value + 1
            }["useB4Session.useCallback[refreshSession]"]);
        }
    }["useB4Session.useCallback[refreshSession]"], []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useB4Session.useEffect": ()=>{
            const version = ++generation.current;
            if (!ready || identityKey === null) return;
            const currentIdentity = identityKey;
            const abort = new AbortController();
            async function check() {
                try {
                    const response = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$b4$2d$fetch$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["b4Fetch"])("/api/auth/me", {
                        cache: "no-store",
                        signal: AbortSignal.any([
                            abort.signal,
                            AbortSignal.timeout(20_000)
                        ])
                    });
                    const result = await response.json();
                    if (abort.signal.aborted || version !== generation.current) return;
                    if (response.status === 401) {
                        clearAuth();
                        return;
                    }
                    if (!response.ok) throw new Error(typeof result.message === "string" ? result.message : "Sesi B4 belum dapat diperiksa.");
                    if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isApiUser"])(result.user) || String(result.user.id) !== currentIdentity || expectedRole && result.user.role !== expectedRole) throw new Error("Sesi akun tidak sesuai. Silakan masuk kembali.");
                    setChecked({
                        identity: currentIdentity,
                        user: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$auth$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toUserProfile"])(result.user)
                    });
                } catch (error) {
                    if (!abort.signal.aborted && version === generation.current) setChecked({
                        identity: currentIdentity,
                        error: error instanceof Error && error.name === "TimeoutError" ? "Pemeriksaan sesi terlalu lama. Periksa koneksi server lalu coba lagi." : error instanceof Error ? error.message : "Sesi akun belum dapat diperiksa."
                    });
                }
            }
            void check();
            return ({
                "useB4Session.useEffect": ()=>{
                    abort.abort();
                }
            })["useB4Session.useEffect"];
        }
    }["useB4Session.useEffect"], [
        ready,
        identityKey,
        expectedRole,
        retry,
        clearAuth
    ]);
    const current = identityKey && checked?.identity === identityKey && (!checked.user || checked.user.id === identityKey && (!expectedRole || checked.user.backendRole === expectedRole)) ? checked : undefined;
    const authStatus = !ready ? "loading" : identityKey === null ? "anonymous" : current?.user ? "authenticated" : current?.error ? "unavailable" : "loading";
    return {
        authStatus,
        authMessage: current?.error ?? "",
        user: current?.user,
        refreshSession
    };
}
_s(useB4Session, "e98Hp7mY80/QH965ZM0GhvnRpjw=");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/useLoginHref.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useLoginHref",
    ()=>useLoginHref
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authRedirect$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/authRedirect.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
const emptySubscribe = ()=>()=>{};
const getClientSearch = ()=>("TURBOPACK compile-time truthy", 1) ? window.location.search || "" : "TURBOPACK unreachable";
const getServerSearch = ()=>"";
function useLoginHref() {
    _s();
    const pathname = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"])() || "/";
    const search = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSyncExternalStore"])(emptySubscribe, getClientSearch, getServerSearch);
    const currentPath = `${pathname}${search}`;
    const loginHref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authRedirect$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildLoginUrl"])(currentPath);
    const rememberCurrentPath = ()=>{
        const livePath = ("TURBOPACK compile-time truthy", 1) ? `${window.location.pathname}${window.location.search}` : "TURBOPACK unreachable";
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$authRedirect$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["saveIntendedRedirect"])(livePath);
    };
    return {
        loginHref,
        rememberCurrentPath
    };
}
_s(useLoginHref, "7p1i0tUKXR2uVXmJ8ySykE15qLU=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["usePathname"],
        __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useSyncExternalStore"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);})()

//# sourceMappingURL=_0kq3u3_uhwm-h._.js.map