# Sienna theme for dooit v3
# https://github.com/dooit-org/dooit
from dooit.api import DooitAPI, subscribe
from dooit.api.events import Startup
from dooit.api.theme import DooitThemeBase


class Sienna(DooitThemeBase):
    _name: str = "sienna"

    # Surfaces
    background1: str = "#FAF9F5"
    background2: str = "#F3F0E8"
    background3: str = "#E0DDD5"

    # Foregrounds
    foreground1: str = "#1a1a1a"
    foreground2: str = "#2c2c2c"
    foreground3: str = "#8c8c8c"

    # Palette
    red: str = "#c44d4d"
    orange: str = "#D77757"
    yellow: str = "#c9984a"
    green: str = "#4a8c5c"
    blue: str = "#3d7ab5"
    purple: str = "#7c5cc4"
    magenta: str = "#B85535"
    cyan: str = "#5A7490"

    # Accents
    primary: str = "#D77757"
    secondary: str = "#C08B5C"
    accent1: str = "#D77757"
    accent2: str = "#8BAF80"
    accent3: str = "#7A92A8"


@subscribe(Startup)
def apply_sienna(api: DooitAPI, _):
    api.css.set_theme(Sienna)
