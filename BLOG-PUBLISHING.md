# PixelNation Blog Studio

Public: /blog. Private: /admin/blog via the existing PixelNation magic-link sign-in, with a separate blog_admins membership tied to an active, verified account.

The database migration defines public.blog_posts and public.blog_admins with RLS. Only published or scheduled rows with publish_at <= database current time can be read by visitors. Active members of blog_admins can read, insert and update posts. A scheduled row becomes public when due without cron or redeployment; the editor displays it as Published at that time. Move to Draft clears publish_at and removes the article from public routes and sitemap. No delete API is exposed. Never grant customer accounts editorial access.

Posts: unique URL slug, title, description, category, image, image_alt, featured, keywords, intro, sections (array of {heading,paragraphs}), cta (object containing title,description,label,href), read_time_minutes, status and publish_at. The public renderer uses the anonymous client and explicitly filters visible rows. The server never needs a service-role key for blog editing.

Editorial workflow: draft first; publish immediately or schedule in America/Chicago once approved. If using authorized database tools to publish on behalf of the owner, identify only this website project (crsleyqfaxosokcbvest), verify exact slug/status first, preserve existing published URLs, use a future timestamptz for scheduled posts, and verify public article + sitemap after publishing. Drafts remain private. The first seven preview articles are seeded as owner-approved launch content. Do not modify RepairForge or any other project.

Editor media uses existing PixelNation site images. For a new image, first add it to the website's public/images directory and deploy the asset, then use its existing path and accurate alt text.
