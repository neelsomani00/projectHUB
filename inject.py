"""
inject.py — called by .github/workflows/deploy.yml at build time.
Replaces placeholder strings in dist/index.html with real secret values.
Uses plain Python str.replace() which handles JWT dots/slashes safely,
unlike sed which breaks on special characters.
"""
import sys
import pathlib

if len(sys.argv) != 4:
    print("Usage: python3 inject.py <hash> <supabase_url> <supabase_anon>")
    sys.exit(1)

hash_val = sys.argv[1]
sb_url   = sys.argv[2]
sb_anon  = sys.argv[3]

p    = pathlib.Path("dist/index.html")
html = p.read_text(encoding="utf-8")

PLACEHOLDERS = {
    "__PASSWORD_HASH__": hash_val,
    "__SUPABASE_URL__":  sb_url,
    "__SUPABASE_ANON__": sb_anon,
}

for placeholder, value in PLACEHOLDERS.items():
    if placeholder not in html:
        print(f"ERROR: {placeholder} not found in dist/index.html")
        print("Check that vite.config.js still contains injectRuntimePlugin.")
        sys.exit(1)
    html = html.replace(placeholder, value)

# Sanity check — fail loudly rather than ship a broken site
remaining = [k for k in PLACEHOLDERS if k in html]
if remaining:
    print(f"ERROR: These placeholders were not replaced: {remaining}")
    sys.exit(1)

p.write_text(html, encoding="utf-8")
print(f"Injected: hash={hash_val[:8]}... url={sb_url[:30]}... anon={sb_anon[:20]}...")
