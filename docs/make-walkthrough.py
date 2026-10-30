"""Create a captioned screenshot walkthrough; not a continuous screen recording."""
from pathlib import Path
import subprocess
import concurrent.futures

root = Path(__file__).resolve().parent
work = root / 'video-work'
work.mkdir(exist_ok=True)
scenes = [
 ('01-welcome.jpg', 'KITCHENFLOW ATELIER', 'A cinematic welcome. A calmer way to run the pass.'),
 ('02-overview.jpg', '01 / THE COMMAND ROOM', 'Tickets, station load and preparation in one considered workspace.'),
 ('03-board.jpg', '02 / KEEP EVERY COURSE MOVING', 'Search the live board. Filter by station. Open the details that matter.'),
 ('04-ticket.jpg', '03 / THE DETAILS STAY WITH THE DISH', 'Allergy notes, promise times, priority and guarded hold / release actions.'),
 ('05-completed.jpg', '04 / FROM FIRST FIRE TO FINAL PLATE', 'Complete a ticket, record its journey and recall it when needed.'),
 ('06-prep.jpg', '05 / EVERYTHING IN ITS PLACE', 'Check off preparation. Your overview reflects the progress.'),
 ('07-pantry.jpg', '06 / A WELL-STOCKED KITCHEN', 'Receive ingredients and see below-par stock update immediately.'),
 ('08-brigade.jpg', '07 / ONE KITCHEN. ONE TEAM.', 'Pause new intake for a busy station. Keep existing work moving.'),
 ('11-insights.jpg', '08 / THE STORY OF SERVICE', 'Timestamp-based metrics, an action journal and exportable demo data.'),
 ('09-mobile-welcome.jpg', '09 / DESIGNED TO TRAVEL', 'A responsive welcome and workspace for phone, tablet and desktop.'),
 ('10-mobile-board.jpg', 'YOUR NEXT GREAT SERVICE STARTS HERE', 'Interactive portfolio demo. Data is saved in this browser, not a shared backend.'),
]

def render(scene):
 i, (file, title, caption) = scene
 (work / f'title-{i}.txt').write_text(title, encoding='utf-8')
 (work / f'caption-{i}.txt').write_text(caption, encoding='utf-8')
 # A consistent canvas keeps the video playable even when browser captures differ in size.
 filters = (
  'scale=1840:900:force_original_aspect_ratio=decrease,'
  'pad=1920:1080:(ow-iw)/2:20:color=0x202a1c,setsar=1,'
  f"drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':textfile=title-{i}.txt:fontcolor=0xdbe7bd:fontsize=26:x=40:y=949,"
  f"drawtext=fontfile='C\\:/Windows/Fonts/arial.ttf':textfile=caption-{i}.txt:fontcolor=white:fontsize=25:x=40:y=995,"
  'fade=t=in:st=0:d=0.35,fade=t=out:st=6.65:d=0.35'
 )
 subprocess.run(['ffmpeg','-y','-loglevel','error','-loop','1','-i',str(root/'screenshots'/file),'-vf',filters,'-t','7','-r','30','-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-threads','2',str(work/f'scene-{i:02}.mp4')],cwd=work,check=True)
 return i

if __name__ == '__main__':
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
  for i in pool.map(render, enumerate(scenes)): print(f'Scene {i+1}/{len(scenes)} ready',flush=True)
 (work/'concat.txt').write_text('\n'.join(f"file 'scene-{i:02}.mp4'" for i in range(len(scenes))),encoding='utf-8')
 output=root.parent.parent/'KitchenFlow-Atelier-Walkthrough.mp4'
 subprocess.run(['ffmpeg','-y','-loglevel','error','-f','concat','-safe','0','-i',str(work/'concat.txt'),'-c','copy','-movflags','+faststart',str(output)],check=True)
 print(str(output),flush=True)
