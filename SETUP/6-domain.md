# Step 6 — Domain in sitemap / robots  ·  needs: your final website URL
After deploying (Netlify / Vercel gives you a URL, or your own domain), run in this folder:

    node set-domain.js https://your-site-url.com

It updates `sitemap.xml`, `robots.txt` and the share-preview image link in every page. Then submit `https://your-site-url.com/sitemap.xml` in Google Search Console.
