
import json
import os
import time
import urllib.request
import urllib.parse
import urllib.error
import email.utils
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PEOPLE_FILE = os.path.join(ROOT, "assets", "people.js")
OUTPUT_DIR = os.path.join(ROOT, "assets", "people")

os.makedirs(OUTPUT_DIR, exist_ok=True)

with open(PEOPLE_FILE, encoding="utf-8") as f:
    content = f.read()

S = json.loads(
    content.split("window.SCI=")[1]
    .split(";\nwindow.SCI_GROUPS")[0]
)

HEADERS = {
    "User-Agent": "TiaLab/2.0 (educational project)"
}

MAX_RETRIES = 5
IMAGE_WIDTH = 400
REQUEST_INTERVAL = 2


def retry_delay(response, attempt):
    if response is not None:
        retry_after = response.headers.get("Retry-After")

        if retry_after:
            try:
                return max(1, int(retry_after))
            except ValueError:
                try:
                    retry_date = email.utils.parsedate_to_datetime(retry_after)
                    return max(
                        1,
                        (retry_date - datetime.now(timezone.utc)).total_seconds()
                    )
                except Exception:
                    pass

    return min(2 ** (attempt + 1), 60)


def download(url, timeout=30):
    for attempt in range(MAX_RETRIES):
        response = None

        try:
            request = urllib.request.Request(
                url,
                headers=HEADERS
            )

            response = urllib.request.urlopen(
                request,
                timeout=timeout
            )

            with response:
                return response.read(), response.headers.get("Content-Type", "")

        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 502, 503, 504):
                raise

            wait = retry_delay(e, attempt)

            print(
                f"خطای {e.code} | "
                f"تلاش مجدد پس از {wait:.0f} ثانیه"
            )

            time.sleep(wait)

        except (urllib.error.URLError, TimeoutError) as e:
            wait = retry_delay(response, attempt)

            print(
                f"خطای ارتباطی: {e} | "
                f"تلاش مجدد پس از {wait:.0f} ثانیه"
            )

            time.sleep(wait)

    raise RuntimeError("تعداد تلاش‌های مجدد تمام شد")


success = 0
skipped = 0
failed = []

try:
    for index, (key, person) in enumerate(S.items(), 1):
        output = os.path.join(OUTPUT_DIR, key + ".jpg")

        try:
            if os.path.isfile(output) and os.path.getsize(output) > 0:
                skipped += 1
                print(f"[{index}/{len(S)}] موجود: {key}")
                continue

            wiki_name = urllib.parse.quote(
                person["w"],
                safe=""
            )

            api_url = (
                "https://en.wikipedia.org/w/api.php"
                "?action=query"
                "&format=json"
                "&prop=pageimages"
                "&piprop=thumbnail"
                f"&pithumbsize={IMAGE_WIDTH}"
                "&redirects=1"
                f"&titles={wiki_name}"
            )

            api_data, _ = download(api_url, timeout=20)
            result = json.loads(api_data)

            pages = result["query"]["pages"]
            page = next(iter(pages.values()))

            thumbnail = page.get("thumbnail", {}).get("source")

            if not thumbnail:
                print(f"[{index}/{len(S)}] بدون تصویر: {key}")
                failed.append(key)
                continue

            image_data, content_type = download(thumbnail)

            if not content_type.lower().startswith("image/"):
                raise ValueError(
                    f"نوع فایل تصویر نیست: {content_type}"
                )

            if not image_data:
                raise ValueError("تصویر خالی دریافت شد")

            temp_output = output + ".tmp"

            with open(temp_output, "wb") as f:
                f.write(image_data)

            os.replace(temp_output, output)

            success += 1
            print(f"[{index}/{len(S)}] OK: {key}")

        except Exception as e:
            failed.append(key)
            print(f"[{index}/{len(S)}] ERROR: {key} | {e}")

        finally:
            time.sleep(REQUEST_INTERVAL)

finally:
    print("\n========== نتیجه ==========")
    print("موفق:", success)
    print("قبلاً موجود:", skipped)
    print("ناموفق:", len(failed))

    if failed:
        print("\nتصاویر ناموفق:")
        for key in failed:
            print("-", key)

    print("===========================")
