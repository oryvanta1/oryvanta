"""Generate the ORYVANTA email icon using only the Python standard library."""
import math
import struct
import zlib
from pathlib import Path

SIZE = 128
SAMPLES = 3
HEX = [(18, 4), (30, 11), (30, 25), (18, 32), (6, 25), (6, 11)]


def distance_to_segment(x, y, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)))
    return math.hypot(x - a[0] - t * dx, y - a[1] - t * dy)


def pixel(x, y):
    corner_x = max(10 - x, 0, x - 26)
    corner_y = max(10 - y, 0, y - 26)
    if math.hypot(corner_x, corner_y) > 10:
        return (0, 0, 0, 0)
    t = (x + y) / 72
    color = tuple(round(a + (b - a) * t) for a, b in zip((11, 26, 51), (29, 78, 216)))
    edges = list(zip(HEX, HEX[1:] + HEX[:1])) + [((18, 8), (18, 12.5)), ((18, 23.5), (18, 28))]
    if any(distance_to_segment(x, y, a, b) <= 1.05 for a, b in edges):
        color = (255, 255, 255)
    if abs(math.hypot(x - 18, y - 18) - 5.5) <= 1.1:
        color = (147, 197, 253)
    return (*color, 255)


def chunk(kind, data):
    return struct.pack('!I', len(data)) + kind + data + struct.pack('!I', zlib.crc32(kind + data) & 0xffffffff)


rows = bytearray()
for y in range(SIZE):
    rows.append(0)
    for x in range(SIZE):
        samples = [pixel((x + (sx + .5) / SAMPLES) * 36 / SIZE,
                         (y + (sy + .5) / SAMPLES) * 36 / SIZE)
                   for sy in range(SAMPLES) for sx in range(SAMPLES)]
        rows.extend(round(sum(s[c] for s in samples) / len(samples)) for c in range(4))

output = Path(__file__).resolve().parents[1] / 'client' / 'public' / 'oryvanta-email-logo.png'
output.parent.mkdir(parents=True, exist_ok=True)
output.write_bytes(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('!2I5B', SIZE, SIZE, 8, 6, 0, 0, 0))
                   + chunk(b'IDAT', zlib.compress(rows, 9)) + chunk(b'IEND', b''))
