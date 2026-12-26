"""Check semantic color contrast in styles/color.css for light and dark themes."""
import math
import re
from pathlib import Path

CSS = Path("styles/color.css").read_text()
ROOT, DARK = CSS.split('[data-theme="dark"]', 1)
COLORS = ("primary", "secondary", "muted", "neutral", "positive", "negative", "warning")
TEXT = 4.5
NONTEXT = 3.0


def tokens(block):
    return {name: value.strip() for name, value in re.findall(r"(--[\w-]+):\s*([^;]+);", block)}


LIGHT_TOKENS = tokens(ROOT)
DARK_TOKENS = {**LIGHT_TOKENS, **tokens(DARK)}


def resolve(name, theme):
    table = DARK_TOKENS if theme == "dark" else LIGHT_TOKENS
    value = table.get(name, name)
    seen = set()
    while isinstance(value, str) and value.startswith("var("):
        inner = value[4:-1].split(",")[0].strip()
        if inner in seen:
            break
        seen.add(inner)
        value = table.get(inner, inner)
    return value


def parse_oklch(value):
    match = re.fullmatch(
        r"oklch\(\s*([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)(?:\s*/\s*([0-9.]+))?\s*\)",
        value.strip(),
    )
    if not match:
        raise ValueError(value)
    return tuple(float(part or 1) for part in match.groups())


def oklch_to_srgb(lightness, chroma, hue):
    a = chroma * math.cos(math.radians(hue))
    b = chroma * math.sin(math.radians(hue))
    l_ = lightness + 0.3963377774 * a + 0.2158037573 * b
    m_ = lightness - 0.1055613458 * a - 0.0638541728 * b
    s_ = lightness - 0.0894841775 * a - 1.2914855480 * b
    l, m, s = l_ ** 3, m_ ** 3, s_ ** 3
    red = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
    green = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
    blue = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s

    def encode(channel):
        channel = min(1, max(0, channel))
        return 12.92 * channel if channel <= 0.0031308 else 1.055 * (channel ** (1 / 2.4)) - 0.055

    return encode(red), encode(green), encode(blue)


def rgb(value, backdrop=None):
    lightness, chroma, hue, alpha = parse_oklch(value)
    color = oklch_to_srgb(lightness, chroma, hue)
    if alpha < 1:
        if backdrop is None:
            raise ValueError("alpha needs backdrop: " + value)
        color = tuple(alpha * c + (1 - alpha) * b for c, b in zip(color, backdrop))
    return color


def luminance(color):
    def channel(value):
        return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4

    red, green, blue = (channel(value) for value in color)
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue


def contrast(first, second):
    lighter, darker = sorted((luminance(first), luminance(second)), reverse=True)
    return (lighter + 0.05) / (darker + 0.05)


def paint(name, theme, backdrop):
    return rgb(resolve(name, theme), backdrop)


def check(rows, theme, label, ratio, minimum):
    rows.append((theme, label, ratio, minimum, ratio + 1e-9 >= minimum))


def main():
    rows = []
    for theme in ("light", "dark"):
        canvas = paint("--color-bg-canvas", theme, None)
        surface = paint("--color-surface-100", theme, canvas)
        for name in ("--color-fg-100", "--color-fg-200", "--color-fg-400", "--color-fg-500"):
            check(rows, theme, name + " / canvas", contrast(paint(name, theme, canvas), canvas), TEXT)
            check(rows, theme, name + " / surface", contrast(paint(name, theme, surface), surface), TEXT)
        for name in ("--color-primary-fg", "--color-secondary-fg", "--color-positive-fg"):
            check(rows, theme, name + " / code surface", contrast(paint(name, theme, surface), surface), TEXT)
        focus = paint("--color-stroke-focus", theme, canvas)
        check(rows, theme, "focus / canvas", contrast(focus, canvas), NONTEXT)
        check(rows, theme, "focus / surface", contrast(focus, surface), NONTEXT)

        for color in COLORS:
            on_solid = "--color-" + color + "-on-solid"
            fg = "--color-fg-100" if color in ("muted", "neutral") else "--color-" + color + "-fg"
            stroke = "--color-" + color + "-stroke"
            for state in ("solid", "solid-hover", "solid-active"):
                background = paint("--color-" + color + "-" + state, theme, canvas)
                check(
                    rows,
                    theme,
                    f"{color} {state} / on-solid",
                    contrast(paint(on_solid, theme, background), background),
                    TEXT,
                )
            check(rows, theme, f"{color} stroke / canvas", contrast(paint(stroke, theme, canvas), canvas), NONTEXT)
            check(rows, theme, f"{color} stroke / surface", contrast(paint(stroke, theme, surface), surface), NONTEXT)
            check(rows, theme, f"{color} fg / canvas", contrast(paint(fg, theme, canvas), canvas), TEXT)
            check(rows, theme, f"{color} fg / surface", contrast(paint(fg, theme, surface), surface), TEXT)
            soft = "--color-neutral-soft" if color in ("muted", "neutral") else "--color-" + color + "-soft"
            backgrounds = [soft]
            if color not in ("muted",):
                backgrounds += [
                    "--color-" + color + "-soft-hover",
                    "--color-" + color + "-soft-active",
                    "--color-" + color + "-ghost-hover",
                    "--color-" + color + "-ghost-active",
                ]
            else:
                backgrounds += [
                    "--color-neutral-soft-hover",
                    "--color-neutral-soft-active",
                    "--color-neutral-ghost-hover",
                    "--color-neutral-ghost-active",
                ]
            for background_name in backgrounds:
                background = paint(background_name, theme, canvas)
                check(
                    rows,
                    theme,
                    f"{color} {background_name[8:]} / fg",
                    contrast(paint(fg, theme, background), background),
                    TEXT,
                )

    failed = [row for row in rows if not row[4]]
    print(f"{'theme':6} {'ratio':6} {'need':5} pair")
    for theme, label, ratio, minimum, ok in rows:
        if not ok:
            print(f"{theme:6} {ratio:6.2f} {minimum:5.1f} {label}")
    print(f"{len(rows) - len(failed)}/{len(rows)} pairs passed")
    if failed:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
