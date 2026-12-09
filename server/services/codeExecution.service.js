import axios from "axios";

/**
 * Isolated Remote Code Execution Service — Powered by OnlineCompiler.io
 *
 * Official API Reference: https://api.onlinecompiler.io/openapi.json
 * - NEVER executes untrusted user code locally (no eval, vm, exec, or child_process).
 * - Uses OnlineCompiler.io `POST /api/run-tests/` (native test-case judging with hidden tests)
 *   when `ONLINECOMPILER_API_KEY` is configured in backend environment variables.
 * - Automatically falls back to OnlineCompiler.io's official unauthenticated guest sandbox
 *   (`POST /api/guest/run-code/`) when `ONLINECOMPILER_API_KEY` is not yet configured.
 * - Handles execution timeouts, HTTP 429 rate limits, and HTTP 503 busy retries cleanly.
 * - Strictly protects hidden test cases: never leaks hidden inputs or expected outputs to clients.
 */

export const ALLOWED_LANGUAGES = ["javascript", "python", "java", "cpp"];
const MAX_SOURCE_BYTES = 50000;
const REQUEST_TIMEOUT_MS = 30000;
const EXECUTION_TIME_LIMIT_SEC = 5;
const MAX_RETRY_ATTEMPTS = 3;
const MAX_RETRY_DELAY_MS = 6000;

// Official OnlineCompiler.io CompilerId values (verified from /openapi.json)
export const ONLINECOMPILER_IDS = {
    javascript: "nodejs-24",
    python: "python-3.14",
    java: "openjdk-25",
    cpp: "g++-15",
};

const ALLOWED_HOSTS = new Set(["api.onlinecompiler.io"]);

function getValidatedBaseUrl() {
    const raw = (process.env.ONLINECOMPILER_API_URL || "https://api.onlinecompiler.io")
        .trim()
        .replace(/\/+$/, "");

    try {
        const parsed = new URL(raw);
        if (parsed.protocol !== "https:") {
            throw new Error("OnlineCompiler.io endpoint must use HTTPS");
        }
        const host = parsed.hostname.toLowerCase();
        const isPrivateOrLocal =
            host === "localhost" ||
            host === "127.0.0.1" ||
            host === "::1" ||
            host.startsWith("169.254.") ||
            host.startsWith("10.") ||
            host.startsWith("192.168.") ||
            /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);

        if (isPrivateOrLocal || !ALLOWED_HOSTS.has(host)) {
            return "https://api.onlinecompiler.io";
        }
        // Always return origin only — strip any accidental path suffix (e.g. /api/run-code-sync)
        // so appending /api/run-tests/ or /api/guest/run-code/ never produces a 404 doubled path.
        return parsed.origin;
    } catch {
        return "https://api.onlinecompiler.io";
    }
}

function getApiKey() {
    return (process.env.ONLINECOMPILER_API_KEY || "").trim();
}

/**
 * Safely wraps user code into the question's test harness across languages:
 * - Java: lifts all `import` lines to the top of Main.java, ensures `java.util.*` & `java.io.*`
 *   are always imported (even if the user deleted line 1), and converts `public class Solution`
 *   to `class Solution` so javac doesn't reject it inside Main.java.
 * - C++: guarantees standard STL headers and `using namespace std;` are available to the harness.
 */
function wrapSourceCode(harness, sourceCode, language) {
    if (language === "java") {
        const importLines = new Set(["import java.util.*;", "import java.io.*;"]);
        const bodyLines = [];

        for (const line of sourceCode.split(/\r?\n/)) {
            const trimmed = line.trim();
            if (/^package\s+[\w.]+;\s*$/.test(trimmed)) {
                // Strip package declarations so Main.java compiles in default package
                continue;
            }
            if (/^import\s+(static\s+)?[\w.*]+;\s*$/.test(trimmed)) {
                importLines.add(trimmed);
                continue;
            }
            bodyLines.push(line);
        }

        const sanitizedBody = bodyLines
            .join("\n")
            .replace(/\bpublic\s+(class\s+Solution\b)/g, "$1");

        const importsHeader = Array.from(importLines).join("\n");
        return `${importsHeader}\n${harness.replace("{{USER_CODE}}", sanitizedBody)}`;
    }

    if (language === "cpp") {
        const preamble = [
            "#include <vector>",
            "#include <string>",
            "#include <stack>",
            "#include <queue>",
            "#include <unordered_map>",
            "#include <unordered_set>",
            "#include <algorithm>",
            "#include <climits>",
            "#include <cstdint>",
            "using namespace std;",
        ].join("\n");
        return `${preamble}\n${harness.replace("{{USER_CODE}}", sourceCode)}`;
    }

    return harness.replace("{{USER_CODE}}", sourceCode);
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeOutput(str) {
    if (typeof str !== "string") return "";
    return str
        .replace(/\r\n/g, "\n")
        .trim()
        .replace(/\s+/g, " ");
}

function normalizeJsonOrText(str) {
    const trimmed = normalizeOutput(str);
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
        try {
            return JSON.stringify(JSON.parse(trimmed));
        } catch {
            return trimmed.replace(/\s*,\s*/g, ",");
        }
    }
    return trimmed;
}

function mapOnlineCompilerVerdict(verdict) {
    switch (verdict) {
        case "accepted":
            return { passed: true, status: "Passed" };
        case "wrong_answer":
            return { passed: false, status: "Failed" };
        case "compilation_error":
            return { passed: false, status: "Compilation Error" };
        case "time_limit_exceeded":
            return { passed: false, status: "Time Limit Exceeded" };
        case "memory_limit_exceeded":
            return { passed: false, status: "Runtime Error" };
        case "output_limit_exceeded":
            return { passed: false, status: "Runtime Error" };
        case "runtime_error":
            return { passed: false, status: "Runtime Error" };
        default:
            return { passed: false, status: "Runtime Error" };
    }
}

function isLikelyCompilationError(language, stderrText) {
    if (!stderrText) return false;
    const text = stderrText.toLowerCase();
    if (language === "java") {
        return (
            text.includes(".java:") &&
            (text.includes("error:") || text.includes("cannot find symbol") || text.includes("class, interface"))
        );
    }
    if (language === "cpp") {
        return (
            (text.includes(".cpp:") || text.includes("main.cpp") || text.includes("error:")) &&
            (text.includes("error:") || text.includes("undefined reference") || text.includes("expected"))
        );
    }
    if (language === "python") {
        return text.includes("syntaxerror:") || text.includes("indentationerror:") || text.includes("taberror:");
    }
    if (language === "javascript") {
        return text.includes("syntaxerror:");
    }
    return false;
}

/**
 * Executes an HTTP POST against OnlineCompiler.io with Retry-After handling for 429 / 503.
 */
async function postWithRetry(url, payload, headers) {
    let lastError = null;

    for (let attempt = 1; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
        try {
            const response = await axios.post(url, payload, {
                headers,
                timeout: REQUEST_TIMEOUT_MS,
                validateStatus: () => true,
            });

            if (response.status >= 200 && response.status < 300) {
                return response.data;
            }

            if ((response.status === 429 || response.status === 503) && attempt < MAX_RETRY_ATTEMPTS) {
                const retryAfterRaw = response.headers?.["retry-after"];
                const retryAfterSec = retryAfterRaw ? Number(retryAfterRaw) : attempt * 1.5;
                const delayMs = Math.min(
                    MAX_RETRY_DELAY_MS,
                    Math.max(500, Math.round((Number.isFinite(retryAfterSec) ? retryAfterSec : 1.5) * 1000))
                );
                await sleep(delayMs);
                continue;
            }

            const remoteMsg =
                response.data?.error ||
                response.data?.message ||
                response.data?.detail ||
                `OnlineCompiler.io responded with status ${response.status}`;

            const err = new Error(
                response.status === 401
                    ? "OnlineCompiler.io API key is invalid or unauthorized. Please verify ONLINECOMPILER_API_KEY."
                    : response.status === 429
                    ? "Code execution rate limit reached. Please wait a few seconds and try again."
                    : response.status === 503
                    ? "Code execution sandbox is temporarily busy. Please retry shortly."
                    : remoteMsg
            );
            err.remoteStatus = response.status;
            err.statusCode = response.status === 429 ? 429 : response.status === 401 ? 502 : 503;
            throw err;
        } catch (err) {
            if (err.statusCode) {
                throw err;
            }
            lastError = err;
            if (err.code === "ECONNABORTED") {
                const timeoutErr = new Error("Code execution request timed out. Please try again.");
                timeoutErr.statusCode = 504;
                throw timeoutErr;
            }
            if (attempt < MAX_RETRY_ATTEMPTS) {
                await sleep(attempt * 1000);
                continue;
            }
        }
    }

    const finalErr = new Error(
        lastError?.message || "Unable to reach OnlineCompiler.io execution service."
    );
    finalErr.statusCode = 503;
    throw finalErr;
}

/**
 * Primary mode: OnlineCompiler.io official test-case judge (`POST /api/run-tests/`).
 * Runs all test cases in isolated sandboxes in one request and protects hidden tests natively.
 */
async function executeWithRunTestsApi({ wrappedCode, language, targetCases, mode, apiKey }) {
    const baseUrl = getValidatedBaseUrl();
    const compiler = ONLINECOMPILER_IDS[language];

    // Omit memory_limit so OnlineCompiler.io applies its full default sandbox cap (512 MB),
    // preventing false JVM OOMs for OpenJDK 25 and plan-tier 400 errors.
    const payload = {
        compiler,
        code: wrappedCode,
        time_limit: EXECUTION_TIME_LIMIT_SEC,
        checker: "trim",
        stop_on_failure: false,
        tests: targetCases.map((tc) => ({
            input: tc.stdin ? `${tc.stdin}\n` : "",
            expected_output: `${tc.expectedOutput}\n`,
            hidden: Boolean(tc.isHidden),
        })),
    };

    const data = await postWithRetry(`${baseUrl}/api/run-tests/`, payload, {
        Authorization: apiKey,
        "Content-Type": "application/json",
    });

    const remoteTests = Array.isArray(data.tests) ? data.tests : [];
    const compileErrorOutput = typeof data.compile_error === "string" ? data.compile_error.trim() : "";

    let passedCount = 0;
    let totalTimeMs = 0;
    let peakMemoryKb = 0;
    let firstFailureStatus = null;

    const results = targetCases.map((tc, idx) => {
        const remote = remoteTests[idx] || { verdict: "internal_error", hidden: Boolean(tc.isHidden) };
        let { passed, status } = mapOnlineCompilerVerdict(remote.verdict);

        // Allow whitespace-normalized JSON array match for visible tests (e.g. "[0, 1]" vs "[0,1]")
        if (!passed && remote.verdict === "wrong_answer" && !tc.isHidden && typeof remote.output === "string") {
            if (normalizeJsonOrText(remote.output) === normalizeJsonOrText(tc.expectedOutput)) {
                passed = true;
                status = "Passed";
            }
        }

        const timeMs = remote.time ? Math.round(Number(remote.time) * 1000) : 0;
        const memKb = remote.memory ? Math.round(Number(remote.memory)) : 0;
        totalTimeMs += timeMs;
        if (memKb > peakMemoryKb) peakMemoryKb = memKb;

        if (passed) {
            passedCount += 1;
        } else if (!firstFailureStatus) {
            firstFailureStatus = status;
        }

        if (tc.isHidden) {
            // Strict hidden test case protection: never expose input, expectedOutput, or stdout
            return {
                testCaseNumber: tc.id,
                passed,
                status,
                executionTime: timeMs,
                memoryUsage: memKb,
                isHidden: true,
            };
        }

        const errText =
            status === "Compilation Error"
                ? compileErrorOutput || remote.error?.trim() || "Compilation failed"
                : remote.error?.trim() || "";

        return {
            testCaseNumber: tc.id,
            passed,
            status,
            input: tc.displayInput,
            expectedOutput: tc.expectedOutput,
            actualOutput: typeof remote.output === "string" ? remote.output.trim() : "",
            stderr: typeof remote.error === "string" ? remote.error.trim() : "",
            compileOutput: status === "Compilation Error" ? compileErrorOutput : "",
            error: errText,
            executionTime: timeMs,
            memoryUsage: memKb,
            isHidden: false,
        };
    });

    const totalCases = targetCases.length;
    const executionStatus =
        passedCount === totalCases
            ? "Accepted"
            : firstFailureStatus ||
              (data.verdict === "compilation_error"
                  ? "Compilation Error"
                  : data.verdict === "time_limit_exceeded"
                  ? "Time Limit Exceeded"
                  : data.verdict === "runtime_error"
                  ? "Runtime Error"
                  : "Failed");

    return {
        engine: "onlinecompiler.io",
        mode,
        language,
        testCasesPassed: passedCount,
        totalTestCases: totalCases,
        testCasesFailed: totalCases - passedCount,
        executionStatus,
        executionTime: totalTimeMs,
        memoryUsage: peakMemoryKb,
        compileOutput: compileErrorOutput,
        results,
    };
}

/**
 * Per-test-case runner against either authenticated `/api/run-code-sync/` or guest `/api/guest/run-code/`.
 */
async function executePerTestCase({ wrappedCode, language, targetCases, mode, endpointPath, headers }) {
    const baseUrl = getValidatedBaseUrl();
    const compiler = ONLINECOMPILER_IDS[language];

    const results = [];
    let passedCount = 0;
    let totalTimeMs = 0;
    let peakMemoryKb = 0;
    let firstFailureStatus = null;
    let compileErrorOutput = "";

    for (let i = 0; i < targetCases.length; i++) {
        const tc = targetCases[i];

        const data = await postWithRetry(
            `${baseUrl}${endpointPath}`,
            {
                compiler,
                code: wrappedCode,
                input: tc.stdin ? `${tc.stdin}\n` : "",
                time_limit: EXECUTION_TIME_LIMIT_SEC,
            },
            headers
        );

        const stdout = typeof data.output === "string" ? data.output : "";
        const stderr = typeof data.error === "string" ? data.error : "";
        const exitCode = Number.isInteger(data.exit_code) ? data.exit_code : 0;
        const execTimeMs = data.time ? Math.round(Number(data.time) * 1000) : 0;
        const memKb = data.memory ? Math.round(Number(data.memory)) : 0;

        totalTimeMs += execTimeMs;
        if (memKb > peakMemoryKb) peakMemoryKb = memKb;

        let passed = false;
        let status = "Failed";
        let isCompileError = false;

        if (exitCode === 124) {
            status = "Time Limit Exceeded";
        } else if (exitCode !== 0 || data.status === "error") {
            if (isLikelyCompilationError(language, stderr)) {
                isCompileError = true;
                status = "Compilation Error";
                compileErrorOutput = stderr.trim();
            } else {
                status = "Runtime Error";
            }
        } else {
            const actualNormalized = normalizeJsonOrText(stdout);
            const expectedNormalized = normalizeJsonOrText(tc.expectedOutput);
            if (actualNormalized === expectedNormalized) {
                passed = true;
                status = "Passed";
                passedCount += 1;
            } else {
                status = "Failed";
            }
        }

        if (!passed && !firstFailureStatus) {
            firstFailureStatus = status;
        }

        if (tc.isHidden) {
            results.push({
                testCaseNumber: tc.id,
                passed,
                status,
                executionTime: execTimeMs,
                memoryUsage: memKb,
                isHidden: true,
            });
        } else {
            results.push({
                testCaseNumber: tc.id,
                passed,
                status,
                input: tc.displayInput,
                expectedOutput: tc.expectedOutput,
                actualOutput: stdout.trim(),
                stderr: stderr.trim(),
                compileOutput: isCompileError ? stderr.trim() : "",
                error:
                    status === "Compilation Error" ||
                    status === "Runtime Error" ||
                    status === "Time Limit Exceeded"
                        ? stderr.trim() || status
                        : "",
                executionTime: execTimeMs,
                memoryUsage: memKb,
                isHidden: false,
            });
        }

        if (isCompileError) {
            for (let j = i + 1; j < targetCases.length; j++) {
                const rem = targetCases[j];
                results.push({
                    testCaseNumber: rem.id,
                    passed: false,
                    status: "Compilation Error",
                    executionTime: 0,
                    memoryUsage: 0,
                    isHidden: rem.isHidden,
                    ...(rem.isHidden
                        ? {}
                        : {
                              input: rem.displayInput,
                              expectedOutput: rem.expectedOutput,
                              actualOutput: "",
                              compileOutput: compileErrorOutput,
                              error: compileErrorOutput,
                          }),
                });
            }
            break;
        }
    }

    const totalCases = targetCases.length;
    const executionStatus =
        passedCount === totalCases ? "Accepted" : firstFailureStatus || "Failed";

    return {
        engine: "onlinecompiler.io",
        mode,
        language,
        testCasesPassed: passedCount,
        totalTestCases: totalCases,
        testCasesFailed: totalCases - passedCount,
        executionStatus,
        executionTime: totalTimeMs,
        memoryUsage: peakMemoryKb,
        compileOutput: compileErrorOutput,
        results,
    };
}

export async function executeQuestionTestCases({ question, sourceCode, language, mode = "run" }) {
    if (!ALLOWED_LANGUAGES.includes(language)) {
        const err = new Error("Unsupported programming language. Choose JavaScript, Python, Java, or C++.");
        err.statusCode = 400;
        throw err;
    }

    if (typeof sourceCode !== "string" || !sourceCode.trim()) {
        const err = new Error("Source code cannot be empty.");
        err.statusCode = 400;
        throw err;
    }

    if (Buffer.byteLength(sourceCode, "utf8") > MAX_SOURCE_BYTES) {
        const err = new Error("Source code exceeds the 50 KB size limit.");
        err.statusCode = 400;
        throw err;
    }

    const harness = question?.harness?.[language];
    if (!harness) {
        const err = new Error(`Execution harness unavailable for ${language}.`);
        err.statusCode = 400;
        throw err;
    }

    const wrappedCode = wrapSourceCode(harness, sourceCode, language);
    const targetCases =
        mode === "submit"
            ? question.testCases
            : question.testCases.filter((tc) => !tc.isHidden);

    const apiKey = getApiKey();
    if (apiKey) {
        try {
            return await executeWithRunTestsApi({ wrappedCode, language, targetCases, mode, apiKey });
        } catch (runTestsErr) {
            const shouldFallback = [400, 401, 403, 404, 429].includes(runTestsErr.remoteStatus);
            if (!shouldFallback) {
                throw runTestsErr;
            }
            console.warn(
                `[codeExecution] /api/run-tests/ returned ${runTestsErr.remoteStatus}; trying /api/run-code-sync/ fallback.`
            );
            try {
                return await executePerTestCase({
                    wrappedCode,
                    language,
                    targetCases,
                    mode,
                    endpointPath: "/api/run-code-sync/",
                    headers: { Authorization: apiKey, "Content-Type": "application/json" },
                });
            } catch (syncErr) {
                const fallbackToGuest = [400, 401, 403, 404, 429].includes(syncErr.remoteStatus);
                if (!fallbackToGuest) {
                    throw syncErr;
                }
                console.warn(
                    `[codeExecution] /api/run-code-sync/ returned ${syncErr.remoteStatus}; falling back to guest sandbox.`
                );
            }
        }
    }

    return executePerTestCase({
        wrappedCode,
        language,
        targetCases,
        mode,
        endpointPath: "/api/guest/run-code/",
        headers: { "Content-Type": "application/json" },
    });
}
