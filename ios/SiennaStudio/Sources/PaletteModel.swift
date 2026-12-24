import Foundation
import Observation
import SwiftUI
#if canImport(UIKit)
import UIKit
#endif

struct RGBColor: Equatable, Hashable, Sendable {
    let r: Double
    let g: Double
    let b: Double

    init(hex: String) {
        let clean = hex.trimmingCharacters(in: CharacterSet(charactersIn: "#"))
        var value: UInt64 = 0
        Scanner(string: clean).scanHexInt64(&value)
        self.r = Double((value >> 16) & 0xFF) / 255.0
        self.g = Double((value >> 8) & 0xFF) / 255.0
        self.b = Double(value & 0xFF) / 255.0
    }

    init(r: Double, g: Double, b: Double) {
        self.r = min(max(r, 0), 1)
        self.g = min(max(g, 0), 1)
        self.b = min(max(b, 0), 1)
    }

    var hex: String {
        String(
            format: "#%02X%02X%02X",
            Int((r * 255.0).rounded()),
            Int((g * 255.0).rounded()),
            Int((b * 255.0).rounded())
        )
    }

    var swiftUIColor: Color {
        Color(red: r, green: g, blue: b)
    }

    var relativeLuminance: Double {
        func linear(_ c: Double) -> Double {
            c <= 0.03928 ? c / 12.92 : pow((c + 0.055) / 1.055, 2.4)
        }
        return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
    }

    func contrastRatio(against other: RGBColor) -> Double {
        let l1 = max(relativeLuminance, other.relativeLuminance)
        let l2 = min(relativeLuminance, other.relativeLuminance)
        return (l1 + 0.05) / (l2 + 0.05)
    }

    func shifted(hueDelta: Double, satDelta: Double, lightDelta: Double) -> RGBColor {
        let maxC = max(r, g, b)
        let minC = min(r, g, b)
        var h = 0.0
        var s = 0.0
        let l = (maxC + minC) / 2.0

        if maxC != minC {
            let d = maxC - minC
            s = l > 0.5 ? d / (2.0 - maxC - minC) : d / (maxC + minC)
            if maxC == r {
                h = (g - b) / d + (g < b ? 6.0 : 0.0)
            } else if maxC == g {
                h = (b - r) / d + 2.0
            } else {
                h = (r - g) / d + 4.0
            }
            h *= 60.0
        }

        let nh = (h + hueDelta).truncatingRemainder(dividingBy: 360.0)
        let normH = nh < 0 ? nh + 360.0 : nh
        let ns = min(max(s + satDelta / 100.0, 0), 1)
        let nl = min(max(l + lightDelta / 100.0, 0), 1)

        let c = (1.0 - abs(2.0 * nl - 1.0)) * ns
        let x = c * (1.0 - abs((normH / 60.0).truncatingRemainder(dividingBy: 2.0) - 1.0))
        let m = nl - c / 2.0

        let (r1, g1, b1): (Double, Double, Double) = switch normH {
        case 0..<60: (c, x, 0)
        case 60..<120: (x, c, 0)
        case 120..<180: (0, c, x)
        case 180..<240: (0, x, c)
        case 240..<300: (x, 0, c)
        default: (c, 0, x)
        }
        return RGBColor(r: r1 + m, g: g1 + m, b: b1 + m)
    }

    func ensureMinContrast(against backgrounds: [RGBColor], minRatio: Double = 4.5) -> RGBColor {
        let isDarkGround = backgrounds.contains { $0.relativeLuminance < 0.18 }
        let step = isDarkGround ? 2.0 : -2.0
        var candidate = self
        for _ in 0..<30 {
            if backgrounds.allSatisfy({ candidate.contrastRatio(against: $0) >= minRatio }) {
                return candidate
            }
            candidate = candidate.shifted(hueDelta: 0, satDelta: 0, lightDelta: step)
        }
        return candidate
    }
}

struct SwatchItem: Identifiable, Hashable {
    let id: String
    let name: String
    let group: String
    let color: RGBColor
}

struct PresetSpec: Identifiable {
    let id: String
    let name: String
    let subtitle: String
    let hueShift: Double
    let warmth: Double
    let paperTone: Double
}

struct ThemeExportItem: Identifiable, Hashable {
    let id: String
    let name: String
    let category: String
    let filename: String
    let installCommand: String
    let template: String
}

@MainActor
@Observable
final class SiennaPaletteStore {
    var hueShift: Double = 0
    var warmth: Double = 0
    var paperTone: Double = 0
    var toastMessage: String?

    let presets: [PresetSpec] = [
        PresetSpec(id: "canonical", name: "Burnt Sienna", subtitle: "Canonical #FAF9F5 + #D77757", hueShift: 0, warmth: 0, paperTone: 0),
        PresetSpec(id: "tuscan", name: "Tuscan Clay", subtitle: "Richer terracotta & toasted paper", hueShift: -8, warmth: 10, paperTone: -2),
        PresetSpec(id: "linen", name: "Sun-Bleached Linen", subtitle: "Airier parchment, softer clay", hueShift: 6, warmth: -8, paperTone: 2),
        PresetSpec(id: "ochre", name: "Roman Ochre", subtitle: "Golden sienna accent, crisp ink", hueShift: 15, warmth: 6, paperTone: -1),
    ]

    var isModified: Bool {
        hueShift != 0 || warmth != 0 || paperTone != 0
    }

    var bg: RGBColor { RGBColor(hex: "#FAF9F5").shifted(hueDelta: hueShift * 0.2, satDelta: warmth * 0.4, lightDelta: paperTone) }
    var bgSubtle: RGBColor { RGBColor(hex: "#F3F0E8").shifted(hueDelta: hueShift * 0.2, satDelta: warmth * 0.4, lightDelta: paperTone) }
    var fg: RGBColor { RGBColor(hex: "#1a1a1a") }
    var fgMuted: RGBColor { RGBColor(hex: "#655f57") }
    var selection: RGBColor { RGBColor(hex: "#E0DDD5").shifted(hueDelta: hueShift * 0.2, satDelta: warmth * 0.4, lightDelta: paperTone * 0.8) }
    var border: RGBColor { RGBColor(hex: "#d5d0c8").shifted(hueDelta: hueShift * 0.2, satDelta: warmth * 0.35, lightDelta: paperTone * 0.6) }

    var accent: RGBColor { RGBColor(hex: "#D77757").shifted(hueDelta: hueShift, satDelta: warmth, lightDelta: 0) }
    var accentHover: RGBColor { RGBColor(hex: "#C06040").shifted(hueDelta: hueShift, satDelta: warmth, lightDelta: 0) }
    var accentDark: RGBColor {
        let raw = RGBColor(hex: "#B85535").shifted(hueDelta: hueShift, satDelta: warmth, lightDelta: 0)
        return raw.ensureMinContrast(against: [RGBColor(hex: "#FFFFFF"), bg], minRatio: 4.5)
    }
    var cursor: RGBColor { RGBColor(hex: "#D97757").shifted(hueDelta: hueShift, satDelta: warmth, lightDelta: 0) }
    var accentLight: RGBColor { RGBColor(hex: "#E8C4A8").shifted(hueDelta: hueShift, satDelta: warmth * 0.6, lightDelta: paperTone * 0.4) }

    var caramel: RGBColor { RGBColor(hex: "#C08B5C").shifted(hueDelta: hueShift * 0.7, satDelta: warmth * 0.5, lightDelta: 0) }
    var sage: RGBColor { RGBColor(hex: "#8BAF80") }
    var sageDark: RGBColor { RGBColor(hex: "#6E9A62") }
    var stringColor: RGBColor { RGBColor(hex: "#4a8c5c") }
    var steel: RGBColor { RGBColor(hex: "#7A92A8") }
    var info: RGBColor { RGBColor(hex: "#3d7ab5") }
    var keyword: RGBColor { RGBColor(hex: "#7c5cc4") }
    var typeColor: RGBColor { RGBColor(hex: "#b5873d") }
    var error: RGBColor { RGBColor(hex: "#c44d4d") }

    var swatches: [SwatchItem] {
        [
            SwatchItem(id: "bg", name: "Parchment", group: "Surfaces", color: bg),
            SwatchItem(id: "bgSubtle", name: "Paper subtle", group: "Surfaces", color: bgSubtle),
            SwatchItem(id: "fg", name: "Ink", group: "Surfaces", color: fg),
            SwatchItem(id: "sel", name: "Selection", group: "Surfaces", color: selection),
            SwatchItem(id: "border", name: "Border", group: "Surfaces", color: border),
            SwatchItem(id: "accent", name: "Terracotta", group: "Accent", color: accent),
            SwatchItem(id: "hover", name: "Hover clay", group: "Accent", color: accentHover),
            SwatchItem(id: "dark", name: "Dark sienna", group: "Accent", color: accentDark),
            SwatchItem(id: "light", name: "Light wash", group: "Accent", color: accentLight),
            SwatchItem(id: "caramel", name: "Caramel", group: "Complements", color: caramel),
            SwatchItem(id: "sage", name: "Sage", group: "Complements", color: sage),
            SwatchItem(id: "steel", name: "Steel", group: "Complements", color: steel),
            SwatchItem(id: "str", name: "String", group: "Syntax", color: stringColor),
            SwatchItem(id: "kw", name: "Keyword", group: "Syntax", color: keyword),
            SwatchItem(id: "fn", name: "Function", group: "Syntax", color: info),
            SwatchItem(id: "err", name: "Error", group: "Syntax", color: error),
        ]
    }

    var ansiSlots: [(Int, String, RGBColor)] {
        [
            (0, "ink", fg),
            (1, "red", error),
            (2, "green", stringColor),
            (3, "yellow", RGBColor(hex: "#c9984a")),
            (4, "blue", info),
            (5, "magenta", keyword),
            (6, "cyan", RGBColor(hex: "#5A7490")),
            (7, "white", RGBColor(hex: "#2c2c2c")),
            (8, "comment", RGBColor(hex: "#8c8c8c")),
            (9, "terracotta", accent),
            (10, "sage dark", sageDark),
            (11, "gold", typeColor),
            (12, "steel", steel),
            (13, "dark sienna", accentDark),
            (14, "sage", sage),
            (15, "cream", bg),
        ]
    }

    var exports: [ThemeExportItem] {
        let ghosttyPalette = ansiSlots
            .map { "palette = \($0.0)=\($0.2.hex)" }
            .joined(separator: "\n")
        return [
            ThemeExportItem(
                id: "ghostty",
                name: "Ghostty",
                category: "Terminals",
                filename: "sienna",
                installCommand: "sienna install ghostty",
                template: """
                # Sienna theme for Ghostty
                background = \(bg.hex)
                foreground = \(fg.hex)
                cursor-color = \(cursor.hex)
                cursor-text = \(bg.hex)
                selection-background = \(selection.hex)
                selection-foreground = \(fg.hex)
                \(ghosttyPalette)
                """
            ),
            ThemeExportItem(
                id: "swiftui",
                name: "iOS SwiftUI",
                category: "Apple Native",
                filename: "SiennaTheme.swift",
                installCommand: "sienna export swift > SiennaTheme.swift",
                template: """
                import SwiftUI

                public enum SiennaTheme {
                    public static let background = Color(red: \(String(format: "%.4f", bg.r)), green: \(String(format: "%.4f", bg.g)), blue: \(String(format: "%.4f", bg.b))) // \(bg.hex)
                    public static let foreground = Color(red: 0.1020, green: 0.1020, blue: 0.1020) // \(fg.hex)
                    public static let accent     = Color(red: \(String(format: "%.4f", accent.r)), green: \(String(format: "%.4f", accent.g)), blue: \(String(format: "%.4f", accent.b))) // \(accent.hex)
                    public static let selection  = Color(red: \(String(format: "%.4f", selection.r)), green: \(String(format: "%.4f", selection.g)), blue: \(String(format: "%.4f", selection.b))) // \(selection.hex)
                    public static let border     = Color(red: \(String(format: "%.4f", border.r)), green: \(String(format: "%.4f", border.g)), blue: \(String(format: "%.4f", border.b))) // \(border.hex)
                }
                """
            ),
            ThemeExportItem(
                id: "neovim",
                name: "Neovim",
                category: "Editors",
                filename: "sienna.lua",
                installCommand: "sienna install neovim",
                template: """
                -- Sienna colorscheme for Neovim (~/.config/nvim/colors/sienna.lua)
                vim.o.termguicolors = true
                vim.o.background = "light"
                vim.g.colors_name = "sienna"

                vim.api.nvim_set_hl(0, "Normal", { fg = "\(fg.hex)", bg = "\(bg.hex)" })
                vim.api.nvim_set_hl(0, "Visual", { bg = "\(selection.hex)" })
                vim.api.nvim_set_hl(0, "StatusLine", { fg = "\(bg.hex)", bg = "\(accent.hex)", bold = true })
                vim.api.nvim_set_hl(0, "String", { fg = "\(stringColor.hex)" })
                vim.api.nvim_set_hl(0, "Keyword", { fg = "\(keyword.hex)" })
                vim.api.nvim_set_hl(0, "Function", { fg = "\(info.hex)" })
                """
            ),
            ThemeExportItem(
                id: "android",
                name: "Android Compose",
                category: "Android",
                filename: "SiennaTheme.kt",
                installCommand: "sienna export kotlin > SiennaTheme.kt",
                template: """
                package com.sienna.theme

                import androidx.compose.material3.lightColorScheme
                import androidx.compose.ui.graphics.Color

                val SiennaColorScheme = lightColorScheme(
                    primary = Color(0xFF\(accent.hex.dropFirst())),
                    onPrimary = Color(0xFF\(bg.hex.dropFirst())),
                    background = Color(0xFF\(bg.hex.dropFirst())),
                    onBackground = Color(0xFF\(fg.hex.dropFirst())),
                    surface = Color(0xFF\(bg.hex.dropFirst())),
                    outline = Color(0xFF\(border.hex.dropFirst())),
                )
                """
            ),
            ThemeExportItem(
                id: "web-css",
                name: "Web CSS Tokens",
                category: "Web",
                filename: "sienna.css",
                installCommand: "sienna export css > sienna.css",
                template: """
                :root {
                  color-scheme: light;
                  --sienna-bg: \(bg.hex);
                  --sienna-bg-subtle: \(bgSubtle.hex);
                  --sienna-fg: \(fg.hex);
                  --sienna-selection: \(selection.hex);
                  --sienna-border: \(border.hex);
                  --sienna-accent: \(accent.hex);
                  --sienna-accent-dark: \(accentDark.hex);
                }
                """
            ),
            ThemeExportItem(
                id: "tmux",
                name: "tmux",
                category: "Terminals",
                filename: "sienna.conf",
                installCommand: "sienna install tmux",
                template: """
                # Source from ~/.tmux.conf
                set -g status-style "bg=\(accent.hex),fg=\(bg.hex)"
                set -g window-status-current-style "bg=\(bg.hex),fg=\(accent.hex),bold"
                set -g pane-border-style "fg=\(border.hex)"
                set -g pane-active-border-style "fg=\(accent.hex)"
                """
            ),
        ]
    }

    func applyPreset(_ preset: PresetSpec) {
        withAnimation(.spring(duration: 0.28, bounce: 0.12)) {
            hueShift = preset.hueShift
            warmth = preset.warmth
            paperTone = preset.paperTone
        }
        triggerHaptic()
    }

    func reset() {
        withAnimation(.spring(duration: 0.28, bounce: 0.12)) {
            hueShift = 0
            warmth = 0
            paperTone = 0
        }
        triggerHaptic()
        notify("Reset to canonical Burnt Sienna")
    }

    func copy(_ text: String, label: String) {
        #if canImport(UIKit)
        UIPasteboard.general.string = text
        #endif
        triggerHaptic()
        notify("Copied \(label)")
    }

    func triggerHaptic() {
        #if canImport(UIKit)
        UIImpactFeedbackGenerator(style: .light).impactOccurred()
        #endif
    }

    func notify(_ msg: String) {
        withAnimation(.easeOut(duration: 0.18)) {
            toastMessage = msg
        }
        Task {
            try? await Task.sleep(for: .seconds(2))
            if toastMessage == msg {
                withAnimation(.easeOut(duration: 0.18)) {
                    toastMessage = nil
                }
            }
        }
    }

    func wcagLabel(for color: RGBColor) -> String {
        if color.hex == bg.hex { return "Base" }
        let ratio = color.contrastRatio(against: bg)
        let floored = floor(ratio * 10.0) / 10.0
        let grade = ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA Large" : "Fail"
        return String(format: "%.1f:1 %@", floored, grade)
    }
}
