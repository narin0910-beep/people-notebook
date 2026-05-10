import cv2
import os

video_path = 'shinramen.mp4'
cap = cv2.VideoCapture(video_path)

# 30초 전체 분량을 고려한 10개의 추출 지점
timestamps = [1.5, 4.5, 7.5, 10.5, 13.5, 16.5, 19.5, 22.5, 25.5, 28.5]
frame_files = []

if not cap.isOpened():
    print("Error opening video file")
else:
    fps = cap.get(cv2.CAP_PROP_FPS)
    for i, ts in enumerate(timestamps):
        frame_no = int(ts * fps)
        cap.set(cv2.CAP_PROP_POS_FRAMES, frame_no)
        ret, frame = cap.read()
        if ret:
            filename = f'frame_{i+1}.jpg'
            cv2.imwrite(filename, frame)
            frame_files.append(filename)

cap.release()
print(frame_files)