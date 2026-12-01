"""PNG captures from tools/poster.cjs -> the WebP posters the landing opens on (two desktop widths and the phone one)."""
from PIL import Image
d = Image.open('public/media/poster-desk.png').convert('RGB')
d.save('public/media/poster-2560.webp', quality=78, method=6)
d.resize((1600, 675), Image.LANCZOS).save('public/media/poster-1600.webp', quality=78, method=6)
Image.open('public/media/poster-phone.png').convert('RGB').save('public/media/poster-phone.webp', quality=74, method=6)
