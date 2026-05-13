# GOALS.md

## Projektets nordstjärna

En AI-driven bröllopsplattform för svenska par som planerar sitt bröllop själva, utan fullservice-koordinator. Paret driver hela sitt bröllopsprojekt i en plattform med projektminne, från första budgetidé till sista PDF.

## Problem

Svenska par som planerar bröllop idag jonglerar minst sex olika verktyg samtidigt: Excel för budget och gästlista, Google Docs för texter, Canva för design, Pinterest för inspiration, mejl för leverantörskommunikation, och kalkylblad för seating. Ingen av dessa förstår de andra. Information dubbeldubbleras, beslut tappas, och paret bär hela den mentala bördan av att hålla ihop helheten.

Källdata: 96% av par upplever bröllopsplanering som stressig. 35% rankar "organisera alla rörliga delar" som mest stressande. 20% rankar gästlista/OSA som värst. 60% upplever budget vs sociala medier-inspiration som toppstressor.

## Vad vi vill uppnå

En produkt där:

1. Paret skriver in sin grunddata en gång (datum, budget, gästantal, stil, plats)
2. AI:n genererar konkreta artefakter direkt: budget, checklista, körschema
3. Paret laddar upp gästlista, AI:n hanterar relationer och föreslår seating
4. Paret promptar fram dokument (inbjudan, vigselprogram, välkomstbrev) som exporteras som PDF
5. Toastmaster, planner eller familj kan bjudas in med begränsade behörigheter
6. När data uppdateras (gäst läggs till, datum flyttas) uppdateras alla beroende artefakter

Centrala värdet är **statefulness**. ChatGPT kan skriva en bröllopstext. Endast en stateful produkt kan komma ihåg ert bröllop över sex månader.

## Vad som är viktigast att inte tappa bort under bygget

1. **Wedding graph först.** Allt produktvärde kommer från att data är strukturerad och sammanlänkad (gäster → hushåll → bord, budget → leverantörer → betalningar). En platt databas ger en platt produkt. Modellera relationerna rätt från dag ett.

2. **AI ska föreslå, människan ska godkänna.** AI-output sparas aldrig direkt i affärstabellerna. Det visas som förslag, paret accepterar, först då persisteras det. Detta princip skyddar både kvalitet och förtroende.

3. **Structured outputs, alltid.** Använd LLM tool use med JSON-scheman. Aldrig free-text-parsing. Varje AI-anrop returnerar valideringsbar struktur.

4. **Behörighet på datalager.** `requireWeddingAccess()` ska kallas som första rad i varje route handler som rör bröllopsdata. Inget undantag. Säkerhetshålen kommer alltid från routes som glömt detta.

5. **Lokalisering är inte översättning.** Svenska bröllop har egna konventioner: vigselprogram, brudtärnor, toastmaster, mottagning, första dansen. Produkten måste tänka svenskt först — inte en amerikansk produkt med svensk översättning.

6. **Soft launch via gratisverktyg.** SEO-baserade gratisverktyg (budgetkalkylator, vigselprogramgenerator, bordsplaceringsverktyg) på publika sidor är trafikmotorn. Bygg dessa tidigt parallellt med inloggad produkt.

7. **Engångsbetalning, inte abonnemang.** Bröllop är ett tidsbegränsat livsevent. Wedding pass (engångsbetalning) är den primära intäktsmodellen. Abonnemang är sekundärt.

8. **GDPR är inte kosmetik.** Gästlistor innehåller personuppgifter inklusive känsliga kategorier (allergier, religiösa kostkrav). EU-hosting, dataminimering, kort retention, tydlig privacy UX från dag ett.

## Vad detta projekt INTE är

- Inte en leverantörsmarknadsplats (det är fas 2, inte MVP)
- Inte en wedding website-byggare som primär produkt (hemsidan kommer som premium-feature efter kärnan finns)
- Inte en konkurrent till Canva på generell design (vi gör bröllopsspecifik dokumentproduktion)
- Inte en chatbot (vi gör en stateful arbetsyta som råkar ha AI-funktioner)
- Inte global från dag ett (Sverige först, nordisk expansion när svensk wedge fungerar)

## Hur vi vet att vi lyckas

Inom 6 månader från lansering:

- Minst 100 svenska par har skapat ett projekt
- Minst 30% av dessa har genomfört onboarding klart (alla 5 steg)
- Minst 15% har konverterat till betalande (Pass eller Premium)
- Minst 50% av betalande har exporterat minst ett dokument som PDF
- NPS från betalande är minst +30

Om dessa siffror inte träffas: produkten löser inte det problem vi tror den löser, och vi pivoterar fokus innan vi skalar.
