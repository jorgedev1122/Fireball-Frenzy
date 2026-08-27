from pathlib import Path
import struct
import zlib

W, H = 24, 24
canvas = [[(0, 0, 0, 0) for _ in range(W)] for _ in range(H)]

def set_pixel(x, y, color):
    if 0 <= x < W and 0 <= y < H:
        canvas[y][x] = color

def draw_circle(cx, cy, r, color, fill=True):
    for y in range(cy - r, cy + r + 1):
        for x in range(cx - r, cx + r + 1):
            if (x - cx) ** 2 + (y - cy) ** 2 <= r * r:
                if fill or ((x - cx) ** 2 + (y - cy) ** 2) >= (r - 1) ** 2:
                    set_pixel(x, y, color)

def draw_line(x0, y0, x1, y1, color):
    dx = abs(x1 - x0)
    dy = -abs(y1 - y0)
    sx = 1 if x0 < x1 else -1
    sy = 1 if y0 < y1 else -1
    err = dx + dy
    while True:
        set_pixel(x0, y0, color)
        if x0 == x1 and y0 == y1:
            break
        e2 = 2 * err
        if e2 >= dy:
            err += dy
            x0 += sx
        if e2 <= dx:
            err += dx
            y0 += sy

# Background head silhouette
for y in range(H):
    for x in range(W):
        dx = x - 11.5
        dy = y - 11.5
        if dx * dx + dy * dy <= 10 * 10:
            canvas[y][x] = (88, 110, 129, 255)

# Inner face
for y in range(H):
    for x in range(W):
        dx = x - 11.5
        dy = y - 11.5
        if dx * dx + dy * dy <= 8.5 * 8.5:
            canvas[y][x] = (140, 162, 181, 255)

# Shadow and outline
for y in range(H):
    for x in range(W):
        dx = x - 11.5
        dy = y - 11.5
        if 8.5 * 8.5 <= dx * dx + dy * dy <= 9.5 * 9.5:
            canvas[y][x] = (67, 84, 102, 255)

# Eyes
for x, y in [(8, 10), (14, 10)]:
    set_pixel(x, y, (30, 38, 53, 255))
    set_pixel(x + 1, y, (30, 38, 53, 255))
    set_pixel(x, y + 1, (30, 38, 53, 255))
    set_pixel(x + 1, y + 1, (30, 38, 53, 255))
# nose and mouth
set_pixel(11, 13, (30, 38, 53, 255))
set_pixel(11, 15, (30, 38, 53, 255))
set_pixel(10, 16, (30, 38, 53, 255))
set_pixel(11, 16, (30, 38, 53, 255))
set_pixel(12, 16, (30, 38, 53, 255))

# Hair / outline bump
for y in range(H):
    for x in range(W):
        if 8.0 * 8.0 <= (x - 11.5) ** 2 + (y - 8.0) ** 2 <= 9.0 * 9.0:
            canvas[y][x] = (50, 63, 78, 255)

# Write PNG
out = Path('assets/player-head.png')
out.parent.mkdir(exist_ok=True)
raw = b''
for row in canvas:
    raw += b'\x00' + b''.join(bytes((r, g, b, a)) for r, g, b, a in row)

def png_chunk(chunk_type, data):
    return struct.pack('>I', len(data)) + chunk_type + data + struct.pack('>I', zlib.crc32(chunk_type + data) & 0xFFFFFFFF)

png_bytes = b'\x89PNG\r\n\x1a\n'
png_bytes += png_chunk(b'IHDR', struct.pack('>IIBBBBB', W, H, 8, 6, 0, 0, 0))
png_bytes += png_chunk(b'IDAT', zlib.compress(raw, 9))
png_bytes += png_chunk(b'IEND', b'')
out.write_bytes(png_bytes)
print(out)
