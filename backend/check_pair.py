import sys
import numpy as np
from services import analysis as ai

a, b = sys.argv[1], sys.argv[2]


def thumb(path):
    return np.asarray(ai.load_gray(path, (32, 32)), dtype=float).ravel()


x, y = thumb(a), thumb(b)
x, y = x - x.mean(), y - y.mean()
denom = np.linalg.norm(x) * np.linalg.norm(y)
corr = float(x @ y / denom) if denom else 0.0

print("pHash score          :", round(float(ai.image_score(a, b)), 3))
print("Thumbnail correlation:", round(corr, 3))