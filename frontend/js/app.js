
const API = "/api";

let sessionId = null;

const $ = (id) => document.getElementById(id);

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.detail || "API request failed.");
    }

    return data;
}

function showMessage(id, message, type = "") {
    const element = $(id);

    if (!element) return;

    element.textContent = message;
    element.className = `message ${type}`;
}

function setLoading(buttonId, loading, label) {
    const button = $(buttonId);
    if (!button) return;

    if (loading) {
        button.dataset.originalText = button.textContent;
        button.textContent = label;
        button.disabled = true;
    } else {
        button.textContent =
            button.dataset.originalText || button.textContent;
        button.disabled = false;
    }
}

async function checkBackend() {
    const text = $("serverStatusText");
    const status = $("serverStatus");

    try {
        const response = await fetch("/health");
        const data = await response.json();

        if (!response.ok || data.status !== "healthy") {
            throw new Error("Backend unavailable");
        }

        if (text) text.textContent = "Backend connected";
        status?.classList.remove("offline");
    } catch {
        if (text) text.textContent = "Backend unavailable";
        status?.classList.add("offline");
    }
}

function getConfiguration() {
    return {
        cache_size: Number($("cacheSize").value),
        block_size: Number($("blockSize").value),
        associativity: Number($("associativity").value),
        replacement_policy: $("replacementPolicy").value,
        hit_time: Number($("hitTime").value),
        memory_penalty: Number($("memoryPenalty").value)
    };
}

function validateConfiguration(config) {
    const {
        cache_size,
        block_size,
        associativity,
        hit_time,
        memory_penalty
    } = config;

    if (
        !Number.isInteger(cache_size) ||
        !Number.isInteger(block_size) ||
        !Number.isInteger(associativity) ||
        cache_size <= 0 ||
        block_size <= 0 ||
        associativity <= 0
    ) {
        throw new Error("Cache configuration must use positive integers.");
    }

    if (cache_size % block_size !== 0) {
        throw new Error("Cache size must be divisible by block size.");
    }

    const lines = cache_size / block_size;

    if (lines % associativity !== 0) {
        throw new Error("Invalid cache associativity.");
    }

    const sets = lines / associativity;

    const isPowerOfTwo = (value) =>
        Number.isInteger(Math.log2(value));

    if (!isPowerOfTwo(block_size) || !isPowerOfTwo(sets)) {
        throw new Error(
            "Block size and number of sets must be powers of two."
        );
    }

    if (
        !Number.isFinite(hit_time) ||
        !Number.isFinite(memory_penalty) ||
        hit_time <= 0 ||
        memory_penalty <= 0
    ) {
        throw new Error("Timing values must be positive.");
    }
}

function setStatistics(stats = {}) {
    $("totalAccesses").textContent = stats.total_accesses ?? 0;
    $("cacheHits").textContent = stats.hits ?? 0;
    $("cacheMisses").textContent = stats.misses ?? 0;

    $("hitRatio").textContent =
        `${((stats.hit_ratio ?? 0) * 100).toFixed(2)}%`;

    $("missRatio").textContent =
        `${((stats.miss_ratio ?? 0) * 100).toFixed(2)}%`;

    $("amat").textContent =
        `${(stats.amat ?? 0).toFixed(2)} cycles`;
}

function renderTrace(trace = []) {
    const body = $("traceBody");

    body.replaceChildren();

    if (!trace.length) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        cell.colSpan = 5;
        cell.className = "empty-state";
        cell.textContent = "Run a simulation to see access results.";
        row.appendChild(cell);
        body.appendChild(row);
        return;
    }

    trace.forEach((item) => {
        const row = document.createElement("tr");

        const values = [
            item.step,
            item.address,
            item.result,
            item.index,
            item.evicted_block ?? "—"
        ];

        values.forEach((value, index) => {
            const cell = document.createElement("td");
            cell.textContent = value;

            if (index === 2) {
                cell.className =
                    item.result === "HIT" ? "hit" : "miss";
            }

            row.appendChild(cell);
        });

        body.appendChild(row);
    });
}

function createElement(tag, className, text = "") {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    element.textContent = text;

    return element;
}

function renderAddressDetails(trace = []) {
    const container = $("addressDetails");

    container.replaceChildren();

    if (!trace.length) {
        container.textContent =
            "Run a memory access trace to view address decomposition.";
        return;
    }

    trace.forEach((item) => {
        const tagBits = Number(item.tag_bits);
        const indexBits = Number(item.index_bits);
        const offsetBits = Number(item.offset_bits);

        const valid =
            Number.isInteger(tagBits) &&
            Number.isInteger(indexBits) &&
            Number.isInteger(offsetBits) &&
            tagBits >= 0 &&
            indexBits >= 0 &&
            offsetBits >= 0 &&
            tagBits + indexBits + offsetBits === 32 &&
            /^[01]{32}$/.test(item.binary_address || "");

        if (!valid) return;

        const card = createElement("article", "address-card");

        const header = createElement("div", "address-meta");

        const heading = createElement(
            "h3",
            "",
            `Access #${item.step}`
        );

        const status = createElement(
            "span",
            `address-status ${item.result.toLowerCase()}`,
            item.result
        );

        header.append(heading, status);

        const addressText = createElement(
            "p",
            "address-number",
            `Memory address: ${item.address}`
        );

        const binary = item.binary_address;

        const tagBinary = binary.slice(0, tagBits);
        const indexBinary = binary.slice(
            tagBits,
            tagBits + indexBits
        );
        const offsetBinary = binary.slice(tagBits + indexBits);

        const segments = createElement(
            "div",
            "address-segments"
        );

        const parts = [
            {
                name: "TAG",
                value: item.tag,
                bits: tagBinary,
                className: "tag-segment"
            },
            {
                name: "INDEX",
                value: item.index,
                bits: indexBinary,
                className: "index-segment"
            },
            {
                name: "OFFSET",
                value: item.offset,
                bits: offsetBinary,
                className: "offset-segment"
            }
        ];

        parts.forEach((part) => {
            const segment = createElement(
                "div",
                `address-segment ${part.className}`
            );

            segment.append(
                createElement("span", "segment-label", part.name),
                createElement(
                    "strong",
                    "segment-value",
                    String(part.value)
                ),
                createElement(
                    "code",
                    "segment-binary",
                    part.bits || "—"
                ),
                createElement(
                    "small",
                    "",
                    `${part.bits.length} bits`
                )
            );

            segments.appendChild(segment);
        });

        const binaryLabel = createElement(
            "p",
            "binary-label",
            "32-bit binary address"
        );

        const binaryDisplay = createElement(
            "code",
            "binary-address",
            binary
        );

        const explanation = createElement(
            "div",
            "address-explanation"
        );

        explanation.textContent =
            `Block number: ${item.block_number} | ` +
            `Set index: ${item.index} | ` +
            `Tag: ${item.tag} | Offset: ${item.offset}`;

        card.append(
            header,
            addressText,
            binaryLabel,
            binaryDisplay,
            segments,
            explanation
        );

        container.appendChild(card);
    });

    if (!container.children.length) {
        container.textContent =
            "Address decomposition data is missing or invalid.";
    }
}

function renderCacheState(cacheState = []) {
    const container = $("cacheStateContent");

    container.replaceChildren();

    if (!cacheState.length) {
        container.textContent = "Cache is currently empty.";
        return;
    }

    const groups = {};

    cacheState.forEach((line) => {
        if (!groups[line.set]) {
            groups[line.set] = [];
        }

        groups[line.set].push(line);
    });

    Object.entries(groups).forEach(([setIndex, ways]) => {
        const setCard = createElement("section", "cache-set");

        setCard.appendChild(
            createElement("h3", "", `Set ${setIndex}`)
        );

        const waysContainer = createElement(
            "div",
            "cache-ways"
        );

        ways.forEach((line) => {
            const way = createElement(
                "div",
                `cache-way ${line.valid ? "occupied" : "empty"}`
            );

            way.append(
                createElement("strong", "", `Way ${line.way}`),
                createElement(
                    "span",
                    "",
                    line.valid ? "VALID" : "INVALID"
                ),
                createElement(
                    "p",
                    "",
                    `Tag: ${line.valid ? line.tag : "—"}`
                ),
                createElement(
                    "p",
                    "",
                    `Block: ${line.valid ? line.block_number : "—"}`
                )
            );

            waysContainer.appendChild(way);
        });

        setCard.appendChild(waysContainer);
        container.appendChild(setCard);
    });
}

async function createSimulation() {
    setLoading("createBtn", true, "Creating...");
    try {
        const config = getConfiguration();

        validateConfiguration(config);

        const data = await apiRequest(
            `${API}/simulation/create`,
            {
                method: "POST",
                body: JSON.stringify(config)
            }
        );

        sessionId = data.session_id;

        setStatistics({});
        renderTrace([]);
        renderAddressDetails([]);
        renderCacheState([]);

        showMessage(
            "configMessage",
            "Simulation created successfully.",
            "success"
        );
    } catch (error) {
        showMessage("configMessage", error.message, "error");
    } finally {
        setLoading("createBtn", false);
    }
}

async function runSimulation() {
    if (!sessionId) {
        showMessage(
            "simulationMessage",
            "Create a simulation first.",
            "error"
        );
        return;
    }

    try {
        setLoading("runBtn", true, "Running...");
        const raw = $("addresses").value.trim();

        if (!raw) {
            throw new Error("Enter at least one memory address.");
        }

        const addresses = raw
            .split(/[,\s]+/)
            .filter(Boolean)
            .map(Number);

        if (
            addresses.some(
                (address) =>
                    !Number.isSafeInteger(address) ||
                    address < 0 ||
                    address >= 2 ** 32
            )
        ) {
            throw new Error(
                "Addresses must be integers from 0 to 2^32 - 1."
            );
        }

        const data = await apiRequest(
            `${API}/simulation/${sessionId}/run`,
            {
                method: "POST",
                body: JSON.stringify({ addresses })
            }
        );

        const statistics = data.statistics || {};
        const trace = statistics.trace || [];

        setStatistics(statistics);
        renderTrace(trace);
        renderAddressDetails(trace);

        const state = await apiRequest(
            `${API}/simulation/${sessionId}/state`
        );

        renderCacheState(state.cache_state || []);

        showMessage(
            "simulationMessage",
            "Simulation completed successfully.",
            "success"
        );
    } catch (error) {
        showMessage(
            "simulationMessage",
            error.message,
            "error"
        );
    } finally {
        setLoading("runBtn", false);
    }
}

async function resetSimulation() {
    if (!sessionId) {
        showMessage(
            "simulationMessage",
            "Create a simulation first.",
            "error"
        );
        return;
    }

    try {
        setLoading("resetBtn", true, "Resetting...");
        await apiRequest(
            `${API}/simulation/${sessionId}/reset`,
            { method: "POST" }
        );

        setStatistics({});
        renderTrace([]);
        renderAddressDetails([]);
        renderCacheState([]);

        showMessage(
            "simulationMessage",
            "Simulation reset successfully.",
            "success"
        );
    } catch (error) {
        showMessage(
            "simulationMessage",
            error.message,
            "error"
        );
    } finally {
        setLoading("resetBtn", false);
    }
}

function clearAddresses() {
    $("addresses").value = "";
}

document.addEventListener("DOMContentLoaded", () => {
    checkBackend();
    $("createBtn")?.addEventListener("click", createSimulation);
    $("runBtn")?.addEventListener("click", runSimulation);
    $("resetBtn")?.addEventListener("click", resetSimulation);
    $("clearBtn")?.addEventListener("click", clearAddresses);
});
