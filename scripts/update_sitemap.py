#!/usr/bin/env python3
"""重新生成 sitemap.xml（域名取自仓库根 CNAME）。

用法：
    python3 scripts/update_sitemap.py          # 生成并写入 sitemap.xml
    python3 scripts/update_sitemap.py --check  # 只校验，不写入

说明：
    站点自定义域名为 toolkits.mbormc.com，由仓库根目录的 CNAME 文件声明。
    本脚本读取该文件作为 sitemap 的 base-url，保证与实际访问域名始终一致。
"""
import datetime
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
CNAME = ROOT / "CNAME"
SITEMAP = ROOT / "sitemap.xml"
PATTERNS = ("*.html", "news/*.html", "toolkits/*.html")
EXCLUDE = {"/404.html", "/news/新建文本文档.txt"}


def base_url():
    if not CNAME.exists():
        sys.exit("缺少 CNAME 文件，无法确定站点域名")
    host = CNAME.read_text(encoding="utf-8").strip()
    return f"https://{host}"


def collect():
    pages = []
    for pattern in PATTERNS:
        for f in sorted(ROOT.glob(pattern)):
            rel = f.relative_to(ROOT).as_posix()
            url = "/" if rel == "index.html" else "/" + rel
            if url in EXCLUDE:
                continue
            pages.append(url)
    return sorted(set(pages))


def render(base, pages):
    stamp = datetime.datetime.now().strftime("%Y-%m-%dT%H:%M:%S+08:00")
    body = "".join(
        f"<url>\n<loc>{base}{u}</loc>\n<lastmod>{stamp}</lastmod>\n</url>\n"
        for u in pages
    )
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + body + "</urlset>\n"
    )


def main():
    base = base_url()
    pages = collect()
    xml = render(base, pages)
    if "--check" in sys.argv:
        old = SITEMAP.read_text(encoding="utf-8") if SITEMAP.exists() else ""
        print(f"base-url: {base}/")
        print(f"页面数: {len(pages)}")
        print("状态:", "一致" if old == xml else "需更新（--check 只比对，不写入）")
        return
    SITEMAP.write_text(xml, encoding="utf-8")
    print(f"sitemap.xml 已更新：{len(pages)} 条 URL，base-url {base}/")


if __name__ == "__main__":
    main()
