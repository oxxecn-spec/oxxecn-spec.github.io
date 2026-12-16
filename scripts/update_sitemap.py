#!/usr/bin/env python3
"""重新生成 sitemap.xml。

用法：
    python3 scripts/update_sitemap.py          # 生成并写入 sitemap.xml
    python3 scripts/update_sitemap.py --check  # 只校验，不写入

说明：
    站点自定义域名为 toolkits.mbormc.com。
    注意：仓库根目录不放 CNAME 文件 —— Cloudflare Pages 与 GitHub Pages 会争抢同一自定义域名，
    存在 CNAME 时 Cloudflare Pages 构建持续失败。域名在此处以常量声明并与页面 canonical 保持一致。
"""
import datetime
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
HOST = "toolkits.mbormc.com"
SITEMAP = ROOT / "sitemap.xml"
PATTERNS = ("*.html", "news/*.html", "toolkits/*.html")
EXCLUDE = {"/404.html", "/news/新建文本文档.txt"}


def base_url():
    return f"https://{HOST}"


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
