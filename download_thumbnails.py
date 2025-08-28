import requests
from os import mkdir
from os.path import exists

host = "https://speech.microsoft.com"
assets_folder = "./assets/avatar"

avatar_options = [
    {
        "character": "Harry",
        "styles": ["business", "casual", "youthful"]
    },
    {
        "character": "Jeff",
        "styles": ["business", "formal"]
    },
    {
        "character": "Lisa",
        "styles": ["casual-sitting", "graceful-sitting", "graceful-standing", "technical-sitting", "technical-standing"]
    },
    {
        "character": "Lori",
        "styles": ["casual", "formal", "graceful"]
    },
    {
        "character": "Max",
        "styles": ["business", "casual", "formal"]
    },
    {
        "character": "Meg",
        "styles": ["business", "casual", "formal"]
    }
]

# Create the assets folder if it doesn't exist
if not exists(assets_folder):
    mkdir(assets_folder)

for avatar in avatar_options:
    character = avatar["character"].lower()
    character_folder = f"{assets_folder}/{character}"
    if not exists(character_folder):
        mkdir(character_folder)

    for style in avatar["styles"]:
        url = f"{host}{assets_folder}/{character}/{character}-{style.lower()}-thumbnail.png"
        thumbnail_path = f"{character_folder}/{character}-{style.lower()}-thumbnail.png"
        response = requests.get(url)
        if response.status_code == 200:
            with open(thumbnail_path, "wb") as f:
                f.write(response.content)
            print(f"Downloaded {thumbnail_path}")
        else:
            print(f"Failed to download {url}")