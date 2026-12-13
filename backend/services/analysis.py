from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from pypdf import PdfReader
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

IMAGES = [".png", ".jpg", ".jpeg"]
TEXTS = [".txt", ".pdf"]


# pHash: shrink, apply DCT, keep the main patterns as 64 bits
def load_gray(path, size):
    """Grayscale picture on a white background (handles transparent PNGs)."""
    with Image.open(path) as img:
        img = img.convert("RGBA")
        canvas = Image.new("RGBA", img.size, "white")
        canvas.alpha_composite(img)
        return canvas.convert("L").resize(size, Image.LANCZOS)


# pHash: shrink, apply DCT, keep the main patterns as 64 bits
def phash(path):
    small = load_gray(path, (32, 32))
    low = cv2.dct(np.float32(small))[:8, :8]
    return low > np.median(low)


def image_score(a, b):  # 1.0 means the hashes are identical
    return 1 - np.count_nonzero(phash(a) != phash(b)) / 64


def read_text(path):
    if Path(path).suffix.lower() == ".pdf":
        return " ".join(p.extract_text() or "" for p in PdfReader(path).pages)
    return Path(path).read_text(encoding="utf-8", errors="ignore")


def text_scores(target, others):
    matrix = TfidfVectorizer(stop_words="english").fit_transform(
        [target] + others)
    return cosine_similarity(matrix[0:1], matrix[1:])[0]