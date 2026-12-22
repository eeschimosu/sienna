# typed: false
# frozen_string_literal: true

# Sienna — warm light theme (cream + terracotta) for terminals, editors, TUIs, Web, iOS, and Android.
#
# Install:
#   brew tap eeschimosu/sienna
#   brew install sienna
#
# For private tap installs before public release:
#   brew install --HEAD eeschimosu/sienna/sienna
class Sienna < Formula
  desc "Warm light theme (cream + terracotta) for terminals, editors and TUIs"
  homepage "https://sienna.ichim.me"
  url "https://github.com/eeschimosu/homebrew-sienna.git", branch: "main"
  version "1.1.0"
  license "MIT"
  head "https://github.com/eeschimosu/homebrew-sienna.git", branch: "main"

  def install
    bin.install "bin/sienna"
    pkgshare.install "themes"
    pkgshare.install "palette.json" if File.exist?("palette.json")
    pkgshare.install "README.md" if File.exist?("README.md")
    pkgshare.install "docs" if File.exist?("docs")

    # Wire Homebrew pkgshare into BREW_ROOT without breaking SIENNA_ROOT overrides.
    inreplace bin/"sienna", /^BREW_ROOT=""$/, "BREW_ROOT=\"#{pkgshare}\""
  end

  def caveats
    <<~EOS
      Sienna is installed. Next steps:

        sienna list                    # show available integrations
        sienna palette                 # print the color palette
        sienna doctor                  # verify assets and environment
        sienna install all             # install dedicated theme files (safe backups)
        sienna preview delta           # print snippet configs (auto-raw when piped)
        sienna export swift            # export tokens for Web, iOS, or Android

      GUI apps (iTerm2, Terminal.app, Xcode, Alfred, VS Code, Chrome) use manual import.
      Run `sienna preview <app>` for step-by-step instructions.
    EOS
  end

  test do
    assert_match "sienna", shell_output("#{bin}/sienna version")
    assert_match "ghostty", shell_output("#{bin}/sienna list")
    assert_match "#D77757", shell_output("#{bin}/sienna export css")
    assert_match "present", shell_output("#{bin}/sienna doctor")
  end
end
