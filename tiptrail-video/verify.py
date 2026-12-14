"""Check the delivery format, demo alignment and both QR codes in the encode."""
import json
import subprocess
from pathlib import Path

import cv2

movie = "out/final.mp4"
streams = json.loads(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_streams", "-of", "json", movie
]))["streams"]
video, audio = streams
assert video["codec_name"] == "h264" and audio["codec_name"] == "aac"
assert (video["width"], video["height"], video["avg_frame_rate"]) == (1920, 1080, "30/1")
assert int(video["nb_frames"]) == 5340
assert all(abs(float(s["duration"]) - 178) < 0.04 for s in streams)

capture = cv2.VideoCapture(movie)


def read(frame):
    capture.set(cv2.CAP_PROP_POS_FRAMES, frame)
    ok, image = capture.read()
    assert ok, frame
    return image


# Compare the phone interior outside the two zooms, including both boundary frames.
for offset in [0, 300, 600, 900, 1200, 1410, 1710, 1830, 2160, 2400, 2700, 2939]:
    phone = read(1350 + offset)[95:985, 759:1161]
    original = cv2.imread(str(Path("out/demo") / f"{offset}.jpg"))
    error = cv2.absdiff(phone, cv2.resize(original, (402, 890))).mean()
    assert error < 9, (offset, error)

for offset in [15, 150, 235, 300, 374]:
    phone = read(4290 + offset)[95:985, 759:1161]
    original = cv2.imread(f"out/missing/{offset}.jpg")
    error = cv2.absdiff(phone, cv2.resize(original, (402, 890))).mean()
    assert error < 9, (offset, error)

ok, links, *_ = cv2.QRCodeDetector().detectAndDecodeMulti(read(176 * 30))
capture.release()
assert ok and set(links) == {
    "https://github.com/shane2512/TipTrial",
    "https://github.com/shane2512/TipTrial/releases/download/v0.2.0/TipTrail-v0.2.0.apk",
}, links
print("Passed format, 17 demo samples and both end-card links", links)
