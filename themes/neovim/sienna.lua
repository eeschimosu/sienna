-- Sienna colorscheme for Neovim
-- Install to ~/.config/nvim/colors/sienna.lua and run :colorscheme sienna
-- Background: #FAF9F5 | Foreground: #1a1a1a | Accent: #D77757

vim.cmd("highlight clear")
if vim.fn.exists("syntax_on") == 1 then
  vim.cmd("syntax reset")
end

vim.o.termguicolors = true
vim.o.background = "light"
vim.g.colors_name = "sienna"

local c = {
  bg = "#FAF9F5",
  bg_subtle = "#F3F0E8",
  fg = "#1a1a1a",
  fg_secondary = "#2c2c2c",
  accent = "#D77757",
  accent_hover = "#C06040",
  accent_dark = "#B85535",
  cursor = "#D97757",
  selection = "#E0DDD5",
  border = "#d5d0c8",
  inactive = "#b0a99e",
  indent = "#EDEAE2",
  golden = "#D4A276",
  caramel = "#C08B5C",
  sage = "#8BAF80",
  sage_dark = "#6E9A62",
  steel = "#7A92A8",
  steel_dark = "#5A7490",
  comment = "#8c8c8c",
  string = "#4a8c5c",
  keyword = "#7c5cc4",
  func = "#3d7ab5",
  type = "#b5873d",
  number = "#C15F3C",
  error = "#c44d4d",
  warn = "#c9984a",
  info = "#3d7ab5",
  diff_add = "#d4eedb",
  diff_change = "#e8e4d0",
  diff_delete = "#f7d4d4",
}

local function hl(group, opts)
  vim.api.nvim_set_hl(0, group, opts)
end

-- Editor chrome
hl("Normal", { fg = c.fg, bg = c.bg })
hl("NormalFloat", { fg = c.fg, bg = c.bg_subtle })
hl("FloatBorder", { fg = c.border, bg = c.bg_subtle })
hl("Cursor", { fg = c.bg, bg = c.cursor })
hl("CursorLine", { bg = c.bg_subtle })
hl("CursorColumn", { bg = c.bg_subtle })
hl("ColorColumn", { bg = c.bg_subtle })
hl("LineNr", { fg = c.inactive })
hl("CursorLineNr", { fg = c.accent, bold = true })
hl("SignColumn", { bg = c.bg })
hl("VertSplit", { fg = c.border })
hl("WinSeparator", { fg = c.border })
hl("Visual", { bg = c.selection })
hl("VisualNOS", { bg = c.selection })
hl("Search", { fg = c.bg, bg = c.accent })
hl("IncSearch", { fg = c.bg, bg = c.accent_dark })
hl("CurSearch", { fg = c.bg, bg = c.accent_dark })
hl("Substitute", { fg = c.bg, bg = c.accent })
hl("MatchParen", { fg = c.accent_dark, bg = c.selection, bold = true })
hl("Folded", { fg = c.comment, bg = c.bg_subtle })
hl("FoldColumn", { fg = c.inactive, bg = c.bg })
hl("NonText", { fg = c.border })
hl("SpecialKey", { fg = c.border })
hl("Whitespace", { fg = c.indent })
hl("EndOfBuffer", { fg = c.bg })

-- Popup menu
hl("Pmenu", { fg = c.fg, bg = c.bg_subtle })
hl("PmenuSel", { fg = c.fg, bg = c.selection, bold = true })
hl("PmenuSbar", { bg = c.bg_subtle })
hl("PmenuThumb", { bg = c.border })

-- Statusline & tabline (distinct active vs inactive)
hl("StatusLine", { fg = c.bg, bg = c.accent, bold = true })
hl("StatusLineNC", { fg = c.comment, bg = c.bg_subtle })
hl("WinBar", { fg = c.fg, bg = c.bg, bold = true })
hl("WinBarNC", { fg = c.comment, bg = c.bg })
hl("TabLine", { fg = c.comment, bg = c.bg_subtle })
hl("TabLineSel", { fg = c.bg, bg = c.accent, bold = true })
hl("TabLineFill", { bg = c.bg_subtle })

-- Messages & prompts
hl("ModeMsg", { fg = c.accent, bold = true })
hl("MsgArea", { fg = c.fg })
hl("WarningMsg", { fg = c.warn })
hl("ErrorMsg", { fg = c.error })
hl("MoreMsg", { fg = c.info })
hl("Question", { fg = c.info })
hl("Title", { fg = c.accent, bold = true })
hl("Directory", { fg = c.info })

-- Diagnostics
hl("DiagnosticError", { fg = c.error })
hl("DiagnosticWarn", { fg = c.warn })
hl("DiagnosticInfo", { fg = c.info })
hl("DiagnosticHint", { fg = c.sage_dark })
hl("DiagnosticUnderlineError", { undercurl = true, sp = c.error })
hl("DiagnosticUnderlineWarn", { undercurl = true, sp = c.warn })
hl("DiagnosticUnderlineInfo", { undercurl = true, sp = c.info })
hl("DiagnosticUnderlineHint", { undercurl = true, sp = c.sage_dark })

-- Diff
hl("DiffAdd", { bg = c.diff_add })
hl("DiffChange", { bg = c.diff_change })
hl("DiffDelete", { bg = c.diff_delete })
hl("DiffText", { bg = c.selection, bold = true })

-- Syntax (canonical Sienna syntax tokens)
hl("Comment", { fg = c.comment, italic = true })
hl("Constant", { fg = c.number })
hl("String", { fg = c.string })
hl("Character", { fg = c.string })
hl("Number", { fg = c.number })
hl("Boolean", { fg = c.number })
hl("Float", { fg = c.number })
hl("Identifier", { fg = c.fg_secondary })
hl("Function", { fg = c.func })
hl("Statement", { fg = c.keyword })
hl("Conditional", { fg = c.keyword })
hl("Repeat", { fg = c.keyword })
hl("Label", { fg = c.keyword })
hl("Operator", { fg = c.accent_dark })
hl("Keyword", { fg = c.keyword })
hl("Exception", { fg = c.keyword })
hl("PreProc", { fg = c.accent })
hl("Include", { fg = c.keyword })
hl("Define", { fg = c.keyword })
hl("Macro", { fg = c.accent })
hl("Type", { fg = c.type })
hl("StorageClass", { fg = c.keyword })
hl("Structure", { fg = c.type })
hl("Typedef", { fg = c.type })
hl("Special", { fg = c.accent })
hl("SpecialChar", { fg = c.accent })
hl("Tag", { fg = c.accent })
hl("Delimiter", { fg = c.fg_secondary })
hl("SpecialComment", { fg = c.comment, italic = true })
hl("Debug", { fg = c.error })
hl("Underlined", { underline = true })
hl("Error", { fg = c.error })
hl("Todo", { fg = c.bg, bg = c.accent, bold = true })

-- Treesitter
hl("@variable", { fg = c.fg_secondary })
hl("@variable.builtin", { fg = c.accent_dark })
hl("@variable.parameter", { fg = c.fg_secondary, italic = true })
hl("@constant", { fg = c.number })
hl("@constant.builtin", { fg = c.number })
hl("@string", { fg = c.string })
hl("@string.escape", { fg = c.accent })
hl("@string.regex", { fg = c.accent })
hl("@character", { fg = c.string })
hl("@number", { fg = c.number })
hl("@boolean", { fg = c.number })
hl("@float", { fg = c.number })
hl("@function", { fg = c.func })
hl("@function.builtin", { fg = c.func })
hl("@function.call", { fg = c.func })
hl("@function.method", { fg = c.func })
hl("@function.method.call", { fg = c.func })
hl("@constructor", { fg = c.type })
hl("@keyword", { fg = c.keyword })
hl("@keyword.function", { fg = c.keyword })
hl("@keyword.return", { fg = c.keyword })
hl("@keyword.operator", { fg = c.accent_dark })
hl("@operator", { fg = c.accent_dark })
hl("@punctuation.bracket", { fg = c.comment })
hl("@punctuation.delimiter", { fg = c.comment })
hl("@type", { fg = c.type })
hl("@type.builtin", { fg = c.type })
hl("@tag", { fg = c.accent })
hl("@tag.attribute", { fg = c.type })
hl("@tag.delimiter", { fg = c.comment })
hl("@property", { fg = c.fg_secondary })
hl("@module", { fg = c.type })

-- LSP semantic tokens
hl("@lsp.type.function", { fg = c.func })
hl("@lsp.type.method", { fg = c.func })
hl("@lsp.type.property", { fg = c.fg_secondary })
hl("@lsp.type.variable", { fg = c.fg_secondary })
hl("@lsp.type.parameter", { fg = c.fg_secondary, italic = true })
hl("@lsp.type.type", { fg = c.type })
hl("@lsp.type.class", { fg = c.type })
hl("@lsp.type.interface", { fg = c.type })
hl("@lsp.type.enum", { fg = c.type })
hl("@lsp.type.namespace", { fg = c.type })
hl("@lsp.type.keyword", { fg = c.keyword })
hl("@lsp.type.string", { fg = c.string })
hl("@lsp.type.number", { fg = c.number })

-- GitSigns, Neo-tree, Telescope, Which-key, Lazy
hl("GitSignsAdd", { fg = c.string })
hl("GitSignsChange", { fg = c.warn })
hl("GitSignsDelete", { fg = c.error })

hl("NeoTreeNormal", { fg = c.fg, bg = c.bg })
hl("NeoTreeNormalNC", { fg = c.fg, bg = c.bg })
hl("NeoTreeDirectoryIcon", { fg = c.accent })
hl("NeoTreeDirectoryName", { fg = c.fg })
hl("NeoTreeRootName", { fg = c.accent, bold = true })
hl("NeoTreeFileName", { fg = c.fg })
hl("NeoTreeGitAdded", { fg = c.string })
hl("NeoTreeGitModified", { fg = c.warn })
hl("NeoTreeGitDeleted", { fg = c.error })
hl("NeoTreeIndentMarker", { fg = c.border })
hl("NeoTreeWinSeparator", { fg = c.border, bg = c.bg })

hl("TelescopeNormal", { fg = c.fg, bg = c.bg })
hl("TelescopeBorder", { fg = c.border, bg = c.bg })
hl("TelescopePromptNormal", { fg = c.fg, bg = c.bg_subtle })
hl("TelescopePromptBorder", { fg = c.border, bg = c.bg_subtle })
hl("TelescopePromptTitle", { fg = c.bg, bg = c.accent, bold = true })
hl("TelescopePreviewTitle", { fg = c.bg, bg = c.info, bold = true })
hl("TelescopeResultsTitle", { fg = c.bg, bg = c.sage_dark, bold = true })
hl("TelescopeSelection", { bg = c.selection })
hl("TelescopeMatching", { fg = c.accent, bold = true })

hl("IblIndent", { fg = c.indent })
hl("IblScope", { fg = c.accent })
hl("WhichKey", { fg = c.accent })
hl("WhichKeyGroup", { fg = c.info })
hl("WhichKeyDesc", { fg = c.fg })
hl("WhichKeySeparator", { fg = c.comment })

-- Terminal ANSI 0-15
vim.g.terminal_color_0 = "#1a1a1a"
vim.g.terminal_color_1 = "#c44d4d"
vim.g.terminal_color_2 = "#4a8c5c"
vim.g.terminal_color_3 = "#c9984a"
vim.g.terminal_color_4 = "#3d7ab5"
vim.g.terminal_color_5 = "#7c5cc4"
vim.g.terminal_color_6 = "#5A7490"
vim.g.terminal_color_7 = "#2c2c2c"
vim.g.terminal_color_8 = "#8c8c8c"
vim.g.terminal_color_9 = "#D77757"
vim.g.terminal_color_10 = "#6E9A62"
vim.g.terminal_color_11 = "#b5873d"
vim.g.terminal_color_12 = "#7A92A8"
vim.g.terminal_color_13 = "#B85535"
vim.g.terminal_color_14 = "#8BAF80"
vim.g.terminal_color_15 = "#FAF9F5"
