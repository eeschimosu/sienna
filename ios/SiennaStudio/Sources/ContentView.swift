import SwiftUI

struct ContentView: View {
    @Environment(SiennaPaletteStore.self) private var store
    @State private var selectedTab = 0

    var body: some View {
        ZStack(alignment: .bottom) {
            TabView(selection: $selectedTab) {
                StudioTabView()
                    .tabItem { Label("Studio", systemImage: "paintpalette.fill") }
                    .tag(0)

                PaletteTabView()
                    .tabItem { Label("Palette", systemImage: "square.grid.2x2.fill") }
                    .tag(1)

                ExportTabView()
                    .tabItem { Label("Export", systemImage: "square.and.arrow.up.fill") }
                    .tag(2)
            }
            .tint(store.accent.swiftUIColor)

            if let toast = store.toastMessage {
                HStack(spacing: 8) {
                    Image(systemName: "checkmark.circle.fill")
                        .foregroundStyle(store.accent.swiftUIColor)
                    Text(toast)
                        .font(.footnote.weight(.semibold))
                        .foregroundStyle(store.bg.swiftUIColor)
                }
                .padding(.horizontal, 16)
                .padding(.vertical, 10)
                .background(store.fg.swiftUIColor, in: Capsule())
                .shadow(color: .black.opacity(0.16), radius: 12, y: 4)
                .padding(.bottom, 68)
                .transition(.move(edge: .bottom).combined(with: .opacity))
            }
        }
    }
}

struct StudioTabView: View {
    @Environment(SiennaPaletteStore.self) private var store
    @State private var previewMode = 0
    @State private var showAbout = false

    var body: some View {
        @Bindable var bindable = store
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 22) {
                    // Sculptural parchment mineral header
                    ZStack(alignment: .bottomLeading) {
                        Canvas { ctx, size in
                            let accent = store.accent.swiftUIColor
                            let caramel = store.caramel.swiftUIColor

                            let bigCircle = CGRect(
                                x: size.width - 130,
                                y: -36,
                                width: 170,
                                height: 170
                            )
                            ctx.fill(Path(ellipseIn: bigCircle), with: .color(accent.opacity(0.22)))

                            let smallCircle = CGRect(
                                x: size.width - 178,
                                y: 24,
                                width: 100,
                                height: 100
                            )
                            ctx.fill(Path(ellipseIn: smallCircle), with: .color(caramel.opacity(0.18)))

                            var arc = Path()
                            arc.addArc(
                                center: CGPoint(x: size.width - 45, y: 50),
                                radius: 112,
                                startAngle: .degrees(90),
                                endAngle: .degrees(215),
                                clockwise: false
                            )
                            ctx.stroke(arc, with: .color(store.fg.swiftUIColor.opacity(0.18)), lineWidth: 1)
                        }
                        .frame(height: 150)

                        VStack(alignment: .leading, spacing: 6) {
                            HStack(alignment: .firstTextBaseline, spacing: 6) {
                                Text("Sienna")
                                    .font(.system(size: 46, weight: .heavy, design: .default))
                                    .tracking(-1.4)
                                    .foregroundStyle(store.fg.swiftUIColor)
                                Circle()
                                    .fill(store.accent.swiftUIColor)
                                    .frame(width: 11, height: 11)
                            }
                            Text("Warm parchment and burnt terracotta for every screen.")
                                .font(.subheadline)
                                .foregroundStyle(store.fgMuted.swiftUIColor)
                        }
                        .padding(20)
                    }
                    .background(store.bgSubtle.swiftUIColor, in: RoundedRectangle(cornerRadius: 22, style: .continuous))
                    .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 22, style: .continuous)
                            .stroke(store.border.swiftUIColor, lineWidth: 1)
                    )

                    // Live Workbench Switcher
                    VStack(alignment: .leading, spacing: 12) {
                        Picker("Preview mode", selection: $previewMode) {
                            Text("Terminal").tag(0)
                            Text("SwiftUI").tag(1)
                            Text("Contrast").tag(2)
                        }
                        .pickerStyle(.segmented)

                        if previewMode == 0 {
                            terminalPreviewCard
                        } else if previewMode == 1 {
                            swiftCodePreviewCard
                        } else {
                            contrastMetricsCard
                        }
                    }

                    // Pigment Presets
                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            Text("Mineral presets")
                                .font(.headline)
                                .foregroundStyle(store.fg.swiftUIColor)
                            Spacer()
                            if store.isModified {
                                Button("Reset") { store.reset() }
                                    .font(.subheadline.weight(.semibold))
                                    .foregroundStyle(store.accentDark.swiftUIColor)
                            }
                        }

                        LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
                            ForEach(store.presets) { preset in
                                let active =
                                    store.hueShift == preset.hueShift &&
                                    store.warmth == preset.warmth &&
                                    store.paperTone == preset.paperTone
                                Button {
                                    store.applyPreset(preset)
                                } label: {
                                    VStack(alignment: .leading, spacing: 4) {
                                        Text(preset.name)
                                            .font(.subheadline.weight(.semibold))
                                            .foregroundStyle(store.fg.swiftUIColor)
                                        Text(preset.subtitle)
                                            .font(.caption)
                                            .foregroundStyle(store.fgMuted.swiftUIColor)
                                            .lineLimit(2)
                                    }
                                    .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
                                    .padding(12)
                                    .background(
                                        active ? store.bg.swiftUIColor : store.bgSubtle.swiftUIColor,
                                        in: RoundedRectangle(cornerRadius: 14, style: .continuous)
                                    )
                                    .overlay(
                                        RoundedRectangle(cornerRadius: 14, style: .continuous)
                                            .stroke(
                                                active ? store.accent.swiftUIColor : store.border.swiftUIColor,
                                                lineWidth: active ? 1.5 : 1
                                            )
                                    )
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }

                    // Interactive Pigment Lab Sliders
                    VStack(alignment: .leading, spacing: 14) {
                        Text("Pigment lab")
                            .font(.headline)
                            .foregroundStyle(store.fg.swiftUIColor)

                        sliderRow(
                            label: "Terracotta hue",
                            valueText: "\(Int(store.hueShift))°",
                            value: $bindable.hueShift,
                            range: -24...24
                        )
                        sliderRow(
                            label: "Pigment warmth",
                            valueText: "\(Int(store.warmth))%",
                            value: $bindable.warmth,
                            range: -15...15
                        )
                        sliderRow(
                            label: "Parchment brightness",
                            valueText: "\(Int(store.paperTone))%",
                            value: $bindable.paperTone,
                            range: -4...3
                        )
                    }
                    .padding(16)
                    .background(store.bgSubtle.swiftUIColor, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 18, style: .continuous)
                            .stroke(store.border.swiftUIColor, lineWidth: 1)
                    )
                }
                .padding(.horizontal, 18)
                .padding(.top, 12)
                .padding(.bottom, 32)
            }
            .background(store.bg.swiftUIColor.ignoresSafeArea())
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .topBarTrailing) {
                    Button {
                        showAbout = true
                    } label: {
                        Image(systemName: "info.circle")
                            .foregroundStyle(store.fg.swiftUIColor)
                    }
                    .accessibilityLabel("About and Privacy Policy")
                }
            }
            .sheet(isPresented: $showAbout) {
                AboutPrivacySheet()
                    .environment(store)
                    .presentationDetents([.medium])
            }
        }
    }

    private func sliderRow(label: String, valueText: String, value: Binding<Double>, range: ClosedRange<Double>) -> some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack {
                Text(label)
                    .font(.subheadline.weight(.medium))
                    .foregroundStyle(store.fg.swiftUIColor)
                Spacer()
                Text(valueText)
                    .font(.system(.subheadline, design: .monospaced).weight(.semibold))
                    .foregroundStyle(store.accentDark.swiftUIColor)
            }
            Slider(value: value, in: range, step: 1)
                .tint(store.accent.swiftUIColor)
        }
    }

    private var terminalPreviewCard: some View {
        VStack(alignment: .leading, spacing: 10) {
            HStack(spacing: 6) {
                Circle().fill(store.accent.swiftUIColor).frame(width: 9, height: 9)
                Circle().fill(store.caramel.swiftUIColor).frame(width: 9, height: 9)
                Circle().fill(store.sage.swiftUIColor).frame(width: 9, height: 9)
                Spacer()
                Text("ghostty // ANSI 0-15")
                    .font(.system(.caption, design: .monospaced))
                    .foregroundStyle(store.fgMuted.swiftUIColor)
            }

            Text("~/sienna main $ sienna palette")
                .font(.system(.footnote, design: .monospaced).weight(.semibold))
                .foregroundStyle(store.accent.swiftUIColor)

            LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 6), count: 8), spacing: 6) {
                ForEach(store.ansiSlots, id: \.0) { slot, name, col in
                    Button {
                        store.copy(col.hex, label: "ANSI \(slot) (\(col.hex))")
                    } label: {
                        RoundedRectangle(cornerRadius: 5, style: .continuous)
                            .fill(col.swiftUIColor)
                            .frame(height: 24)
                            .overlay(
                                RoundedRectangle(cornerRadius: 5, style: .continuous)
                                    .stroke(store.border.swiftUIColor, lineWidth: 0.75)
                            )
                    }
                    .buttonStyle(.plain)
                    .accessibilityLabel("Copy ANSI \(slot) \(name) \(col.hex)")
                }
            }

            HStack {
                Text("bg \(store.bg.hex)")
                Spacer()
                Text("accent \(store.accent.hex)")
                    .foregroundStyle(store.accentDark.swiftUIColor)
            }
            .font(.system(.caption, design: .monospaced))
            .foregroundStyle(store.fgMuted.swiftUIColor)
        }
        .padding(16)
        .background(store.bg.swiftUIColor, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .stroke(store.border.swiftUIColor, lineWidth: 1)
        )
    }

    private var swiftCodePreviewCard: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text("// SiennaTheme.swift")
                .foregroundStyle(store.fgMuted.swiftUIColor)
            HStack(spacing: 0) {
                Text("struct ").foregroundStyle(store.keyword.swiftUIColor)
                Text("SiennaCard").foregroundStyle(store.typeColor.swiftUIColor)
                Text(": View {").foregroundStyle(store.fg.swiftUIColor)
            }
            HStack(spacing: 0) {
                Text("  let ").foregroundStyle(store.keyword.swiftUIColor)
                Text("accent = ").foregroundStyle(store.fg.swiftUIColor)
                Text("\"\(store.accent.hex)\"").foregroundStyle(store.stringColor.swiftUIColor)
            }
            HStack(spacing: 0) {
                Text("  let ").foregroundStyle(store.keyword.swiftUIColor)
                Text("paper  = ").foregroundStyle(store.fg.swiftUIColor)
                Text("\"\(store.bg.hex)\"").foregroundStyle(store.stringColor.swiftUIColor)
            }
            Text("}").foregroundStyle(store.fg.swiftUIColor)
        }
        .font(.system(.footnote, design: .monospaced))
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(16)
        .background(store.bg.swiftUIColor, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .stroke(store.border.swiftUIColor, lineWidth: 1)
        )
    }

    private var contrastMetricsCard: some View {
        VStack(spacing: 10) {
            metricRow("Ink on parchment", color: store.fg)
            Divider().overlay(store.border.swiftUIColor)
            metricRow("Terracotta dark on parchment", color: store.accentDark)
            Divider().overlay(store.border.swiftUIColor)
            metricRow("String green on parchment", color: store.sageDark)
            Divider().overlay(store.border.swiftUIColor)
            metricRow("Function blue on parchment", color: store.info)
        }
        .padding(16)
        .background(store.bg.swiftUIColor, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
        .overlay(
            RoundedRectangle(cornerRadius: 18, style: .continuous)
                .stroke(store.border.swiftUIColor, lineWidth: 1)
        )
    }

    private func metricRow(_ title: String, color: RGBColor) -> some View {
        HStack {
            Circle().fill(color.swiftUIColor).frame(width: 14, height: 14)
            Text(title)
                .font(.subheadline)
                .foregroundStyle(store.fg.swiftUIColor)
            Spacer()
            Text(store.wcagLabel(for: color))
                .font(.system(.caption, design: .monospaced).weight(.semibold))
                .foregroundStyle(store.sageDark.swiftUIColor)
        }
    }
}

struct PaletteTabView: View {
    @Environment(SiennaPaletteStore.self) private var store

    var body: some View {
        NavigationStack {
            ScrollView {
                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 12) {
                    ForEach(store.swatches) { swatch in
                        Button {
                            store.copy(swatch.color.hex, label: "\(swatch.name) \(swatch.color.hex)")
                        } label: {
                            VStack(alignment: .leading, spacing: 0) {
                                Rectangle()
                                    .fill(swatch.color.swiftUIColor)
                                    .frame(height: 68)
                                    .overlay(alignment: .bottom) {
                                        Rectangle().fill(store.border.swiftUIColor).frame(height: 0.75)
                                    }

                                VStack(alignment: .leading, spacing: 3) {
                                    Text(swatch.name)
                                        .font(.subheadline.weight(.semibold))
                                        .foregroundStyle(store.fg.swiftUIColor)
                                    HStack {
                                        Text(swatch.color.hex)
                                            .foregroundStyle(store.fgMuted.swiftUIColor)
                                        Spacer()
                                        Text(store.wcagLabel(for: swatch.color))
                                            .foregroundStyle(store.accentDark.swiftUIColor)
                                    }
                                    .font(.system(.caption, design: .monospaced))
                                }
                                .padding(10)
                            }
                            .background(Color.white, in: RoundedRectangle(cornerRadius: 16, style: .continuous))
                            .clipShape(RoundedRectangle(cornerRadius: 16, style: .continuous))
                            .overlay(
                                RoundedRectangle(cornerRadius: 16, style: .continuous)
                                    .stroke(store.border.swiftUIColor, lineWidth: 1)
                            )
                        }
                        .buttonStyle(.plain)
                    }
                }
                .padding(18)
            }
            .background(store.bg.swiftUIColor.ignoresSafeArea())
            .navigationTitle("Sienna Palette")
        }
    }
}

struct ExportTabView: View {
    @Environment(SiennaPaletteStore.self) private var store
    @State private var selectedID = "ghostty"

    private var activeExport: ThemeExportItem {
        store.exports.first(where: { $0.id == selectedID }) ?? store.exports[0]
    }

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: 16) {
                    ScrollView(.horizontal, showsIndicators: false) {
                        HStack(spacing: 8) {
                            ForEach(store.exports) { item in
                                let selected = item.id == activeExport.id
                                Button {
                                    store.triggerHaptic()
                                    selectedID = item.id
                                } label: {
                                    Text(item.name)
                                        .font(.subheadline.weight(.semibold))
                                        .padding(.horizontal, 14)
                                        .padding(.vertical, 8)
                                        .background(
                                            selected ? store.accentDark.swiftUIColor : store.bgSubtle.swiftUIColor,
                                            in: Capsule()
                                        )
                                        .foregroundStyle(selected ? store.bg.swiftUIColor : store.fg.swiftUIColor)
                                }
                                .buttonStyle(.plain)
                            }
                        }
                    }

                    VStack(alignment: .leading, spacing: 12) {
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(activeExport.name)
                                    .font(.headline)
                                    .foregroundStyle(store.fg.swiftUIColor)
                                Text(activeExport.filename)
                                    .font(.system(.caption, design: .monospaced))
                                    .foregroundStyle(store.fgMuted.swiftUIColor)
                            }
                            Spacer()
                            ShareLink(item: activeExport.template, subject: Text("Sienna \(activeExport.filename)")) {
                                Label("Share", systemImage: "square.and.arrow.up")
                                    .font(.subheadline.weight(.semibold))
                                    .padding(.horizontal, 14)
                                    .padding(.vertical, 8)
                                    .background(store.accentDark.swiftUIColor, in: Capsule())
                                    .foregroundStyle(store.bg.swiftUIColor)
                            }
                        }

                        ScrollView(.horizontal, showsIndicators: false) {
                            Text(activeExport.template)
                                .font(.system(.caption, design: .monospaced))
                                .foregroundStyle(store.fg.swiftUIColor)
                                .padding(14)
                        }
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(store.bg.swiftUIColor, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                        .overlay(
                            RoundedRectangle(cornerRadius: 12, style: .continuous)
                                .stroke(store.border.swiftUIColor, lineWidth: 1)
                        )

                        Button {
                            store.copy(activeExport.template, label: activeExport.filename)
                        } label: {
                            Label("Copy \(activeExport.filename)", systemImage: "doc.on.doc")
                                .font(.subheadline.weight(.semibold))
                                .frame(maxWidth: .infinity)
                                .padding(.vertical, 12)
                                .background(store.selection.swiftUIColor, in: RoundedRectangle(cornerRadius: 12, style: .continuous))
                                .foregroundStyle(store.fg.swiftUIColor)
                        }
                        .buttonStyle(.plain)
                    }
                    .padding(16)
                    .background(store.bgSubtle.swiftUIColor, in: RoundedRectangle(cornerRadius: 18, style: .continuous))
                    .overlay(
                        RoundedRectangle(cornerRadius: 18, style: .continuous)
                            .stroke(store.border.swiftUIColor, lineWidth: 1)
                    )
                }
                .padding(18)
            }
            .background(store.bg.swiftUIColor.ignoresSafeArea())
            .navigationTitle("Export Themes")
        }
    }
}

private struct AboutPrivacySheet: View {
    @Environment(SiennaPaletteStore.self) private var store
    @Environment(ProStore.self) private var pro
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        NavigationStack {
            List {
                Section("Privacy") {
                    Text("Sienna Studio runs 100% on-device with zero accounts, zero tracking, and zero data collection.")
                        .font(.subheadline)
                        .foregroundStyle(store.fg.swiftUIColor)
                    if let privacyURL = URL(string: "https://sienna.iglustar.io/privacy") {
                        Link("Read Privacy Policy", destination: privacyURL)
                            .foregroundStyle(store.accentDark.swiftUIColor)
                    }
                }
                ProSettingsSection(name: "Sienna", site: URL(string: "https://sienna.iglustar.io/#pro")!, store: pro)
                Section("Support & Open Source") {
                    if let studioURL = URL(string: "https://sienna.iglustar.io") {
                        Link("Sienna Studio Web", destination: studioURL)
                            .foregroundStyle(store.accentDark.swiftUIColor)
                    }
                    if let issuesURL = URL(string: "https://github.com/eeschimosu/sienna/issues") {
                        Link("Support & Issues (GitHub)", destination: issuesURL)
                            .foregroundStyle(store.accentDark.swiftUIColor)
                    }
                }
            }
            .scrollContentBackground(.hidden)
            .background(store.bg.swiftUIColor)
            .navigationTitle("About Sienna Studio")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .confirmationAction) {
                    Button("Done") { dismiss() }
                        .foregroundStyle(store.accentDark.swiftUIColor)
                }
            }
        }
    }
}
