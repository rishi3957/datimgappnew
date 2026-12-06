# Meet Cute

India-first, responsive dating app frontend with fictional adult profiles. Static HTML, CSS and JavaScript. No dependencies, backend, real authentication, precise location, payments, analytics, or real messaging. Includes a local demo login, fictional profile signup, profile editing, and logout. Demo actions are stored in the current browser. Filters → Reset demo clears local progress.

## Dream Date experience
Start with a three-answer quiz: activity, time, and pace. Every specified answer is a hard match; optional filters still apply. No mismatching people appear. Each mode keeps its own viewed queue, while mutual demo matches are shared:
- **Dream Match:** browse compatible profiles and see the answers upfront.
- **Blind Mode:** text-only cards with photos and names hidden; swipe or use Pass/Like.
- **Pick a Plan:** find and invite a person based on a date idea without seeing a profile first.
- **First Hello:** answer a prompt rather than swipe. If interest is mutual the answer starts the simulated chat.
- **Ask First:** send a custom or suggested question to a compatible person, read their labeled scripted demo reply, then pass or connect. If both are interested, the question and reply carry into chat.
- **Same Page:** make three date-dilemma choices before seeing the other person’s preset answers. Compare similarities and differences, then pass or connect. The count is a conversation starter, not a score or extra match filter.
- **Voice Notes:** record a local voice question (up to 15 seconds, permission required) or use a sample recording. Listen, send, and play a topic-matched scripted audio reply. No audio is uploaded or transcribed; recordings are discarded when you leave the mode. Demo voice tracks are pre-generated MP3 files.

Try Coffee & conversation, Daytime, and Slow & easy for a quick successful demo. If a combination yields no one, change the quiz; the app never loosens it silently.

## Run
```sh
python3 -m http.server 8000 --directory docs
node --test tests/demo.test.cjs
```

Open http://localhost:8000. For GitHub Pages publish the contents of `docs/` from main.

## Research: what shaped the prototype
Qualitative scan of public Indian App Store review pages for four well-known dating apps, cross-checked against selected Play Store reviews and India-focused discussion where relevant. Visible reviews are self-selected and store-ranked; we did not estimate prevalence or verify complaints as incidents.

| Source | What reviewers liked or requested | Problems reviewers described | Design response |
|---|---|---|---|
| [Tinder, India App Store](https://apps.apple.com/in/app/tinder-dating-app-meet-date/id547702041?platform=iphone&see-all=reviews), [Play Store](https://play.google.com/store/apps/details?gl=IN&id=com.tinder) | Better filtering and value from paid features | Suspected fake accounts and filters or paid visibility that felt unreliable | Strict filters, clear empty state, no paywall or paid boost |
| [Bumble, India App Store](https://apps.apple.com/in/app/bumble-dating-app-chat-date/id930441707?platform=iphone&see-all=reviews) | Combine multiple hobbies in discovery | Suspected fake profiles even when labeled verified; confusing match/chat state | Multiple interests, explicit mutual-match state, reachable block/report controls |
| [Hinge, India App Store](https://apps.apple.com/in/app/hinge-dating-app-match-date/id595287172?platform=iphone&see-all=reviews), [Play Store](https://play.google.com/store/apps/details?gl=IN&id=co.hinge.app) | Conversation via profile prompts is an interaction worth retaining | Reviewers wanted clarity about moderation and refund decisions | Prompt-specific likes and an opener; demo explicitly says where reports do and do not go |
| [Aisle, India App Store](https://apps.apple.com/in/app/aisle-indian-dating-app/id1001481078?platform=iphone&see-all=reviews), [Play Store](https://play.google.com/store/apps/details?id=com.aisle.app&hl=en_GB) | Stronger location and relationship-intent controls | Harassment and impersonation concerns, with mixed views on paid access | City-only discovery, visible dating intention, block/report without premium |
| [India-focused public discussion](https://www.reddit.com/r/Indiangirlsontinder/comments/1pqpblz/men_on_bumblehinge_have_given_me_v_serious_trust/) | More active, consistent interactions | Inactive profiles and abrupt drop-offs | Optional activity filter based on fictional signals, without exact last-seen timestamps |

MVP hypothesis: give users fewer but more relevant profiles, help them start a conversation without paying, and let them leave a conversation immediately. Do not promise more matches or a fix for ghosting. Before real users are invited, prioritize adult eligibility, consent, account deletion, enforceable blocks, report handling and appeals, abuse prevention, privacy controls and real verification. The prototype does none of that server-side.
