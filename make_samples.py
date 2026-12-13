import random
from pathlib import Path
from PIL import Image, ImageDraw

folder = Path(__file__).parent / "sample_data"
folder.mkdir(exist_ok=True)

# The same pictures are made every time the script runs
random.seed(7)

# Draw random coloured boxes to make a picture, then a resized copy
img = Image.new("RGB", (800, 600), "white")
draw = ImageDraw.Draw(img)
for _ in range(12):
    x, y = random.randint(0, 600), random.randint(0, 400)
    color = tuple(random.randint(0, 255) for _ in range(3))
    draw.rectangle([x, y, x + 200, y + 150], fill=color)

img.save(folder / "original.png")
img.resize((400, 300)).save(folder / "resized_copy.png")
print("Pictures created in", folder)

# Sample text files for the text-similarity test
(folder / "text_original.txt").write_text(
    "Blockchain technology records ownership of digital assets using "
    "cryptographic hashes and timestamps. Each registration is stored in a "
    "tamper evident ledger that anyone can verify.")
(folder / "text_similar.txt").write_text(
    "Blockchain technology records ownership of digital files using "
    "cryptographic hashes and timestamps. Each registration is saved in a "
    "tamper evident ledger that anyone can verify.")
(folder / "text_unrelated.txt").write_text(
    "The monsoon season brings heavy rainfall to the southern coast, and "
    "farmers prepare their paddy fields for planting rice seedlings.")
print("Text samples created in", folder)