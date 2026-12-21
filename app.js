(() => {
  // src/i18n/locales.ts
  var locales = {
    en: { label: "English", hreflang: "en" },
    "zh-hans": { label: "\u7B80\u4F53\u4E2D\u6587", hreflang: "zh-Hans" },
    hi: { label: "\u0939\u093F\u0928\u094D\u0926\u0940", hreflang: "hi" },
    es: { label: "Espa\xF1ol", hreflang: "es" },
    ar: {
      label:
        "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0641\u0635\u062D\u0649",
      hreflang: "ar",
      rtl: true,
    },
    fr: { label: "Fran\xE7ais", hreflang: "fr" },
    bn: { label: "\u09AC\u09BE\u0982\u09B2\u09BE", hreflang: "bn" },
    pt: { label: "Portugu\xEAs", hreflang: "pt" },
    id: { label: "Bahasa Indonesia", hreflang: "id" },
    ur: { label: "\u0627\u0631\u062F\u0648", hreflang: "ur", rtl: true },
    ru: { label: "\u0420\u0443\u0441\u0441\u043A\u0438\u0439", hreflang: "ru" },
    de: { label: "Deutsch", hreflang: "de" },
    ja: { label: "\u65E5\u672C\u8A9E", hreflang: "ja" },
    pcm: { label: "Naij\xE1", hreflang: null },
    "ar-eg": {
      label:
        "\u0627\u0644\u0639\u0631\u0628\u064A\u0629 \u0627\u0644\u0645\u0635\u0631\u064A\u0629",
      hreflang: "ar-EG",
      rtl: true,
    },
  };
  var localeIds = Object.keys(locales);

  // src/i18n/client.ts
  function fill(message, values = {}) {
    return message.replace(/\{(\w+)\}/g, (hole, name) =>
      name in values ? String(values[name]) : hole,
    );
  }
  function readText(root) {
    return JSON.parse(root.getAttribute("data-ui") ?? "{}");
  }

  // src/lib/dom.ts
  function scoped(selector) {
    const root = document.querySelector(selector);
    if (!root) return void 0;
    return {
      root,
      el: (inner) => {
        const node = root.querySelector(inner);
        if (!node) throw new Error(`Missing ${inner} inside ${selector}`);
        return node;
      },
    };
  }

  // src/lib/download.ts
  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }

  // src/lib/subtitles.ts
  var timing =
    /^((?:\d{2,}:)?\d{2}:\d{2}[.,]\d{3})[ \t]+-->[ \t]+((?:\d{2,}:)?\d{2}:\d{2}[.,]\d{3})(?:[ \t]+(.*))?$/;
  function readTime(value) {
    const [seconds, fraction] = value.split(/[.,]/);
    const parts = seconds.split(":").map(Number);
    if (parts.at(-1) >= 60 || parts.at(-2) >= 60) throw new Error("timestamp");
    return (
      parts.reduce((total, part) => total * 60 + part, 0) * 1e3 +
      Number(fraction)
    );
  }
  function writeTime(value, format) {
    const hours = Math.floor(value / 36e5);
    const minutes = Math.floor(value / 6e4) % 60;
    const seconds = Math.floor(value / 1e3) % 60;
    const whole = [hours, minutes, seconds]
      .map((part) => String(part).padStart(2, "0"))
      .join(":");
    return (
      whole +
      (format === "vtt" ? "." : ",") +
      String(value % 1e3).padStart(3, "0")
    );
  }
  function convertSubtitles(input, format, offset) {
    const blocks = input
      .replace(/^\uFEFF/, "")
      .replace(/\r\n?/g, "\n")
      .trim()
      .split(/\n[ \t]*\n+/);
    const vtt = /^WEBVTT(?:[ \t\n]|$)/.test(blocks[0]);
    const metadata = vtt ? blocks.shift() : "WEBVTT";
    const output = format === "vtt" ? [metadata] : [];
    let seen = 0;
    let kept = 0;
    for (const block of blocks) {
      if (
        vtt &&
        /^(?:NOTE(?:[ \t\n]|$)|(?:STYLE|REGION)(?:\n|$))/.test(block)
      ) {
        if (format === "vtt") output.push(block);
        continue;
      }
      const lines = block.split("\n");
      const index = lines[0].includes("-->") ? 0 : 1;
      const match = (lines[index] ?? "").trim().match(timing);
      if (!match || lines.length <= index + 1) throw new Error("cue");
      const originalStart = readTime(match[1]);
      const originalEnd = readTime(match[2]);
      if (originalEnd <= originalStart) throw new Error("cue");
      const start = Math.max(0, originalStart + offset);
      const end = originalEnd + offset;
      seen++;
      if (end <= start) continue;
      kept++;
      const settings = format === "vtt" && match[3] ? " " + match[3] : "";
      const captions = lines.slice(index + 1).map((line) => {
        if (format === "srt")
          return line
            .replace(/<(?:\d{2,}:)?\d{2}:\d{2}\.\d{3}>/g, "")
            .replace(/<\/?(?:c|v|lang|ruby|rt)(?:[ .][^>]*)?>/gi, "");
        return line.replace(/<((?:\d{2,}:)?\d{2}:\d{2}\.\d{3})>/g, (_, raw) => {
          const shifted = readTime(raw) + offset;
          return shifted > start && shifted < end
            ? `<${writeTime(shifted, "vtt")}>`
            : "";
        });
      });
      const label =
        format === "srt"
          ? [String(kept)]
          : vtt && index === 1
            ? [lines[0]]
            : [];
      output.push(
        [
          ...label,
          writeTime(start, format) +
            " --> " +
            writeTime(end, format) +
            settings,
          ...captions,
        ].join("\n"),
      );
    }
    if (!seen || !kept) throw new Error("no cues");
    return { value: output.join("\n\n") + "\n", count: kept };
  }

  // src/tools/subtitle-converter/subtitle-converter.ts
  var scope = scoped("[data-subtitles]");
  if (scope) {
    const { el } = scope;
    const text = readText(scope.root);
    const source = el('[name="source"]');
    const file = el('[type="file"]');
    const target = el("[data-result] textarea");
    const download = el("[data-download]");
    const format = el("select");
    const status = el('[role="status"]');
    let name = "subtitles";
    let revision = 0;
    const report = (message, tone) => {
      status.textContent = message;
      status.dataset.tone = tone;
      status.hidden = false;
    };
    const clear = () => {
      el("[data-result]").hidden = download.disabled = status.hidden = true;
      target.value = "";
    };
    el("form").addEventListener("input", clear);
    source.addEventListener("input", () => {
      revision++;
    });
    file.addEventListener("change", async () => {
      const version = ++revision;
      const selected = file.files?.[0];
      if (!selected) return;
      try {
        if (selected.size > 5 * 1024 ** 2) throw new Error();
        const value = await selected.text();
        if (version !== revision) return;
        source.value = value;
        name = selected.name.replace(/\.[^.]+$/, "") || "subtitles";
        format.value = /\.vtt$/i.test(selected.name) ? "srt" : "vtt";
      } catch {
        if (version === revision) report(text.fileError, "error");
      }
    });
    el("form").addEventListener("submit", (event) => {
      event.preventDefault();
      clear();
      try {
        const offset = el('[name="offset"]').valueAsNumber;
        if (source.value.length > 5 * 1024 ** 2) throw new Error();
        const converted = convertSubtitles(
          source.value,
          format.value === "srt" ? "srt" : "vtt",
          Math.round(offset * 1e3),
        );
        target.value = converted.value;
        el("[data-result]").hidden = download.disabled = false;
        report(fill(text.done, { count: converted.count }), "ok");
      } catch {
        report(text.invalid, "error");
      }
    });
    download.addEventListener("click", () =>
      downloadBlob(
        new Blob([target.value], {
          type: format.value === "vtt" ? "text/vtt" : "text/plain",
        }),
        name + "." + format.value,
      ),
    );
  }
})();
