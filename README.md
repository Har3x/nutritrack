# NutriTrack – PWA

Diario nutrizionale installabile su iPhone e Android. Questa versione include ricerca alimenti tramite Open Food Facts e USDA FoodData Central, calcolo proporzionale per grammi, diario suddiviso per pasti, monitoraggio dei macro e micronutrienti, storico locale multi-giorno e esportazione CSV.

## Avvio locale

Serve un server HTTP (il service worker non funziona da `file://`). Dalla cartella del progetto:

```bash
python3 -m http.server 8080
```

Aprire `http://localhost:8080`.

## Installazione su iPhone

1. Pubblicare la cartella su un hosting HTTPS.
2. Aprire l'indirizzo con Safari.
3. Toccare Condividi → Aggiungi alla schermata Home.
4. Aprire NutriTrack dalla nuova icona.

## Funzionalità incluse

- Ricerca alimenti su Open Food Facts e USDA FoodData Central.
- Scanner barcode tramite fotocamera e ricerca manuale del codice.
- Calcolo dei nutrienti per la quantità in grammi.
- Macro, fibre, grassi saturi, zuccheri e 21 micronutrienti.
- Distinzione tra valore zero e dato non disponibile.
- Diario per colazione, pranzo, cena e spuntini; rimozione degli alimenti.
- Storico locale multi-giorno, navigazione tra date e grafico degli ultimi sette giorni.
- Esportazione del diario in CSV.
- Dettatura vocale quando supportata dal browser.
- Impostazione dell'obiettivo calorico e API key USDA facoltativa.

## Limiti da conoscere

- La fotografia consente per ora di caricare e visualizzare l'immagine, ma non riconosce automaticamente ingredienti o peso. Per questo serve un backend collegato a un modello AI e una conferma delle porzioni.
- La dettatura converte la voce in testo, ma il testo non viene ancora trasformato automaticamente in più alimenti e grammature.
- I dati sono conservati nel browser/dispositivo. Non c'è ancora account, backup o sincronizzazione cloud; cancellare i dati del browser può comportare la perdita del diario.
- Open Food Facts dipende dalle informazioni presenti nella scheda del prodotto. USDA offre più dettagli per alcuni alimenti generici, ma non tutti i nutrienti sono disponibili per ogni voce.
- L'API key USDA inserita nelle impostazioni è conservata localmente nel browser. Per una distribuzione pubblica è preferibile un backend che protegga la chiave.
- Le quantità nutrizionali dipendono dalla corrispondenza scelta e dallo stato dell'alimento (crudo/cotto, marca, ricetta). Verificare sempre la voce corretta.

## Prossimi sviluppi necessari per la versione completa

1. Backend sicuro per le API e sincronizzazione/backup.
2. Riconoscimento fotografico AI con stima delle porzioni da confermare.
3. Interpretazione del testo/dettato in alimenti e grammature.
4. Profili personali e obiettivi di macro/micronutrienti configurabili.
5. Ricette e pasti composti, con gestione crudo/cotto e resa in cottura.
6. Controlli di qualità e copertura dei micronutrienti, senza inventare valori mancanti.

NutriTrack è uno strumento informativo, non un dispositivo medico e non sostituisce il parere di un professionista.

## Correzioni versione 0.3

- Corretto il mapping dei nutrienti USDA FoodData Central: i risultati dell'endpoint di ricerca espongono `nutrientId` e `value`, mentre la versione precedente leggeva solo la struttura dei dettagli (`nutrient.number` / `amount`). Questo poteva produrre schede quasi vuote anche quando il database restituiva nutrienti.
- Aggiunte varianti di ricerca inglesi per alcuni nomi comuni italiani (es. pasta al pomodoro, arista, pasta in bianco, riso in bianco), includendo il tipo di dati Survey/FNDDS di USDA per aumentare le possibilità di trovare piatti composti.
- I risultati mostrano quanti valori base e quanti nutrienti sono effettivamente disponibili. I valori assenti restano distinti dallo zero.
- Aggiornata la cache del service worker: dopo il nuovo deploy l'app installata deve scaricare la nuova versione.

Nota: le varianti di ricerca aumentano la copertura ma non garantiscono che ogni ricetta italiana esista nei database. I piatti composti non trovati dovranno essere gestiti con una funzione ricetta basata su ingredienti, quantità e fonti documentate; non verranno inventati valori nutrizionali.


## Compositore ricette v0.4 (prima implementazione)

- Aggiunta l'azione “Crea una ricetta dal testo inserito” per comporre alcuni pasti a partire da testo libero.
- Prima copertura: pasta con pomodoro/sugo, pasta con formaggio, riso con pomodoro, arista/lonza e patate arrosto.
- Le quantità dei condimenti vengono stimate in base a indicazioni come “poco”, “leggero”, “abbondante” e possono essere corrette prima del salvataggio. La quantità della pasta/riso è modificabile; se non specificata viene proposta una porzione cotta indicativa, non un peso di condimento fisso.
- I valori vengono cercati per ingrediente in USDA FoodData Central e aggregati; se manca un ingrediente con energia disponibile, la ricetta non può essere confermata. I micronutrienti mancanti restano null.
- Questo compositore usa regole locali trasparenti, non un modello AI generativo: non richiede un servizio a pagamento né espone una chiave AI. Il riconoscimento è limitato alle ricette supportate e non deve essere considerato una stima esatta della ricetta realmente preparata.
- Per interpretare ricette libere in modo più ampio serve un backend sicuro collegato a un modello AI; un'API key non va inserita nel JavaScript pubblico del repository.


## Versione 0.5 – correzione ricerca e composizione ricette

- Separata chiaramente la ricerca del singolo alimento dalla composizione di un piatto: i piatti composti riconosciuti non vengono più presentati come se fossero prodotti confezionati di Open Food Facts.
- Spostata l'azione di composizione vicino al campo di testo e chiarito quando usare ciascuna funzione.
- Migliorato il riconoscimento di pasta al pomodoro, pasta con poco/tanto pomodoro, quantità espresse prima o dopo il nome dell'ingrediente, pasta al pesto, pasta con formaggio, riso al pomodoro e arista con patate.
- Per la pasta e il riso, la porzione predefinita è espressa come peso secco; le quantità esplicite scritte dall'utente vengono rispettate. Il pomodoro viene stimato in modo diverso per “poco”, normale e “tanto”.
- Migliorata la selezione delle voci USDA per ridurre il rischio di scegliere sughi diversi (ad esempio arrabbiata o ragù) come equivalenti della passata semplice.
- Gestito il limite temporaneo USDA senza salvare una ricetta incompleta.
- Aggiornata la cache PWA alla versione v5.

### Limiti della versione 0.5

Il compositore è basato su regole esplicite, non su un'intelligenza artificiale generativa. Non interpreta qualunque piatto o ogni frase possibile: per i piatti non riconosciuti segnala il limite invece di inventare una ricetta. I valori nutrizionali dipendono dalla voce effettivamente restituita da USDA FoodData Central e dalla disponibilità del servizio; la chiave demo può raggiungere i limiti di richiesta. Le grammature non specificate sono stime modificabili, non misurazioni del piatto realmente preparato.

### Verifiche eseguite

- Controllo sintattico JavaScript con Node.js.
- Test automatici delle regole di interpretazione: pasta al pomodoro, poco/tanto pomodoro, quantità esplicite e distinzione tra alimento singolo e piatto composto.
- Test della selezione degli ingredienti USDA con risposte simulate, senza attribuire tali risposte simulate ai dati reali del servizio.
- Verifica che tutti gli identificativi HTML usati dal JavaScript siano presenti nella pagina.

Non è stato possibile certificare in questa fase la disponibilità in tempo reale dell'API USDA né testare ogni browser/dispositivo.
