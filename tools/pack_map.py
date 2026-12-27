"""Rebuild the map's delivery files from the unchanged survey bundles."""
from pathlib import Path
from array import array
from zlib import compress, decompress

root = Path(__file__).resolve().parents[1] / "docs" / "map"
terrain = (root / "terrain.bin").read_bytes()
village = (root / "village.bin").read_bytes()
assert len(terrain) == 7337651 and len(village) == 4503442

# Preserve full regional sampling for 24 km around the village. The outer
# horizon uses one point per four rows/columns. All survey tiles stay intact.
raw = decompress(terrain[:3816197])
n = 2400 * 1800
assert len(raw) == n * 2
grid = array("H")
for i in range(n):
    prev = grid[-1] if i % 2400 else 0
    grid.append((prev + raw[i] + 256 * raw[n+i]) & 65535)

def elevations(x, y, width, height, step):
    lo, hi = bytearray(), bytearray()
    for row in range(y, y + step * height, step):
        prev = 0
        for col in range(x, x + step * width, step):
            value = grid[row * 2400 + col]
            diff = (value - prev) & 65535
            lo.append(diff & 255)
            hi.append(diff >> 8)
            prev = value
    return compress(lo + hi, 9)

horizon = elevations(0, 0, 600, 450, 4)
local = elevations(1098, 184, 401, 267, 1)
files = {
    "terrain-core.bin": horizon + local + terrain[3816197:],
    "village-core.bin": compress(village[1048576:3858801], 9),
    "village-light.bin": compress(village[:1048576] + village[3858801:], 9),
}
print("horizon, local", len(horizon), len(local))
for name, data in files.items():
    print(name, len(data))
    (root / name).write_bytes(data)
