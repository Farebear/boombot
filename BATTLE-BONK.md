# Battle Bonk for sunburst

The game lives at `/battle-bonk`. The press page lives at `/presskit/battle-bonk` and still serves `/presskit`. The previous game, press, logo and archive URLs redirect in vercel.json. The new public ZIP is `/Battle-Bonk-Presskit.zip`. The old press folder, ZIP and trailer videos remain on disk for reference. Deployment exclusions are in .vercelignore. Old video links temporarily point to the press page.

The web hero uses the approved landscape and portrait compositions with the logo already in place. The press kit also includes the transparent logo and clean panoramic artwork.

## Add the approved trailer

After checking the new title card and audio, run these commands in this worktree with Node 22+, zip and unzip. Replace the example source path with the approved 1080p MP4.

```sh
mkdir -p Battle-Bonk-Presskit/Trailer
cp "/path/to/approved.mp4" Battle-Bonk-Presskit/Trailer/battle-bonk-trailer-1080p.mp4
node scripts/pack-battle-bonk.mjs
```

The script refreshes the archive, factsheet, both size labels, game and press video players, navigation and direct download. It uses the same MP4 for playback and download. Keep the trailer outside the kit until it's ready. Rerun the script whenever the package changes.

Before publishing, confirm the title approval, check a Vercel preview including redirects and the ZIP, and test playback on desktop and phone. The Steam link uses app ID 4174360.
