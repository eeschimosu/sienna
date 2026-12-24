// Sienna Theme for Android (Jetpack Compose / Material 3)
// Generated from palette.json v1.1.0 — warm cream light scheme.
package com.sienna.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

object SiennaPalette {
    val Background          = Color(0xFFFAF9F5)
    val BackgroundSubtle    = Color(0xFFF3F0E8)
    val SurfaceElevated     = Color(0xFFFFFFFF)
    val Foreground          = Color(0xFF1A1A1A)
    val ForegroundSecondary = Color(0xFF2C2C2C)
    val ForegroundMuted     = Color(0xFF8C8C8C)
    val Selection           = Color(0xFFE0DDD5)
    val Border              = Color(0xFFD5D0C8)
    val Inactive            = Color(0xFFB0A99E)
    val Indent              = Color(0xFFEDEAE2)
    val Accent              = Color(0xFFD77757)
    val AccentHover         = Color(0xFFC06040)
    val AccentDark          = Color(0xFFB85535)
    val AccentLight         = Color(0xFFE8C4A8)
    val AccentWarm          = Color(0xFFE8A87C)
    val Cursor              = Color(0xFFD97757)
    val Golden              = Color(0xFFD4A276)
    val Caramel             = Color(0xFFC08B5C)
    val Sage                = Color(0xFF8BAF80)
    val SageDark            = Color(0xFF6E9A62)
    val Steel               = Color(0xFF7A92A8)
    val SteelDark           = Color(0xFF5A7490)
    val Comment             = Color(0xFF8C8C8C)
    val String              = Color(0xFF4A8C5C)
    val Keyword             = Color(0xFF7C5CC4)
    val Function            = Color(0xFF3D7AB5)
    val Type                = Color(0xFFB5873D)
    val Number              = Color(0xFFC15F3C)
    val Error               = Color(0xFFC44D4D)
    val Warning             = Color(0xFFC9984A)
    val Info                = Color(0xFF3D7AB5)
    val Added               = Color(0xFF4A8C5C)
}

val SiennaColorScheme = lightColorScheme(
    primary = SiennaPalette.Accent,
    onPrimary = SiennaPalette.Background,
    primaryContainer = SiennaPalette.AccentLight,
    onPrimaryContainer = SiennaPalette.Foreground,
    secondary = SiennaPalette.Caramel,
    onSecondary = SiennaPalette.Background,
    tertiary = SiennaPalette.Sage,
    onTertiary = SiennaPalette.Foreground,
    background = SiennaPalette.Background,
    onBackground = SiennaPalette.Foreground,
    surface = SiennaPalette.Background,
    onSurface = SiennaPalette.Foreground,
    surfaceVariant = SiennaPalette.BackgroundSubtle,
    onSurfaceVariant = SiennaPalette.ForegroundMuted,
    outline = SiennaPalette.Border,
    error = SiennaPalette.Error,
    onError = SiennaPalette.Background,
)

@Composable
fun SiennaTheme(content: @Composable () -> Unit) {
    MaterialTheme(colorScheme = SiennaColorScheme, content = content)
}
