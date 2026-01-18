import os
from PIL import Image

source = 'public/default-model.webp'
dest = 'public/default-model.png'

if os.path.exists(source):
    try:
        im = Image.open(source).convert("RGB")
        im.save(dest, "png")
        print(f"Successfully converted {source} to {dest}")
    except Exception as e:
        print(f"Error converting image: {e}")
else:
    print(f"Source file {source} not found")
