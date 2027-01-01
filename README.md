# Solskola

**[Öppna Solskola](https://coriakin.github.io/skola/)** · [Gå direkt till Klockan](https://coriakin.github.io/skola/#/klockan)

Solskola är en samling övningar för barn som fungerar direkt i webbläsaren på en dator eller iPad. Den första övningen är **Klockan**. Barnet får läsa av en analog klocka och själv flytta visarna. De grå korten visar idéer för kommande övningar.

Jag började med Solskola för att vi ville ha ett enkelt och roligt sätt att öva på klockan hemma. Jag har inga ambitioner att bygga en perfekt eller heltäckande samling övningar. Jag gör det vi själva har nytta av och delar det gärna med andra familjer.

**Svenska** är förvalt. Byt till **English** under kugghjulet på startsidan. Inget konto behövs.

[English overview](#english) · [Kom igång lokalt](#run-locally) · [Bidra / Contribute](CONTRIBUTING.md)

![Solskolas startsida med Klockan och fem grå kort för kommande övningar](docs/homepage.png)

## Öva på klockan

Välj **Klockan** på startsidan. En vanlig runda har tio slumpade frågor, fem av varje sort. För varje rätt svar får en katt en fisk och en ny katt seglar in. Tryck på en kattunge för att höra den jama. Stryk över vilken katt som helst så spinner den och små hjärtan stiger upp. Om du svarar fel får du försöka igen. Tryck på **Ledtråd** om du behöver hjälp.

| Läs av klockan | Ställ klockan |
| --- | --- |
| ![Klockan visar nio och barnet väljer bland fyra svar](docs/read.png) | ![Uppgiften är att ställa visarna på halv tio](docs/set.png) |
| Välj det svar som passar klockan. | Dra visarna eller använd knapparna. Ett helt varv med minutvisaren flyttar timvisaren en timme. Tryck på **Kolla svaret**. |

Huset tar dig tillbaka till startsidan. Nästa gång du öppnar Klockan börjar en ny runda.

## För vuxna

Under kugghjulet på startsidan kan du välja språk, ljud och animationer. Välj **Övningar → Klockan** för att ändra antalet frågor och träna på hela timmar, halvtimmar, kvart över eller kvart i. Du kan till exempel börja med enbart hela timmar. Inne i övningen öppnar kugghjulet klockans inställningar direkt.

<details>
<summary>Visa inställningarna</summary>

![Allmänna inställningar och en sammanfattning av klockans inställningar](docs/settings.png)

</details>

**Föräldrar** visar upp till 50 rundor med svar, omförsök och tid per försök. Alla som använder samma webbläsarprofil på den här webbplatsen delar historiken och kan se eller radera den. På en delad enhet kan du välja **Föräldrar → Radera historik** efteråt. Resultaten synkas inte mellan enheter.

## English

[Open Solskola](https://coriakin.github.io/skola/) · [Practise telling time](https://coriakin.github.io/skola/#/klockan)

I started Solskola because our family wanted a simple, fun way to practise telling time at home. I’m not aiming for a perfect or comprehensive collection of exercises. I build what we find useful and share it in case it helps other families too.

Solskola is a Swedish-first collection of browser exercises for children. **Clock** is the first playable exercise. The grey cards are placeholders. To switch languages, open the gear on the homepage and choose **Språk → English**.

A default round alternates five multiple-choice questions with five questions where children set the hands themselves. The clock supports touch, mouse and keyboard controls. Each full turn of the minute hand moves the hour hand by one hour. Correct answers feed a cat and bring a new boat into view. Tap visiting kittens for different calls, or stroke any cat to hear a purr and see floating hearts. Open **Settings → Exercises → Clock** to change the question mix. Sound and animations can be turned off separately.

**Parents** shows attempts, correct answers, first-try results and time per attempt. The app stores settings and up to 50 rounds in localStorage. Anyone using the same browser profile on the same origin can view or clear this shared history. Timing includes idle time on a visible question and pauses during dialogs, rewards and kitten play. The app has no accounts, analytics or cross-device sync.

## Run locally

Use Node.js 24 LTS and npm. From the project directory, run

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Append `#/klockan` to the homepage URL to go straight to the exercise. See [Contributing](CONTRIBUTING.md) for iPad setup, tests, development shortcuts and the exercise module structure.

## Static hosting

The [Checks workflow](.github/workflows/checks.yml) publishes `dist/` to GitHub Pages after checks pass on a push to `main`. Pull requests run the checks without deploying.

To host your own copy, run `npm run build` and publish the contents of `dist/` on a static host. Relative asset paths and hash navigation support a project subdirectory. The app serves its own fonts, images and sound effects.

## License and credits

Solskola is free software under the [GNU Affero General Public License, version 3 only](LICENSE) (`AGPL-3.0-only`). This covers the project’s original code, documentation and artwork to the extent copyright applies. Solskola comes without warranty.

Third-party material retains its own terms. See [credits and audio sources](docs/CREDITS.md) and [third-party license notices](public/THIRD-PARTY-NOTICES.txt).
